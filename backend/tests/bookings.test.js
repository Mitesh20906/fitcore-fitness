const crypto = require("crypto");
const request = require("supertest");
const app = require("../src/app");
const { getPrismaClient, disconnectPrisma } = require("../src/config/prisma");
const { resetAndSeedTestDatabase } = require("./helpers/testDb");
const { createBooking } = require("../src/services/bookingService");
const { signConfirmationToken } = require("../src/utils/confirmationToken");
const { addDaysToDateString, createISTDateTime, toISTDateString } = require("../src/utils/datetime");

describe("Booking Business Logic, Security & Database Constraints", () => {
  jest.setTimeout(15000);
  let prisma;
  let availableGroupSlot;
  let availableOneOnOneSlot;
  let fullGroupSlot;
  let pastSlot;
  let inactiveSlot;
  let lastSeatSlot;

  beforeAll(async () => {
    await resetAndSeedTestDatabase();
    prisma = getPrismaClient();

    const day3 = addDaysToDateString(toISTDateString(new Date()), 3);
    const day2 = addDaysToDateString(toISTDateString(new Date()), 2);

    const schedulesRes = await request(app).get(`/api/schedules?date=${day3}`);
    availableGroupSlot = schedulesRes.body.schedules.find(
      (s) => s.sessionType === "GROUP_CLASS" && s.isAvailable
    );
    availableOneOnOneSlot = schedulesRes.body.schedules.find(
      (s) => s.sessionType === "ONE_ON_ONE" && s.isAvailable
    );

    const day2Res = await request(app).get(`/api/schedules?date=${day2}`);
    fullGroupSlot = day2Res.body.schedules.find(
      (s) => s.sessionType === "GROUP_CLASS" && !s.isAvailable
    );

    // Create deterministic edge-case schedules directly in fitcore_test:
    // 1. Past schedule
    const yesterday = addDaysToDateString(toISTDateString(new Date()), -1);
    pastSlot = await prisma.sessionSchedule.create({
      data: {
        programId: availableGroupSlot.program.id,
        locationId: availableGroupSlot.location.id,
        trainerId: availableGroupSlot.trainer.id,
        sessionType: "GROUP_CLASS",
        sessionDate: new Date(`${yesterday}T00:00:00.000Z`),
        startTime: "07:00",
        endTime: "08:00",
        startsAt: createISTDateTime(yesterday, "07:00"),
        endsAt: createISTDateTime(yesterday, "08:00"),
        capacity: 10,
        bookedCount: 0,
        status: "AVAILABLE",
      },
    });

    // 2. Cancelled/inactive future schedule (non-overlapping window 14:00-15:00)
    const day15 = addDaysToDateString(toISTDateString(new Date()), 15);
    inactiveSlot = await prisma.sessionSchedule.create({
      data: {
        programId: availableGroupSlot.program.id,
        locationId: availableGroupSlot.location.id,
        trainerId: availableGroupSlot.trainer.id,
        sessionType: "GROUP_CLASS",
        sessionDate: new Date(`${day15}T00:00:00.000Z`),
        startTime: "14:00",
        endTime: "15:00",
        startsAt: createISTDateTime(day15, "14:00"),
        endsAt: createISTDateTime(day15, "15:00"),
        capacity: 10,
        bookedCount: 0,
        status: "CANCELLED",
      },
    });

    // 3. Last-available-seat schedule (capacity = 1, bookedCount = 0) on day +15 15:30-16:30
    lastSeatSlot = await prisma.sessionSchedule.create({
      data: {
        programId: availableOneOnOneSlot.program.id,
        locationId: availableOneOnOneSlot.location.id,
        trainerId: availableOneOnOneSlot.trainer.id,
        sessionType: "ONE_ON_ONE",
        sessionDate: new Date(`${day15}T00:00:00.000Z`),
        startTime: "15:30",
        endTime: "16:30",
        startsAt: createISTDateTime(day15, "15:30"),
        endsAt: createISTDateTime(day15, "16:30"),
        capacity: 1,
        bookedCount: 0,
        status: "AVAILABLE",
      },
    });
  });

  afterAll(async () => {
    await disconnectPrisma();
  });

  test("POST /api/bookings creates booking, sets emailStatus PENDING, increments bookedCount, and supports private lookup", async () => {
    const idempotencyKey = crypto.randomUUID();
    const payload = {
      scheduleId: availableGroupSlot.id,
      idempotencyKey,
      customerName: "Priya Verma",
      customerEmail: "  Priya.Verma@Example.com ",
      customerPhone: "+91 98765 43210",
    };

    const res = await request(app).post("/api/bookings").send(payload);
    expect(res.statusCode).toBe(201);
    expect(res.body.idempotentReplay).toBe(false);
    expect(res.body.booking.bookingReference).toMatch(/^FC-\d{8}-[A-Z0-9]{6}$/);
    expect(res.body.booking.emailStatus).toBe("PENDING");
    expect(res.body.booking.status).toBe("CONFIRMED");
    expect(res.body.booking.maskedEmail).toBe("p***@example.com");
    expect(typeof res.body.confirmationToken).toBe("string");

    // Verify DB bookedCount incremented
    const updatedSchedule = await prisma.sessionSchedule.findUnique({
      where: { id: availableGroupSlot.id },
    });
    expect(updatedSchedule.bookedCount).toBe(availableGroupSlot.bookedCount + 1);

    // Private lookup succeeds with X-Confirmation-Token header and does not expose raw PII
    const lookupRes = await request(app)
      .get(`/api/bookings/${res.body.booking.bookingReference}`)
      .set("X-Confirmation-Token", res.body.confirmationToken);

    expect(lookupRes.statusCode).toBe(200);
    expect(lookupRes.body.booking.bookingReference).toBe(
      res.body.booking.bookingReference
    );
    expect(lookupRes.body.booking.customerEmail).toBeUndefined();
    expect(lookupRes.body.booking.customerPhone).toBeUndefined();
  });

  test("POST /api/bookings rejects invalid customer details with 400 VALIDATION_ERROR", async () => {
    const res = await request(app).post("/api/bookings").send({
      scheduleId: "invalid-uuid",
      idempotencyKey: "not-uuid",
      customerName: "A",
      customerEmail: "invalid-email",
      customerPhone: "123",
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
    expect(res.body.error.details.length).toBeGreaterThanOrEqual(4);
  });

  test("POST /api/bookings rejects non-existent schedule with 404 SCHEDULE_NOT_FOUND", async () => {
    const res = await request(app).post("/api/bookings").send({
      scheduleId: crypto.randomUUID(),
      idempotencyKey: crypto.randomUUID(),
      customerName: "Karan Gill",
      customerEmail: "karan@example.com",
      customerPhone: "9876543211",
    });

    expect(res.statusCode).toBe(404);
    expect(res.body.error.code).toBe("SCHEDULE_NOT_FOUND");
  });

  test("POST /api/bookings rejects past and cancelled schedules", async () => {
    const pastRes = await request(app).post("/api/bookings").send({
      scheduleId: pastSlot.id,
      idempotencyKey: crypto.randomUUID(),
      customerName: "Neha Rao",
      customerEmail: "neha@example.com",
      customerPhone: "9876543212",
    });
    expect(pastRes.statusCode).toBe(409);
    expect(pastRes.body.error.code).toBe("SCHEDULE_PAST");

    const inactiveRes = await request(app).post("/api/bookings").send({
      scheduleId: inactiveSlot.id,
      idempotencyKey: crypto.randomUUID(),
      customerName: "Neha Rao",
      customerEmail: "neha@example.com",
      customerPhone: "9876543212",
    });
    expect(inactiveRes.statusCode).toBe(409);
    expect(inactiveRes.body.error.code).toBe("SCHEDULE_UNAVAILABLE");
  });

  test("POST /api/bookings rejects fully booked sessions with 409 SLOT_FULL", async () => {
    const res = await request(app).post("/api/bookings").send({
      scheduleId: fullGroupSlot.id,
      idempotencyKey: crypto.randomUUID(),
      customerName: "Arjun Sen",
      customerEmail: "arjun.sen@example.com",
      customerPhone: "9876543213",
    });

    expect(res.statusCode).toBe(409);
    expect(res.body.error.code).toBe("SLOT_FULL");
  });

  test("POST /api/bookings prevents duplicate bookings for same schedule and normalized email", async () => {
    const dupRes = await request(app).post("/api/bookings").send({
      scheduleId: availableGroupSlot.id,
      idempotencyKey: crypto.randomUUID(),
      customerName: "Priya Verma",
      customerEmail: "PRIYA.VERMA@EXAMPLE.COM",
      customerPhone: "+91 98765 43210",
    });

    expect(dupRes.statusCode).toBe(409);
    expect(dupRes.body.error.code).toBe("DUPLICATE_BOOKING");
  });

  test("POST /api/bookings supports idempotent retry and rejects conflicting idempotency key reuse", async () => {
    const sharedKey = crypto.randomUUID();
    const basePayload = {
      scheduleId: availableGroupSlot.id,
      idempotencyKey: sharedKey,
      customerName: "Sneha Kapoor",
      customerEmail: "sneha.kapoor@example.com",
      customerPhone: "9876543214",
    };

    const first = await request(app).post("/api/bookings").send(basePayload);
    expect(first.statusCode).toBe(201);

    const beforeSchedule = await prisma.sessionSchedule.findUnique({
      where: { id: availableGroupSlot.id },
    });

    // Identical retry -> 200 OK, same booking reference, bookedCount unchanged
    const retry = await request(app).post("/api/bookings").send(basePayload);
    expect(retry.statusCode).toBe(200);
    expect(retry.body.idempotentReplay).toBe(true);
    expect(retry.body.booking.bookingReference).toBe(
      first.body.booking.bookingReference
    );

    const afterSchedule = await prisma.sessionSchedule.findUnique({
      where: { id: availableGroupSlot.id },
    });
    expect(afterSchedule.bookedCount).toBe(beforeSchedule.bookedCount);

    // Conflicting reuse of same idempotencyKey with different customer details -> 409
    const conflict = await request(app)
      .post("/api/bookings")
      .send({
        ...basePayload,
        customerEmail: "other.person@example.com",
      });
    expect(conflict.statusCode).toBe(409);
    expect(conflict.body.error.code).toBe("IDEMPOTENCY_KEY_CONFLICT");
  });

  test("Concurrent requests for the last available seat allow only 1 booking and reject the rest", async () => {
    const competitors = [
      {
        scheduleId: lastSeatSlot.id,
        idempotencyKey: crypto.randomUUID(),
        customerName: "Racer One",
        customerEmail: "racer1@example.com",
        customerPhone: "9876543221",
      },
      {
        scheduleId: lastSeatSlot.id,
        idempotencyKey: crypto.randomUUID(),
        customerName: "Racer Two",
        customerEmail: "racer2@example.com",
        customerPhone: "9876543222",
      },
      {
        scheduleId: lastSeatSlot.id,
        idempotencyKey: crypto.randomUUID(),
        customerName: "Racer Three",
        customerEmail: "racer3@example.com",
        customerPhone: "9876543223",
      },
    ];

    const responses = await Promise.all(
      competitors.map((body) => request(app).post("/api/bookings").send(body))
    );

    const created = responses.filter((r) => r.statusCode === 201);
    const conflicts = responses.filter((r) => r.statusCode === 409);

    expect(created).toHaveLength(1);
    expect(conflicts).toHaveLength(2);

    const finalSlot = await prisma.sessionSchedule.findUnique({
      where: { id: lastSeatSlot.id },
    });
    expect(finalSlot.bookedCount).toBe(1);
  });

  test("Transaction rolls back bookedCount increment if booking creation fails", async () => {
    const before = await prisma.sessionSchedule.findUnique({
      where: { id: availableGroupSlot.id },
    });

    await expect(
      createBooking(
        {
          scheduleId: availableGroupSlot.id,
          idempotencyKey: crypto.randomUUID(),
          customerName: "Rollback Tester",
          customerEmail: "rollback@example.com",
          customerPhone: "9876543299",
        },
        {
          afterCapacityReserveHook: async () => {
            throw new Error("Simulated failure after capacity update");
          },
        }
      )
    ).rejects.toThrow("Simulated failure after capacity update");

    const after = await prisma.sessionSchedule.findUnique({
      where: { id: availableGroupSlot.id },
    });
    expect(after.bookedCount).toBe(before.bookedCount);
  });

  test("Confirmation endpoint enforces header token validation, expiration, and privacy", async () => {
    const createRes = await request(app).post("/api/bookings").send({
      scheduleId: availableGroupSlot.id,
      idempotencyKey: crypto.randomUUID(),
      customerName: "Token Tester",
      customerEmail: "token.tester@example.com",
      customerPhone: "9876543288",
    });
    expect(createRes.statusCode).toBe(201);
    const ref = createRes.body.booking.bookingReference;

    // Missing header -> 401
    const missingHeader = await request(app).get(`/api/bookings/${ref}`);
    expect(missingHeader.statusCode).toBe(401);
    expect(missingHeader.body.error.code).toBe("MISSING_CONFIRMATION_TOKEN");

    // Tampered token -> 401
    const tampered = await request(app)
      .get(`/api/bookings/${ref}`)
      .set("X-Confirmation-Token", `${createRes.body.confirmationToken}tamper`);
    expect(tampered.statusCode).toBe(401);
    expect(tampered.body.error.code).toBe("INVALID_CONFIRMATION_TOKEN");

    // Expired token -> 401
    const expiredToken = signConfirmationToken(ref, { ttlSeconds: -10 });
    const expiredRes = await request(app)
      .get(`/api/bookings/${ref}`)
      .set("X-Confirmation-Token", expiredToken);
    expect(expiredRes.statusCode).toBe(401);
    expect(expiredRes.body.error.code).toBe("EXPIRED_CONFIRMATION_TOKEN");

    // Token signed for another booking reference -> 403
    const otherRefToken = signConfirmationToken("FC-20261210-ZZZZZZ");
    const mismatchRes = await request(app)
      .get(`/api/bookings/${ref}`)
      .set("X-Confirmation-Token", otherRefToken);
    expect(mismatchRes.statusCode).toBe(403);
    expect(mismatchRes.body.error.code).toBe("FORBIDDEN_CONFIRMATION_TOKEN");

    // Public list endpoint does not exist (privacy)
    const listBookingsRes = await request(app).get("/api/bookings");
    expect(listBookingsRes.statusCode).toBe(404);
  });

  test("PostgreSQL CHECK constraints and overlap triggers block invalid direct DB writes", async () => {
    // 1. Negative booked_count or booked_count > capacity
    await expect(
      prisma.$executeRaw`
        UPDATE "session_schedules"
        SET "booked_count" = "capacity" + 1
        WHERE "id" = ${availableGroupSlot.id}::uuid
      `
    ).rejects.toThrow();

    // 2. ONE_ON_ONE with capacity > 1
    const day16 = addDaysToDateString(toISTDateString(new Date()), 16);
    await expect(
      prisma.sessionSchedule.create({
        data: {
          programId: availableOneOnOneSlot.program.id,
          locationId: availableOneOnOneSlot.location.id,
          trainerId: availableOneOnOneSlot.trainer.id,
          sessionType: "ONE_ON_ONE",
          sessionDate: new Date(`${day16}T00:00:00.000Z`),
          startTime: "10:00",
          endTime: "11:00",
          startsAt: createISTDateTime(day16, "10:00"),
          endsAt: createISTDateTime(day16, "11:00"),
          capacity: 3,
          bookedCount: 0,
          status: "AVAILABLE",
        },
      })
    ).rejects.toThrow();

    // 3. Overlapping trainer schedule blocked by trigger
    await expect(
      prisma.sessionSchedule.create({
        data: {
          programId: availableGroupSlot.program.id,
          locationId: availableGroupSlot.location.id,
          trainerId: availableGroupSlot.trainer.id,
          sessionType: "GROUP_CLASS",
          sessionDate: new Date(`${availableGroupSlot.sessionDate}T00:00:00.000Z`),
          startTime: availableGroupSlot.startTime,
          endTime: availableGroupSlot.endTime,
          startsAt: new Date(availableGroupSlot.startsAt),
          endsAt: new Date(availableGroupSlot.endsAt),
          capacity: 8,
          bookedCount: 0,
          status: "AVAILABLE",
        },
      })
    ).rejects.toThrow(/overlaps/i);
  });
});
