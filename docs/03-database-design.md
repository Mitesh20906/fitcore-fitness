# 03 — Database Design (PostgreSQL & Prisma ORM)

**Project:** FitCore Fitness — Fitness Studio & Online Booking System  
**Phase:** Phase 0 (Planning)  

---

## 1. Design Principles

1. **Relational Integrity:** Foreign keys enforce valid links between programs, locations, trainers, schedules, and bookings.
2. **Atomic Capacity Enforcement:** Overbooking is prevented at the database transaction level using atomic conditional updates and row-level locking on `session_schedules`.
3. **Duplicate Submission Prevention:** Both client retry keys (`idempotency_key`) and business-level uniqueness (`(schedule_id, customer_email)`) prevent duplicate bookings.
4. **Customer Privacy:** Customer PII lives exclusively in `bookings`, never exposed via unauthenticated public listing endpoints.
5. **Dev & Test Isolation:** Development (`fitcore_dev`) and automated test (`fitcore_test`) databases are strictly separated via environment files.

---

## 2. Mermaid Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    PROGRAM ||--o{ SESSION_SCHEDULE : offers
    LOCATION ||--o{ TRAINER : staffs
    LOCATION ||--o{ SESSION_SCHEDULE : hosts
    TRAINER ||--o{ SESSION_SCHEDULE : leads
    SESSION_SCHEDULE ||--o{ BOOKING : reserves

    PROGRAM {
        uuid id PK
        string slug UK
        string name
        enum category
        string short_description
        text description
        int duration_minutes
        string difficulty_level
        boolean supports_group
        boolean supports_one_on_one
        string image_url
        boolean is_active
        datetime created_at
        datetime updated_at
    }

    LOCATION {
        uuid id PK
        string slug UK
        string name
        string city
        string address_line
        string postal_code
        string phone
        string email
        string opening_hours
        string[] amenities
        string image_url
        boolean is_active
        datetime created_at
        datetime updated_at
    }

    TRAINER {
        uuid id PK
        string slug UK
        uuid location_id FK
        string full_name
        string specialty
        text bio
        string certifications
        int experience_years
        string image_url
        boolean is_active
        datetime created_at
        datetime updated_at
    }

    SESSION_SCHEDULE {
        uuid id PK
        uuid program_id FK
        uuid location_id FK
        uuid trainer_id FK
        enum session_type
        date session_date
        string start_time
        string end_time
        datetime starts_at
        datetime ends_at
        int capacity
        int booked_count
        enum status
        datetime created_at
        datetime updated_at
    }

    BOOKING {
        uuid id PK
        string booking_reference UK
        string idempotency_key UK
        uuid schedule_id FK
        string customer_name
        string customer_email
        string customer_phone
        enum status
        enum email_status
        string email_error
        datetime email_sent_at
        datetime created_at
        datetime updated_at
    }
```

---

## 3. Proposed Tables, Columns & Constraints

### 3.1 `programs`

Stores fitness programs offered across FitCore studios.

| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK`, default `uuid()` | Internal identifier |
| `slug` | `VARCHAR(100)` | `UNIQUE`, `NOT NULL` | URL-safe identifier (e.g., `strength-foundations`) |
| `name` | `VARCHAR(120)` | `NOT NULL` | Display title |
| `category` | `ProgramCategory` | `NOT NULL` | Enum: `STRENGTH`, `YOGA`, `CARDIO`, `PERSONAL_TRAINING` |
| `short_description` | `VARCHAR(240)` | `NOT NULL` | Card summary text |
| `description` | `TEXT` | `NOT NULL` | Full program overview |
| `duration_minutes` | `INTEGER` | `NOT NULL`, `> 0` | Typical session length (e.g., `45`, `60`) |
| `difficulty_level` | `VARCHAR(40)` | `NOT NULL` | e.g., `All Levels`, `Beginner`, `Intermediate` |
| `supports_group` | `BOOLEAN` | `NOT NULL`, default `true` | Valid for `GROUP_CLASS` |
| `supports_one_on_one` | `BOOLEAN` | `NOT NULL`, default `true` | Valid for `ONE_ON_ONE` |
| `image_url` | `VARCHAR(255)` | `NOT NULL` | Local public asset path |
| `is_active` | `BOOLEAN` | `NOT NULL`, default `true` | Soft visibility toggle |
| `created_at` / `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | Audit timestamps |

### 3.2 `locations`

Stores FitCore gym and yoga studio branches.

| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK` | Internal identifier |
| `slug` | `VARCHAR(100)` | `UNIQUE`, `NOT NULL` | e.g., `downtown-flagship` |
| `name` | `VARCHAR(120)` | `NOT NULL` | Studio name |
| `city` | `VARCHAR(80)` | `NOT NULL` | City name |
| `address_line` | `VARCHAR(200)` | `NOT NULL` | Street address |
| `postal_code` | `VARCHAR(20)` | `NOT NULL` | Postal/ZIP code |
| `phone` | `VARCHAR(30)` | `NOT NULL` | Studio contact phone |
| `email` | `VARCHAR(120)` | `NOT NULL` | Studio contact email |
| `opening_hours` | `VARCHAR(160)` | `NOT NULL` | Human-readable operating hours |
| `amenities` | `TEXT[]` | `NOT NULL` | Array of highlights (e.g., `Heated Yoga Room`, `Showers`) |
| `image_url` | `VARCHAR(255)` | `NOT NULL` | Local public asset path |
| `is_active` | `BOOLEAN` | `NOT NULL`, default `true` | Active studio flag |
| `created_at` / `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | Audit timestamps |

### 3.3 `trainers`

Stores FitCore coaches and yoga instructors.

| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK` | Internal identifier |
| `slug` | `VARCHAR(100)` | `UNIQUE`, `NOT NULL` | URL/filter key |
| `location_id` | `UUID` | `FK -> locations(id)` | Primary assigned studio |
| `full_name` | `VARCHAR(120)` | `NOT NULL` | Trainer display name |
| `specialty` | `VARCHAR(120)` | `NOT NULL` | e.g., `Barbell Strength & Mobility` |
| `bio` | `TEXT` | `NOT NULL` | Short biography |
| `certifications` | `VARCHAR(200)` | `NOT NULL` | e.g., `CSCS, RYT-200` |
| `experience_years` | `INTEGER` | `NOT NULL`, `>= 0` | Years coaching |
| `image_url` | `VARCHAR(255)` | `NOT NULL` | Local portrait asset |
| `is_active` | `BOOLEAN` | `NOT NULL`, default `true` | Active trainer flag |
| `created_at` / `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | Audit timestamps |

### 3.4 `session_schedules`

Represents bookable time slots for a specific program, studio location, session type, and trainer.

| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK` | Schedule slot ID |
| `program_id` | `UUID` | `FK -> programs(id)`, `NOT NULL` | Offered program |
| `location_id` | `UUID` | `FK -> locations(id)`, `NOT NULL` | Hosting studio |
| `trainer_id` | `UUID` | `FK -> trainers(id)`, `NOT NULL` | Assigned trainer (must belong to `location_id`) |
| `session_type` | `SessionType` | `NOT NULL` | Enum: `GROUP_CLASS`, `ONE_ON_ONE` (`capacity = 1` enforced for `ONE_ON_ONE`) |
| `session_date` | `DATE` | `NOT NULL` | IST calendar date (`YYYY-MM-DD`) |
| `start_time` | `VARCHAR(5)` | `NOT NULL` | 24h IST slot start (`"07:30"`) |
| `end_time` | `VARCHAR(5)` | `NOT NULL` | 24h IST slot end (`"08:30"`) |
| `starts_at` | `TIMESTAMPTZ` | `NOT NULL` | Exact UTC start timestamp (`Asia/Kolkata` presentation) |
| `ends_at` | `TIMESTAMPTZ` | `NOT NULL`, `CHECK (ends_at > starts_at)` | Exact UTC end timestamp |
| `capacity` | `INTEGER` | `NOT NULL`, `CHECK (capacity > 0)` | Max bookings (`1` for `ONE_ON_ONE`, e.g. `12–16` for `GROUP_CLASS`) |
| `booked_count` | `INTEGER` | `NOT NULL`, default `0`, `CHECK (booked_count >= 0 AND booked_count <= capacity)` | Current confirmed bookings |
| `status` | `ScheduleStatus` | `NOT NULL`, default `AVAILABLE` | Enum: `AVAILABLE`, `CANCELLED` |
| `created_at` / `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | Audit timestamps |

### 3.5 `bookings`

Stores customer reservations and confirmation email tracking.

| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK` | Internal primary key |
| `booking_reference` | `VARCHAR(32)` | `UNIQUE`, `NOT NULL` | Public reference (e.g., `FC-20261210-A7K2`) |
| `idempotency_key` | `VARCHAR(64)` | `UNIQUE`, `NOT NULL` | Client-supplied UUID per booking attempt |
| `schedule_id` | `UUID` | `FK -> session_schedules(id)`, `NOT NULL` | Reserved slot |
| `customer_name` | `VARCHAR(120)` | `NOT NULL` | Full name |
| `customer_email` | `VARCHAR(160)` | `NOT NULL` | Stored normalized lowercase |
| `customer_phone` | `VARCHAR(30)` | `NOT NULL` | Normalized phone string |
| `status` | `BookingStatus` | `NOT NULL`, default `CONFIRMED` | Enum: `CONFIRMED`, `CANCELLED` |
| `email_status` | `EmailStatus` | `NOT NULL`, default `PENDING` | Enum: `PENDING`, `SENT`, `FAILED` |
| `email_error` | `VARCHAR(255)` | `NULLABLE` | Sanitized failure summary (no secrets/PII) |
| `email_sent_at` | `TIMESTAMPTZ` | `NULLABLE` | Timestamp when SMTP accepted message |
| `created_at` / `updated_at` | `TIMESTAMPTZ` | `NOT NULL` | Audit timestamps |

---

## 4. Database Constraints & Concurrency Strategy

### 4.1 Preventing Overbooking

Inside `prisma.$transaction`:
1. Execute an atomic conditional update on `session_schedules`:
   - Increment `booked_count` by `1` **only where** `id = scheduleId`, `status = 'AVAILABLE'`, `starts_at > NOW()`, and `booked_count < capacity`.
2. PostgreSQL acquires a row lock on that `session_schedules` row during the transaction, serializing concurrent booking attempts for the same slot.
3. If `0` rows are updated, roll back immediately and return `409 Conflict` (`SLOT_FULL` or `SLOT_UNAVAILABLE`) after checking whether the schedule exists (`404` if missing).
4. In addition, a PostgreSQL `CHECK (booked_count <= capacity)` constraint guarantees capacity can never be exceeded even by a bug.

### 4.2 Preventing Duplicate Submissions

1. **Retry / Double-Click Protection:** `bookings.idempotency_key` is `UNIQUE`. If a user retries the exact same submission (e.g., network timeout or double-click), the API detects the existing `idempotency_key` and returns the already-created booking (`200 OK`) without incrementing `booked_count` again or creating a second row.
2. **Duplicate Person + Slot Protection:** A composite unique constraint on `(schedule_id, customer_email)` (or partial unique index `WHERE status = 'CONFIRMED'`) ensures the same email cannot reserve the same session twice even across different browser tabs. If hit, the transaction rolls back and returns `409 Conflict` (`DUPLICATE_BOOKING`).

---

## 5. Indexing Plan

- `programs(category, is_active)` — fast program filtering.
- `trainers(location_id, is_active)` — trainer lookup by studio.
- `session_schedules(program_id, location_id, session_type, session_date)` — fast Step 2 slot lookup.
- `session_schedules(starts_at)` — chronological ordering and future-slot filtering.
- `bookings(booking_reference)` — unique index for confirmation lookup.
- `bookings(idempotency_key)` — unique index for retry protection.
- `bookings(schedule_id, customer_email)` — composite unique constraint preventing double-booking.

---

## 6. Migrations, Seeding & Environment Separation

- **Initial Migration (`20261209104800_init_business_schema`):** Includes Prisma-generated tables/indexes plus PostgreSQL `CHECK` constraints (`programs_duration_positive_chk`, `programs_session_support_chk`, `trainers_experience_non_negative_chk`, `session_schedules_capacity_positive_chk`, `session_schedules_booked_count_range_chk`, `session_schedules_time_order_chk`, `session_schedules_one_on_one_capacity_chk`, `bookings_normalized_email_chk`, `bookings_customer_name_length_chk`) and PL/pgSQL trigger `trg_validate_session_schedule_integrity` preventing trainer overlap and enforcing program/location/sessionType consistency.
- **Migration Commands:**
  - Development (`fitcore_dev` + `fitcore_shadow`): `npx.cmd prisma migrate dev`
  - Testing (`fitcore_test` via `.env.test`): apply via `npx.cmd prisma migrate deploy` with `.env.test` loaded.
- **Seed Script (`backend/prisma/seed.js`):** Idempotent (`upsert` + batch `createMany` for non-existing slots) script populating 4 fitness programs, 3 FitCore locations, 6 trainers, and 168 rolling 14-day schedules in `Asia/Kolkata` (including 1 full group slot and 1 full 1-on-1 slot backed by 3 consistent sample bookings). Repeated runs create `0` duplicates and preserve existing bookings. Run via `npx.cmd prisma db seed`.
- **Development vs. Test Databases:**
  - Development uses `DATABASE_URL` in `backend/.env` (`fitcore_dev`).
  - Jest + Supertest loads `backend/.env.test` pointing to `fitcore_test`, verifies `current_database() === 'fitcore_test'` via `assertTestDatabase()`, and resets/seeds deterministic fixtures before integration runs.
