const { Prisma } = require("@prisma/client");
const { getPrismaClient } = require("../config/prisma");
const { AppError, maskEmail } = require("../utils/errors");
const {
  STUDIO_TIMEZONE,
  toISTDateString,
  toISTTimeString,
} = require("../utils/datetime");
const {
  generateBookingReference,
  signConfirmationToken,
  verifyConfirmationToken,
} = require("../utils/confirmationToken");
const {
  sendBookingConfirmationEmail,
} = require("./emailService");

const BOOKING_PUBLIC_INCLUDE = {
  schedule: {
    select: {
      id: true,
      sessionType: true,
      startsAt: true,
      endsAt: true,
      program: {
        select: {
          id: true,
          slug: true,
          name: true,
          category: true,
          durationMinutes: true,
        },
      },
      location: {
        select: {
          id: true,
          slug: true,
          name: true,
          city: true,
          addressLine: true,
        },
      },
      trainer: {
        select: {
          id: true,
          slug: true,
          fullName: true,
          specialty: true,
        },
      },
    },
  },
};

function formatBookingSummary(booking) {
  const { schedule } = booking;
  return {
    bookingReference: booking.bookingReference,
    status: booking.status,
    emailStatus: booking.emailStatus,
    customerName: booking.customerName,
    maskedEmail: maskEmail(booking.customerEmail),
    sessionType: schedule.sessionType,
    sessionDate: toISTDateString(schedule.startsAt),
    startTime: toISTTimeString(schedule.startsAt),
    endTime: toISTTimeString(schedule.endsAt),
    startsAt: schedule.startsAt.toISOString(),
    endsAt: schedule.endsAt.toISOString(),
    timezone: STUDIO_TIMEZONE,
    program: schedule.program,
    location: schedule.location,
    trainer: schedule.trainer,
    createdAt: booking.createdAt.toISOString(),
  };
}

function matchesIdempotentRequest(existingBooking, input) {
  return (
    existingBooking.scheduleId === input.scheduleId &&
    existingBooking.customerName === input.customerName &&
    existingBooking.customerEmail === input.customerEmail &&
    existingBooking.customerPhone === input.customerPhone
  );
}

function getUniqueConstraintTarget(err) {
  if (
    err instanceof Prisma.PrismaClientKnownRequestError &&
    err.code === "P2002"
  ) {
    const target = err.meta?.target;
    if (Array.isArray(target)) return target.join(",");
    return String(target || "");
  }
  return "";
}

async function resolveExistingIdempotentBooking(prisma, input) {
  const existing = await prisma.booking.findUnique({
    where: { idempotencyKey: input.idempotencyKey },
    include: BOOKING_PUBLIC_INCLUDE,
  });

  if (!existing) {
    return null;
  }

  if (!matchesIdempotentRequest(existing, input)) {
    throw new AppError(
      409,
      "IDEMPOTENCY_KEY_CONFLICT",
      "This idempotency key was already used for a different booking request."
    );
  }

  return {
    statusCode: 200,
    isIdempotentReplay: true,
    booking: formatBookingSummary(existing),
    confirmationToken: signConfirmationToken(existing.bookingReference),
  };
}

