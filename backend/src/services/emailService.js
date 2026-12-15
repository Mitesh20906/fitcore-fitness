const nodemailer = require("nodemailer");
const env = require("../config/env");
const { getPrismaClient } = require("../config/prisma");
const { buildBookingConfirmationEmail } = require("./emailTemplateService");

const inFlightEmailDeliveries = new Map();

const SMTP_TIMEOUT_DEFAULTS = {
  connectionTimeout: 10000,
  greetingTimeout: 10000,
  socketTimeout: 15000,
};

function getSmtpConfig(override = {}) {
  return {
    host: (override.host ?? env.SMTP_HOST ?? "").trim(),
    port: Number(override.port ?? env.SMTP_PORT ?? 587),
    secure: Boolean(override.secure ?? env.SMTP_SECURE ?? false),
    user: (override.user ?? env.SMTP_USER ?? "").trim(),
    pass: (override.pass ?? env.SMTP_PASS ?? "").trim(),
    from:
      (override.from ?? env.EMAIL_FROM ?? "").trim() ||
      "FitCore Fitness <no-reply@fitcore.example>",
  };
}

function isSmtpConfigured(config) {
  return Boolean(
    config.host &&
      Number.isInteger(config.port) &&
      config.port > 0 &&
      config.user &&
      config.pass &&
      config.from
  );
}

function sanitizeEmailError(err) {
  const rawCode = err && err.code ? String(err.code).trim() : "";
  const rawMsg = err && err.message ? String(err.message) : "Email delivery failed";

  // Strip potential email addresses, tokens, and auth parameters before logging or storing
  const scrubbed = rawMsg
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[redacted-email]")
    .replace(/pass(?:word)?\s*[:=]\s*\S+/gi, "pass=[redacted]")
    .replace(/\s+/g, " ")
    .trim();

  const combined = rawCode ? `${rawCode}: ${scrubbed}` : scrubbed;
  return combined.slice(0, 220);
}

function createSmtpTransport(config) {
  return nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: {
      user: config.user,
      pass: config.pass,
    },
    ...SMTP_TIMEOUT_DEFAULTS,
  });
}

async function deliverBookingConfirmationNow({
  bookingSummary,
  recipientEmail,
  transportFactory,
  configOverride,
  prismaClient,
}) {
  const prisma = prismaClient || getPrismaClient();
  const bookingReference = bookingSummary?.bookingReference;

  if (!bookingReference || !recipientEmail) {
    return {
      emailStatus: "PENDING",
      skipped: true,
      reason: "Missing booking reference or recipient",
    };
  }

  // Deduplication guard: never send a second email if already marked SENT
  const existing = await prisma.booking.findUnique({
    where: { bookingReference },
    select: { emailStatus: true },
  });

  if (!existing) {
    return {
      emailStatus: "PENDING",
      skipped: true,
      reason: "Booking record not found",
    };
  }

  if (existing.emailStatus === "SENT") {
    return {
      emailStatus: "SENT",
      skippedDuplicate: true,
    };
  }

  const smtpConfig = getSmtpConfig(configOverride);
  const hasExplicitFactory = typeof transportFactory === "function";

  // Never falsely mark unconfigured SMTP as SENT
  if (!hasExplicitFactory && !isSmtpConfigured(smtpConfig)) {
    await prisma.booking.updateMany({
      where: {
        bookingReference,
        emailStatus: { not: "SENT" },
      },
      data: {
        emailError: "SMTP transport not configured",
      },
    });

    return {
      emailStatus: "PENDING",
      configured: false,
    };
  }

  const { subject, text, html } = buildBookingConfirmationEmail(bookingSummary);
  let transport = null;

  try {
    transport = hasExplicitFactory
      ? transportFactory(smtpConfig)
      : createSmtpTransport(smtpConfig);

    const info = await transport.sendMail({
      from: smtpConfig.from,
      to: recipientEmail,
      subject,
      text,
      html,
    });

    await prisma.booking.updateMany({
      where: {
        bookingReference,
        emailStatus: { not: "SENT" },
      },
      data: {
        emailStatus: "SENT",
        emailSentAt: new Date(),
        emailError: null,
      },
    });

    return {
      emailStatus: "SENT",
      configured: true,
      messageId: info && info.messageId ? info.messageId : null,
    };
  } catch (err) {
    const safeError = sanitizeEmailError(err);
    console.warn(`Confirmation email delivery failed for ${bookingReference}: ${safeError}`);

    await prisma.booking
      .updateMany({
        where: {
          bookingReference,
          emailStatus: { not: "SENT" },
        },
        data: {
          emailStatus: "FAILED",
          emailError: safeError,
        },
      })
      .catch((dbErr) => {
        console.warn(
          `Failed to persist email error status for ${bookingReference}: ${sanitizeEmailError(
            dbErr
          )}`
        );
      });

    return {
      emailStatus: "FAILED",
      configured: true,
      error: safeError,
    };
  } finally {
    if (transport && typeof transport.close === "function") {
      try {
        transport.close();
      } catch {
        // Ignore close errors after transport completes
      }
    }
  }
}

async function sendBookingConfirmationEmail(bookingSummary, options = {}) {
  const bookingReference = bookingSummary?.bookingReference;
  if (!bookingReference) {
    return { emailStatus: "PENDING", skipped: true };
  }

  const existingInFlight = inFlightEmailDeliveries.get(bookingReference);
  if (existingInFlight) {
    return existingInFlight;
  }

  const deliveryPromise = deliverBookingConfirmationNow({
    bookingSummary,
    recipientEmail: options.recipientEmail,
    transportFactory: options.transportFactory,
    configOverride: options.configOverride,
    prismaClient: options.prismaClient,
  }).finally(() => {
    inFlightEmailDeliveries.delete(bookingReference);
  });

  inFlightEmailDeliveries.set(bookingReference, deliveryPromise);
  return deliveryPromise;
}

module.exports = {
  getSmtpConfig,
  isSmtpConfigured,
  sanitizeEmailError,
  sendBookingConfirmationEmail,
};
