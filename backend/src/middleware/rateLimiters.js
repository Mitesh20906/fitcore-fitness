const rateLimit = require("express-rate-limit");
const env = require("../config/env");

const generalApiLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      code: "RATE_LIMITED",
      message: "Too many requests. Please try again later.",
    },
  },
});

const bookingCreateLimiter = rateLimit({
  windowMs: env.BOOKING_RATE_LIMIT_WINDOW_MS,
  max: env.BOOKING_RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      code: "RATE_LIMITED",
      message: "Too many booking attempts. Please wait before trying again.",
    },
  },
});

const bookingLookupLimiter = rateLimit({
  windowMs: env.BOOKING_LOOKUP_RATE_LIMIT_WINDOW_MS,
  max: env.BOOKING_LOOKUP_RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      code: "RATE_LIMITED",
      message: "Too many confirmation lookup attempts. Please wait before trying again.",
    },
  },
});

module.exports = {
  generalApiLimiter,
  bookingCreateLimiter,
  bookingLookupLimiter,
};