async function createBooking(input, options = {}) {
  const prisma = getPrismaClient();
  const preBookingHook = options.afterCapacityReserveHook;

  // Fast-path check for idempotent retry or key conflict before opening a write lock
  const replay = await resolveExistingIdempotentBooking(prisma, input);
  if (replay) {
    return replay;
  }

  let createdBooking;
  try {
    createdBooking = await prisma.$transaction(async (tx) => {
      const existingByKey = await tx.booking.findUnique({
        where: { idempotencyKey: input.idempotencyKey },
        include: BOOKING_PUBLIC_INCLUDE,
      });

      if (existingByKey) {
        if (!matchesIdempotentRequest(existingByKey, input)) {
          throw new AppError(
            409,
            "IDEMPOTENCY_KEY_CONFLICT",
            "This idempotency key was already used for a different booking request."
          );
        }
        return { existingReplay: existingByKey };
      }

      const schedule = await tx.sessionSchedule.findUnique({
        where: { id: input.scheduleId },
        include: {
          program: true,
          location: true,
          trainer: true,
        },
      });

      if (!schedule) {
        throw new AppError(
          404,
          "SCHEDULE_NOT_FOUND",
          "The selected session schedule was not found."
        );
      }

      if (
        schedule.status !== "AVAILABLE" ||
        !schedule.program.isActive ||
        !schedule.location.isActive ||
        !schedule.trainer.isActive
      ) {
        throw new AppError(
          409,
          "SCHEDULE_UNAVAILABLE",
          "This session is currently unavailable for booking."
        );
      }

      if (schedule.startsAt <= new Date()) {
        throw new AppError(
          409,
          "SCHEDULE_PAST",
          "Cannot book a session that has already started or passed."
        );
      }

      const sessionTypeSupported =
        (schedule.sessionType === "GROUP_CLASS" &&
          schedule.program.supportsGroup) ||
        (schedule.sessionType === "ONE_ON_ONE" &&
          schedule.program.supportsOneOnOne);

      if (
        schedule.trainer.locationId !== schedule.locationId ||
        !sessionTypeSupported
      ) {
        throw new AppError(
          409,
          "SCHEDULE_INCONSISTENT",
          "The selected schedule configuration is invalid."
        );
      }

      const duplicate = await tx.booking.findUnique({
        where: {
          scheduleId_customerEmail: {
            scheduleId: input.scheduleId,
            customerEmail: input.customerEmail,
          },
        },
        select: { id: true },
      });

      if (duplicate) {
        throw new AppError(
          409,
          "DUPLICATE_BOOKING",
          "A booking already exists for this email address and session."
        );
      }

      // Atomic conditional update prevents race-condition overbooking under concurrency
      const reservedRows = await tx.$executeRaw`
        UPDATE "session_schedules"
        SET "booked_count" = "booked_count" + 1,
            "updated_at" = NOW()
        WHERE "id" = ${input.scheduleId}::uuid
          AND "status" = 'AVAILABLE'
          AND "starts_at" > NOW()
          AND "booked_count" < "capacity"
      `;

      if (reservedRows !== 1) {
        throw new AppError(
          409,
          "SLOT_FULL",
          "This session is fully booked or no longer available."
        );
      }

      if (typeof preBookingHook === "function") {
        await preBookingHook(tx);
      }

      // Generate unique non-sequential booking reference
      let booking = null;
      for (let attempt = 0; attempt < 5; attempt += 1) {
        const bookingReference = generateBookingReference();
        try {
          booking = await tx.booking.create({
            data: {
              bookingReference,
              idempotencyKey: input.idempotencyKey,
              scheduleId: input.scheduleId,
              customerName: input.customerName,
              customerEmail: input.customerEmail,
              customerPhone: input.customerPhone,
              status: "CONFIRMED",
              emailStatus: "PENDING",
            },
            include: BOOKING_PUBLIC_INCLUDE,
          });
          break;
        } catch (err) {
          const target = getUniqueConstraintTarget(err);
          if (target.includes("booking_reference") && attempt < 4) {
            continue;
          }
          throw err;
        }
      }

      return { created: booking };
    });
  } catch (err) {
    const target = getUniqueConstraintTarget(err);
    if (target.includes("idempotency_key")) {
      const concurrentReplay = await resolveExistingIdempotentBooking(
        prisma,
        input
      );
      if (concurrentReplay) {
        return concurrentReplay;
      }
    }
    if (
      target.includes("schedule_id") &&
      target.includes("customer_email")
    ) {
      throw new AppError(
        409,
        "DUPLICATE_BOOKING",
        "A booking already exists for this email address and session."
      );
    }
    throw err;
  }

  if (createdBooking.existingReplay) {
    return {
      statusCode: 200,
      isIdempotentReplay: true,
      booking: formatBookingSummary(createdBooking.existingReplay),
      confirmationToken: signConfirmationToken(
        createdBooking.existingReplay.bookingReference
      ),
    };
  }

  const bookingSummary = formatBookingSummary(createdBooking.created);

  try {
    const emailResult = await sendBookingConfirmationEmail(bookingSummary, {
      recipientEmail: createdBooking.created.customerEmail,
      transportFactory: options.emailTransportFactory,
      configOverride: options.emailConfig,
      prismaClient: prisma,
    });
    if (emailResult && emailResult.emailStatus) {
      bookingSummary.emailStatus = emailResult.emailStatus;
    }
  } catch (emailErr) {
    console.warn("Post-commit email dispatch error:", emailErr?.code || "EMAIL_DISPATCH_ERROR");
  }

  return {
    statusCode: 201,
    isIdempotentReplay: false,
    booking: bookingSummary,
    confirmationToken: signConfirmationToken(bookingSummary.bookingReference),
  };
}

async function getBookingConfirmation(bookingReference, rawToken) {
  verifyConfirmationToken(rawToken, bookingReference);

  const prisma = getPrismaClient();
  const booking = await prisma.booking.findUnique({
    where: { bookingReference },
    include: BOOKING_PUBLIC_INCLUDE,
  });

  if (!booking) {
    throw new AppError(
      404,
      "BOOKING_NOT_FOUND",
      "Booking confirmation was not found."
    );
  }

  return formatBookingSummary(booking);
}

module.exports = {
  createBooking,
  getBookingConfirmation,
};
