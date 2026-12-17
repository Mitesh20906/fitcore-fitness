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

function parseOriginList(rawValue) {
  const parts = String(rawValue || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  if (parts.length === 0) return [];

  const origins = [];
  for (const part of parts) {
    if (part === "*") return null;
    const url = new URL(part);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return null;
    }
    origins.push(url.origin);
  }
  return Array.from(new Set(origins));
}

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(5002),
  FRONTEND_ORIGIN: z
    .string()
    .default("http://localhost:3002")
    .transform((val, ctx) => {
      try {
        const origins = parseOriginList(val);
        if (!origins || origins.length === 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message:
              "FRONTEND_ORIGIN must contain one or more comma-separated http/https origins (wildcards are not allowed).",
          });
          return z.NEVER;
        }
        return origins.join(",");
      } catch {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "FRONTEND_ORIGIN contains an invalid URL.",
        });
        return z.NEVER;
      }
    }),
  AUTO_MAINTAIN_SCHEDULES: z
    .any()
    .optional()
    .transform((val) =>
      parseBooleanFlag(val, process.env.NODE_ENV !== "test")
    ),
  DATABASE_URL: z.string().min(1).optional(),
  SHADOW_DATABASE_URL: z.string().min(1).optional(),
  BOOKING_TOKEN_SECRET: z
    .string()
    .min(32, "BOOKING_TOKEN_SECRET must be at least 32 characters"),
  BOOKING_TOKEN_TTL_SECONDS: z.coerce.number().int().positive().default(86400),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(900000),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(300),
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
  EMAIL_PROVIDER: z.preprocess(
    (val) => (val === "" || val === undefined ? "auto" : String(val).trim().toLowerCase()),
    z.enum(["auto", "brevo", "smtp"]).default("auto")
  ),
  BREVO_API_KEY: z.string().optional().transform(parseOptionalTrimmed),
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

const FRONTEND_ORIGINS = parsed.data.FRONTEND_ORIGIN.split(",")
  .map((s) => s.trim())
  .filter(Boolean);

module.exports = {
  ...parsed.data,
  FRONTEND_ORIGINS,
};
