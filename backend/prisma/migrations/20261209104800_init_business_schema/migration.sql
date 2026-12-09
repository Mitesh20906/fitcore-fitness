-- CreateEnum
CREATE TYPE "ProgramCategory" AS ENUM ('STRENGTH', 'YOGA', 'CARDIO', 'PERSONAL_TRAINING');

-- CreateEnum
CREATE TYPE "SessionType" AS ENUM ('GROUP_CLASS', 'ONE_ON_ONE');

-- CreateEnum
CREATE TYPE "ScheduleStatus" AS ENUM ('AVAILABLE', 'CANCELLED');

-- CreateEnum
CREATE TYPE "BookingStatus" AS ENUM ('CONFIRMED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "EmailStatus" AS ENUM ('PENDING', 'SENT', 'FAILED');

-- CreateTable
CREATE TABLE "programs" (
    "id" UUID NOT NULL,
    "slug" VARCHAR(100) NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "category" "ProgramCategory" NOT NULL,
    "short_description" VARCHAR(240) NOT NULL,
    "description" TEXT NOT NULL,
    "duration_minutes" INTEGER NOT NULL,
    "difficulty_level" VARCHAR(40) NOT NULL,
    "supports_group" BOOLEAN NOT NULL DEFAULT true,
    "supports_one_on_one" BOOLEAN NOT NULL DEFAULT true,
    "image_url" VARCHAR(255) NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "programs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "locations" (
    "id" UUID NOT NULL,
    "slug" VARCHAR(100) NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "city" VARCHAR(80) NOT NULL,
    "address_line" VARCHAR(200) NOT NULL,
    "postal_code" VARCHAR(20) NOT NULL,
    "phone" VARCHAR(30) NOT NULL,
    "email" VARCHAR(120) NOT NULL,
    "opening_hours" VARCHAR(160) NOT NULL,
    "amenities" TEXT[],
    "image_url" VARCHAR(255) NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "locations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trainers" (
    "id" UUID NOT NULL,
    "slug" VARCHAR(100) NOT NULL,
    "location_id" UUID NOT NULL,
    "full_name" VARCHAR(120) NOT NULL,
    "specialty" VARCHAR(120) NOT NULL,
    "bio" TEXT NOT NULL,
    "certifications" VARCHAR(200) NOT NULL,
    "experience_years" INTEGER NOT NULL,
    "image_url" VARCHAR(255) NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "trainers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "session_schedules" (
    "id" UUID NOT NULL,
    "program_id" UUID NOT NULL,
    "location_id" UUID NOT NULL,
    "trainer_id" UUID NOT NULL,
    "session_type" "SessionType" NOT NULL,
    "session_date" DATE NOT NULL,
    "start_time" VARCHAR(5) NOT NULL,
    "end_time" VARCHAR(5) NOT NULL,
    "starts_at" TIMESTAMPTZ(6) NOT NULL,
    "ends_at" TIMESTAMPTZ(6) NOT NULL,
    "capacity" INTEGER NOT NULL,
    "booked_count" INTEGER NOT NULL DEFAULT 0,
    "status" "ScheduleStatus" NOT NULL DEFAULT 'AVAILABLE',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "session_schedules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bookings" (
    "id" UUID NOT NULL,
    "booking_reference" VARCHAR(32) NOT NULL,
    "idempotency_key" VARCHAR(64) NOT NULL,
    "schedule_id" UUID NOT NULL,
    "customer_name" VARCHAR(120) NOT NULL,
    "customer_email" VARCHAR(160) NOT NULL,
    "customer_phone" VARCHAR(30) NOT NULL,
    "status" "BookingStatus" NOT NULL DEFAULT 'CONFIRMED',
    "email_status" "EmailStatus" NOT NULL DEFAULT 'PENDING',
    "email_error" VARCHAR(255),
    "email_sent_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "bookings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "programs_slug_key" ON "programs"("slug");

-- CreateIndex
CREATE INDEX "programs_category_is_active_idx" ON "programs"("category", "is_active");

-- CreateIndex
CREATE UNIQUE INDEX "locations_slug_key" ON "locations"("slug");

-- CreateIndex
CREATE INDEX "locations_is_active_idx" ON "locations"("is_active");

-- CreateIndex
CREATE UNIQUE INDEX "trainers_slug_key" ON "trainers"("slug");

-- CreateIndex
CREATE INDEX "trainers_location_id_is_active_idx" ON "trainers"("location_id", "is_active");

-- CreateIndex
CREATE INDEX "session_schedules_program_id_location_id_session_type_sessi_idx" ON "session_schedules"("program_id", "location_id", "session_type", "session_date");

-- CreateIndex
CREATE INDEX "session_schedules_starts_at_idx" ON "session_schedules"("starts_at");

-- CreateIndex
CREATE INDEX "session_schedules_trainer_id_starts_at_idx" ON "session_schedules"("trainer_id", "starts_at");

-- CreateIndex
CREATE UNIQUE INDEX "bookings_booking_reference_key" ON "bookings"("booking_reference");

-- CreateIndex
CREATE UNIQUE INDEX "bookings_idempotency_key_key" ON "bookings"("idempotency_key");

-- CreateIndex
CREATE INDEX "bookings_schedule_id_idx" ON "bookings"("schedule_id");

-- CreateIndex
CREATE UNIQUE INDEX "bookings_schedule_id_customer_email_key" ON "bookings"("schedule_id", "customer_email");

-- AddForeignKey
ALTER TABLE "trainers" ADD CONSTRAINT "trainers_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "session_schedules" ADD CONSTRAINT "session_schedules_program_id_fkey" FOREIGN KEY ("program_id") REFERENCES "programs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "session_schedules" ADD CONSTRAINT "session_schedules_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "session_schedules" ADD CONSTRAINT "session_schedules_trainer_id_fkey" FOREIGN KEY ("trainer_id") REFERENCES "trainers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_schedule_id_fkey" FOREIGN KEY ("schedule_id") REFERENCES "session_schedules"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


-- ============================================================================
-- Custom Database-Level CHECK Constraints & Consistency Triggers
-- ============================================================================

-- Programs constraints
ALTER TABLE "programs"
  ADD CONSTRAINT "programs_duration_positive_chk" CHECK ("duration_minutes" > 0),
  ADD CONSTRAINT "programs_session_support_chk" CHECK ("supports_group" OR "supports_one_on_one");

-- Trainers constraints
ALTER TABLE "trainers"
  ADD CONSTRAINT "trainers_experience_non_negative_chk" CHECK ("experience_years" >= 0);

-- Session Schedules constraints
ALTER TABLE "session_schedules"
  ADD CONSTRAINT "session_schedules_capacity_positive_chk" CHECK ("capacity" > 0),
  ADD CONSTRAINT "session_schedules_booked_count_range_chk" CHECK ("booked_count" >= 0 AND "booked_count" <= "capacity"),
  ADD CONSTRAINT "session_schedules_time_order_chk" CHECK ("ends_at" > "starts_at"),
  ADD CONSTRAINT "session_schedules_one_on_one_capacity_chk" CHECK ("session_type" <> 'ONE_ON_ONE' OR "capacity" = 1);

-- Bookings constraints
ALTER TABLE "bookings"
  ADD CONSTRAINT "bookings_normalized_email_chk" CHECK ("customer_email" = lower(trim("customer_email"))),
  ADD CONSTRAINT "bookings_customer_name_length_chk" CHECK (char_length(trim("customer_name")) >= 2);

-- Trigger: Enforce trainer/location/program/session_type consistency and prevent overlapping trainer schedules
CREATE OR REPLACE FUNCTION validate_session_schedule_integrity()
RETURNS TRIGGER AS $$
DECLARE
  v_trainer_location UUID;
  v_supports_group BOOLEAN;
  v_supports_one_on_one BOOLEAN;
  v_conflict_count INTEGER;
BEGIN
  -- 1. Verify trainer belongs to the schedule's location
  SELECT "location_id" INTO v_trainer_location
  FROM "trainers"
  WHERE "id" = NEW."trainer_id";

  IF v_trainer_location IS NULL THEN
    RAISE EXCEPTION 'Assigned trainer does not exist';
  END IF;

  IF v_trainer_location <> NEW."location_id" THEN
    RAISE EXCEPTION 'Trainer primary location does not match schedule location';
  END IF;

  -- 2. Verify program supports the requested session_type
  SELECT "supports_group", "supports_one_on_one"
  INTO v_supports_group, v_supports_one_on_one
  FROM "programs"
  WHERE "id" = NEW."program_id";

  IF v_supports_group IS NULL THEN
    RAISE EXCEPTION 'Assigned program does not exist';
  END IF;

  IF NEW."session_type" = 'GROUP_CLASS' AND NOT v_supports_group THEN
    RAISE EXCEPTION 'Program does not support GROUP_CLASS sessions';
  END IF;

  IF NEW."session_type" = 'ONE_ON_ONE' AND NOT v_supports_one_on_one THEN
    RAISE EXCEPTION 'Program does not support ONE_ON_ONE sessions';
  END IF;

  -- 3. Prevent overlapping AVAILABLE schedules for the same trainer
  IF NEW."status" = 'AVAILABLE' THEN
    SELECT COUNT(*) INTO v_conflict_count
    FROM "session_schedules" s
    WHERE s."trainer_id" = NEW."trainer_id"
      AND s."id" <> NEW."id"
      AND s."status" = 'AVAILABLE'
      AND s."starts_at" < NEW."ends_at"
      AND s."ends_at" > NEW."starts_at";

    IF v_conflict_count > 0 THEN
      RAISE EXCEPTION 'Trainer schedule overlaps with an existing available session';
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_validate_session_schedule_integrity
BEFORE INSERT OR UPDATE OF "program_id", "location_id", "trainer_id", "session_type", "starts_at", "ends_at", "status"
ON "session_schedules"
FOR EACH ROW
EXECUTE FUNCTION validate_session_schedule_integrity();
