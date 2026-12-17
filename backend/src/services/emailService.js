const nodemailer = require("nodemailer");
const env = require("../config/env");
const { getPrismaClient } = require("../config/prisma");
const { buildBookingConfirmationEmail } = require("./emailTemplateService");

const inFlightEmailDeliveries = new Map();

const SMTP_TIMEOUT_DEFAULTS = {
  connectionTimeout: 5000,
  greetingTimeout: 5000,
  socketTimeout: 8000,
};
const EMAIL_SEND_DEADLINE_MS = 10000;

function getSmtpConfig(override = {}) {
  const port = Number(override.port ?? env.SMTP_PORT ?? 587);
  const explicitSecure =
    override.secure !== undefined
      ? Boolean(override.secure)
      : env.SMTP_SECURE || port === 465;

  return {
    host: (override.host ?? env.SMTP_HOST ?? "").trim(),
    port,
    secure: explicitSecure,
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
  const rawCode = err && err.code ? String(err.code).trim().toUpperCase() : "";
  const rawMsg = err && err.message ? String(err.message) : "Email delivery failed";

  // Strip emails, SMTP URIs, auth headers/secrets, hostnames, and IP:port connection details
  const scrubbed = rawMsg
    .replace(/smtps?:\/\/[^\s"']+/gi, "[redacted-smtp-uri]")
    .replace(/\bAUTH\s+[A-Z0-9_-]+\s+\S+/gi, "AUTH [redacted]")
    .replace(/\bBearer\s+\S+/gi, "Bearer [redacted]")
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[redacted-email]")
    .replace(/\b(pass(?:word)?|secret|token|user(?:name)?)\s*[:=]\s*\S+/gi, "$1=[redacted]")
    .replace(/\b(?:\d{1,3}\.){3}\d{1,3}(?::\d{1,5})?\b/g, "[redacted-host]")
    .replace(/\b[a-z0-9.-]+\.[a-z]{2,}(?::\d{1,5})\b/gi, "[redacted-host]")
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

    const sendPromise = transport.sendMail({
      from: smtpConfig.from,
      to: recipientEmail,
      subject,
      text,
      html,
    });

    let deadlineTimer;
    const deadlinePromise = new Promise((_, reject) => {
      deadlineTimer = setTimeout(() => {
        const timeoutErr = new Error("SMTP email delivery timed out");
        timeoutErr.code = "ETIMEDOUT";
        reject(timeoutErr);
      }, EMAIL_SEND_DEADLINE_MS);
    });

    let info;
    try {
      info = await Promise.race([sendPromise, deadlinePromise]);
    } finally {
      clearTimeout(deadlineTimer);
    }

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
