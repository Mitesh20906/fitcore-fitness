const { z } = require("zod");
const { isValidCalendarDateString } = require("../utils/datetime");

const programCategoryEnum = z.enum([
  "STRENGTH",
  "YOGA",
  "CARDIO",
  "PERSONAL_TRAINING",
]);

const sessionTypeEnum = z.enum(["GROUP_CLASS", "ONE_ON_ONE"]);

const programsQuerySchema = z.object({
  category: programCategoryEnum.optional(),
  sessionType: sessionTypeEnum.optional(),
});

const trainersQuerySchema = z.object({
  locationId: z.string().uuid("Invalid location ID.").optional(),
  programId: z.string().uuid("Invalid program ID.").optional(),
});

const schedulesQuerySchema = z.object({
  programId: z.string().uuid("Invalid program ID.").optional(),
  locationId: z.string().uuid("Invalid location ID.").optional(),
  trainerId: z.string().uuid("Invalid trainer ID.").optional(),
  sessionType: sessionTypeEnum.optional(),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must use YYYY-MM-DD format.")
    .refine(isValidCalendarDateString, "Date must be a valid calendar date.")
    .optional(),
});

function normalizePhoneNumber(rawPhone) {
  return rawPhone.trim().replace(/\s+/g, " ");
}

function countDigits(value) {
  return (value.match(/\d/g) || []).length;
}

const createBookingSchema = z
  .object({
    scheduleId: z.string().uuid("Please select a valid session schedule."),
    idempotencyKey: z
      .string()
      .uuid("Invalid idempotency key. Please refresh and try again."),
    customerName: z
      .string()
      .trim()
      .min(2, "Full name must be at least 2 characters.")
      .max(100, "Full name must be 100 characters or fewer.")
      .regex(
        /^[\p{L}\p{M} .'-]+$/u,
        "Full name may only contain letters, spaces, periods, hyphens, and apostrophes."
      ),
    customerEmail: z
      .string()
      .trim()
      .toLowerCase()
      .email("Enter a valid email address.")
      .max(160, "Email address must be 160 characters or fewer."),
    customerPhone: z
      .string()
      .trim()
      .regex(
        /^[+\d\s().-]+$/,
        "Phone number may only contain digits, spaces, +, parentheses, dots, or hyphens."
      )
      .refine((val) => {
        const digits = countDigits(val);
        return digits >= 10 && digits <= 15;
      }, "Phone number must contain between 10 and 15 digits.")
      .transform(normalizePhoneNumber),
  })
  .strict();

const bookingReferenceParamSchema = z.object({
  reference: z
    .string()
    .trim()
    .regex(/^FC-[A-Z0-9-]{6,28}$/, "Invalid booking reference format."),
});

module.exports = {
  programsQuerySchema,
  trainersQuerySchema,
  schedulesQuerySchema,
  createBookingSchema,
  bookingReferenceParamSchema,
};
