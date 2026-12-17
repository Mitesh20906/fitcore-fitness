const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const env = require("./config/env");
const { AppError } = require("./utils/errors");
const { generalApiLimiter } = require("./middleware/rateLimiters");
const healthRouter = require("./routes/health");
const catalogRouter = require("./routes/catalog");
const bookingsRouter = require("./routes/bookings");

const app = express();

if (env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      // Allow same-origin/non-browser tools (curl, healthchecks) with no Origin header
      if (!origin) {
        return callback(null, true);
      }
      if (env.FRONTEND_ORIGINS.includes(origin)) {
        return callback(null, true);
      }
      return callback(new AppError(403, "CORS_FORBIDDEN", "Origin is not allowed by CORS."));
    },
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "X-Confirmation-Token"],
  })
);
app.use(express.json({ limit: "16kb" }));

app.use("/api", generalApiLimiter);
app.use("/api/health", healthRouter);
app.use("/api", catalogRouter);
app.use("/api/bookings", bookingsRouter);

app.use((req, res) => {
  res.status(404).json({
    error: {
      code: "NOT_FOUND",
      message: "Requested endpoint was not found.",
    },
  });
});

app.use((err, req, res, next) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
        ...(err.details ? { details: err.details } : {}),
      },
    });
  }

  if (err && err.type === "entity.parse.failed") {
    return res.status(400).json({
      error: {
        code: "INVALID_JSON",
        message: "Malformed JSON request body.",
      },
    });
  }

  console.error("Unhandled API error:", err && err.code ? err.code : "INTERNAL_ERROR");
  return res.status(500).json({
    error: {
      code: "INTERNAL_ERROR",
      message: "An unexpected server error occurred.",
    },
  });
});

module.exports = app;
