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

const DEFAULT_EMAIL_FROM = "FitCore Fitness <no-reply@fitcore.example>";
const BREVO_SMTP_API_URL = "https://api.brevo.com/v3/smtp/email";

function parseEmailSender(fromValue) {
  const raw = String(fromValue || "").trim();
  if (!raw) {
    return null;
  }

  const angleMatch = raw.match(/^(?:"?([^"<>]+?)"?\s*)?<([^<>\s@]+@[^<>\s@]+\.[^<>\s@]+)>$/);
  if (angleMatch) {
    const email = angleMatch[2].trim();
    const name = (angleMatch[1] || "").trim() || "FitCore Fitness";
    return { name, email };
  }

  if (/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(raw)) {
    return { name: "FitCore Fitness", email: raw };
  }

  return null;
}

function getEmailProviderMode(override = {}) {
  const mode = String(override.provider ?? env.EMAIL_PROVIDER ?? "auto")
    .trim()
    .toLowerCase();
  if (mode === "brevo" || mode === "smtp" || mode === "auto") {
    return mode;
  }
  return "auto";
}

function getBrevoConfig(override = {}) {
  return {
    apiKey: String(override.brevoApiKey ?? env.BREVO_API_KEY ?? "").trim(),
    from: String(override.from ?? env.EMAIL_FROM ?? "").trim() || DEFAULT_EMAIL_FROM,
    apiUrl: String(override.brevoApiUrl ?? BREVO_SMTP_API_URL).trim() || BREVO_SMTP_API_URL,
  };
}

function isBrevoConfigured(config) {
  return Boolean(config && config.apiKey && parseEmailSender(config.from));
}

function resolveEmailTransport(override = {}) {
  const providerMode = getEmailProviderMode(override);
  const brevoConfig = getBrevoConfig(override);
  const smtpConfig = getSmtpConfig(override);
  const brevoReady = isBrevoConfigured(brevoConfig);
  const smtpReady = isSmtpConfigured(smtpConfig);

  if (providerMode === "brevo") {
    return brevoReady ? { provider: "brevo", brevoConfig } : { provider: null, reason: "Brevo HTTPS API not configured" };
  }

  if (providerMode === "smtp") {
    return smtpReady ? { provider: "smtp", smtpConfig } : { provider: null, reason: "SMTP transport not configured" };
  }

  if (brevoReady) {
    return { provider: "brevo", brevoConfig };
  }

  if (smtpReady) {
    return { provider: "smtp", smtpConfig };
  }

  return { provider: null, reason: "Email transport not configured" };
}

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
      DEFAULT_EMAIL_FROM,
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

  // Strip emails, SMTP URIs, API keys, auth headers/secrets, hostnames, and IP:port connection details
  const scrubbed = rawMsg
    .replace(/smtps?:\/\/[^\s"']+/gi, "[redacted-smtp-uri]")
    .replace(/\bxkeysib-[a-z0-9._-]+/gi, "[redacted-api-key]")
    .replace(/\bAUTH\s+[A-Z0-9_-]+\s+\S+/gi, "AUTH [redacted]")
    .replace(/\bBearer\s+\S+/gi, "Bearer [redacted]")
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[redacted-email]")
    .replace(/\b(pass(?:word)?|secret|token|user(?:name)?|api[-_]?key)\s*[:=]\s*\S+/gi, "$1=[redacted]")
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

async function sendViaBrevoApi({
  brevoConfig,
  recipientEmail,
  recipientName,
  subject,
  text,
  html,
  fetchImpl,
}) {
  const sender = parseEmailSender(brevoConfig.from);
  if (!sender) {
    const err = new Error("Invalid EMAIL_FROM sender address");
    err.code = "BREVO_INVALID_SENDER";
    throw err;
  }

  const fetchFn = typeof fetchImpl === "function" ? fetchImpl : globalThis.fetch;
  if (typeof fetchFn !== "function") {
    const err = new Error("Global fetch API is unavailable for Brevo email delivery");
    err.code = "BREVO_FETCH_UNAVAILABLE";
    throw err;
  }

  const controller = new AbortController();
  const timeoutTimer = setTimeout(() => {
    controller.abort();
  }, EMAIL_SEND_DEADLINE_MS);

  try {
    const response = await fetchFn(brevoConfig.apiUrl, {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        "api-key": brevoConfig.apiKey,
      },
      body: JSON.stringify({
        sender,
        to: [
          {
            email: recipientEmail,
            ...(recipientName ? { name: recipientName } : {}),
          },
        ],
        subject,
        htmlContent: html,
        textContent: text,
      }),
      signal: controller.signal,
    });

    const rawText = await response.text().catch(() => "");
    let payload = null;
    if (rawText) {
      try {
        payload = JSON.parse(rawText);
      } catch {
        payload = null;
      }
    }

    if (!response.ok) {
      const apiMessage =
        (payload && typeof payload.message === "string" && payload.message) ||
        `Brevo HTTP ${response.status}`;
      const apiErr = new Error(apiMessage);
      apiErr.code = `BREVO_HTTP_${response.status}`;
      throw apiErr;
    }

    return {
      messageId: payload && payload.messageId ? String(payload.messageId) : null,
    };
  } catch (err) {
    if (err && err.name === "AbortError") {
      const timeoutErr = new Error("Brevo HTTPS email delivery timed out");
      timeoutErr.code = "ETIMEDOUT";
      throw timeoutErr;
    }
    throw err;
  } finally {
    clearTimeout(timeoutTimer);
  }
}

async function deliverBookingConfirmationNow({
  bookingSummary,
  recipientEmail,
  transportFactory,
  fetchImpl,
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
  const resolved = hasExplicitFactory
    ? { provider: "smtp", smtpConfig }
    : resolveEmailTransport(configOverride);

  // Never falsely mark unconfigured email transport as SENT
  if (!resolved.provider) {
    await prisma.booking.updateMany({
      where: {
        bookingReference,
        emailStatus: { not: "SENT" },
      },
      data: {
        emailError: resolved.reason || "Email transport not configured",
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
    let info;
    if (resolved.provider === "brevo") {
      info = await sendViaBrevoApi({
        brevoConfig: resolved.brevoConfig,
        recipientEmail,
        recipientName: bookingSummary.customerName,
        subject,
        text,
        html,
        fetchImpl,
      });
    } else {
      transport = hasExplicitFactory
        ? transportFactory(resolved.smtpConfig)
        : createSmtpTransport(resolved.smtpConfig);

      const sendPromise = transport.sendMail({
        from: resolved.smtpConfig.from,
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

      try {
        info = await Promise.race([sendPromise, deadlinePromise]);
      } finally {
        clearTimeout(deadlineTimer);
      }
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
      provider: resolved.provider,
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
    fetchImpl: options.fetchImpl,
    configOverride: options.configOverride,
    prismaClient: options.prismaClient,
  }).finally(() => {
    inFlightEmailDeliveries.delete(bookingReference);
  });

  inFlightEmailDeliveries.set(bookingReference, deliveryPromise);
  return deliveryPromise;
}

module.exports = {
  parseEmailSender,
  getEmailProviderMode,
  getBrevoConfig,
  isBrevoConfigured,
  resolveEmailTransport,
  getSmtpConfig,
  isSmtpConfigured,
  sanitizeEmailError,
  sendBookingConfirmationEmail,
};
