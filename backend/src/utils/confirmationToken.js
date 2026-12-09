const crypto = require("crypto");
const env = require("../config/env");
const { AppError } = require("./errors");

const REFERENCE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function generateBookingReference(date = new Date()) {
  const istDate = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
    .format(date)
    .replace(/-/g, "");

  let suffix = "";
  for (let i = 0; i < 6; i += 1) {
    suffix += REFERENCE_ALPHABET[crypto.randomInt(0, REFERENCE_ALPHABET.length)];
  }
  return `FC-${istDate}-${suffix}`;
}

function signPayload(encodedPayload) {
  return crypto
    .createHmac("sha256", env.BOOKING_TOKEN_SECRET)
    .update(encodedPayload)
    .digest("base64url");
}

function signConfirmationToken(bookingReference, options = {}) {
  const nowSeconds = Math.floor(Date.now() / 1000);
  const ttlSeconds =
    typeof options.ttlSeconds === "number"
      ? options.ttlSeconds
      : env.BOOKING_TOKEN_TTL_SECONDS;

  const payload = {
    ref: bookingReference,
    iat: nowSeconds,
    exp: nowSeconds + ttlSeconds,
  };

  const encodedPayload = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const signature = signPayload(encodedPayload);
  return `${encodedPayload}.${signature}`;
}

function verifyConfirmationToken(token, expectedReference) {
  if (!token || typeof token !== "string") {
    throw new AppError(
      401,
      "MISSING_CONFIRMATION_TOKEN",
      "Confirmation token header is required."
    );
  }

  const parts = token.trim().split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    throw new AppError(
      401,
      "INVALID_CONFIRMATION_TOKEN",
      "Invalid confirmation token."
    );
  }

  const [encodedPayload, providedSignature] = parts;
  const expectedSignature = signPayload(encodedPayload);

  const providedBuf = Buffer.from(providedSignature, "utf8");
  const expectedBuf = Buffer.from(expectedSignature, "utf8");

  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    throw new AppError(
      401,
      "INVALID_CONFIRMATION_TOKEN",
      "Invalid confirmation token."
    );
  }

  let payload;
  try {
    payload = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8")
    );
  } catch {
    throw new AppError(
      401,
      "INVALID_CONFIRMATION_TOKEN",
      "Invalid confirmation token."
    );
  }

  const nowSeconds = Math.floor(Date.now() / 1000);
  if (typeof payload.exp !== "number" || payload.exp <= nowSeconds) {
    throw new AppError(
      401,
      "EXPIRED_CONFIRMATION_TOKEN",
      "Confirmation token has expired."
    );
  }

  if (!payload.ref || payload.ref !== expectedReference) {
    throw new AppError(
      403,
      "FORBIDDEN_CONFIRMATION_TOKEN",
      "Confirmation token does not match this booking reference."
    );
  }

  return payload;
}

module.exports = {
  generateBookingReference,
  signConfirmationToken,
  verifyConfirmationToken,
};
