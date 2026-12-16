const path = require("path");
const dotenv = require("dotenv");
const { z } = require("zod");

const envFile = process.env.NODE_ENV === "test" ? ".env.test" : ".env";
dotenv.config({ path: path.resolve(process.cwd(), envFile) });

function parseOptionalTrimmed(value) {
  if (typeof value !== "string") return "";
  return value.trim();
}

function parseBooleanFlag(value, defaultValue = false) {
  if (typeof value === "boolean") return value;
  if (typeof value !== "string") return defaultValue;
  const normalized = value.trim().toLowerCase();
  if (normalized === "true" || normalized === "1") return true;
  if (normalized === "false" || normalized === "0" || normalized === "") {
    return false;
  }
  return defaultValue;
}

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(5002),
  FRONTEND_ORIGIN: z.string().url().default("http://localhost:3002"),
  DATABASE_URL: z.string().min(1).optional(),
  SHADOW_DATABASE_URL: z.string().min(1).optional(),
  BOOKING_TOKEN_SECRET: z
    .string()
    .min(32, "BOOKING_TOKEN_SECRET must be at least 32 characters"),
  BOOKING_TOKEN_TTL_SECONDS: z.coerce.number().int().positive().default(86400),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(900000),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(100),
  BOOKING_RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(900000),
  BOOKING_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(10),
  BOOKING_LOOKUP_RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(900000),
  BOOKING_LOOKUP_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(30),
  SMTP_HOST: z.string().optional().transform(parseOptionalTrimmed),
  SMTP_PORT: z.preprocess(
    (val) => (val === "" || val === undefined ? 587 : val),
    z.coerce.number().int().min(1).max(65535).default(587)
  ),
  SMTP_SECURE: z
    .any()
    .optional()
    .transform((val) => parseBooleanFlag(val, false)),
  SMTP_USER: z.string().optional().transform(parseOptionalTrimmed),
  SMTP_PASS: z.string().optional().transform(parseOptionalTrimmed),
  EMAIL_FROM: z
    .string()
    .optional()
    .transform((val) => parseOptionalTrimmed(val) || "FitCore Fitness <no-reply@fitcore.example>"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment configuration:", parsed.error.flatten().fieldErrors);
  process.exit(1);
}

module.exports = parsed.data;
