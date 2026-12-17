# FitCore Fitness — Database Schema, Schedule Lifecycle & REST API

---

## 1. Entity-Relationship Diagram (PostgreSQL + Prisma)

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
        int duration_minutes
        boolean supports_group
        boolean supports_one_on_one
        boolean is_active
    }

    LOCATION {
        uuid id PK
        string slug UK
        string name
        string city
        string opening_hours
        string[] amenities
        boolean is_active
    }

    TRAINER {
        uuid id PK
        string slug UK
        uuid location_id FK
        string full_name
        string specialty
        int experience_years
        boolean is_active
    }

    SESSION_SCHEDULE {
        uuid id PK
        uuid program_id FK
        uuid location_id FK
        uuid trainer_id FK
        enum session_type
        date session_date
        timestamptz starts_at
        timestamptz ends_at
        int capacity
        int booked_count
        enum status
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
        timestamptz email_sent_at
    }
```

### Database Constraints & Concurrency Protection
- **Migration:** `backend/prisma/migrations/20261209104800_init_business_schema/migration.sql` enforces PostgreSQL `CHECK` constraints (`capacity > 0`, `0 <= booked_count <= capacity`, `ends_at > starts_at`, `ONE_ON_ONE` `capacity = 1`, `duration_minutes > 0`, normalized lowercase email) plus trigger `trg_validate_session_schedule_integrity` (preventing overlapping trainer schedules and studio mismatches).
- **Atomic Seat Reservation (`bookingService.js`):** Inside `prisma.$transaction`, `createBooking` runs conditional SQL `UPDATE "session_schedules" SET "booked_count" = "booked_count" + 1 WHERE id = $1 AND status = 'AVAILABLE' AND starts_at > NOW() AND booked_count < capacity`. PostgreSQL locks the row; `0` rows affected rolls back with `409 SLOT_FULL` or `SCHEDULE_UNAVAILABLE`.
- **Duplicate & Replay Prevention:**
  - `bookings.idempotency_key` (`UNIQUE`): identical payload retries return `200 OK` (`idempotentReplay: true`) without reserving a second seat or resending email; conflicting payload reuse returns `409 IDEMPOTENCY_KEY_CONFLICT`.
  - `UNIQUE (schedule_id, customer_email)`: prevents duplicate reservations by the same email for the same slot (`409 DUPLICATE_BOOKING`).

---

## 2. Booking Schedule Lifecycle & Maintenance

1. **Seed Baseline (`backend/prisma/seed.js`):** Idempotently upserts `3` Bengaluru studios, `4` programs, `6` trainers, initial rolling `+1..+14` IST day slots (`12` daily templates), and `2` pre-filled full-capacity slots for `FULL` UI testing without resetting existing reservations.
2. **Self-Healing Rolling Horizon (`backend/src/services/scheduleMaintenanceService.js`):**
   - `catalogService.listSchedules()` invokes `ensureScheduleHorizonIfNeeded()` (when `AUTO_MAINTAIN_SCHEDULES=true`) throttled once every 6 hours and coordinated by PostgreSQL `pg_try_advisory_lock`. If future `AVAILABLE` slots drop below `10` days ahead, missing slots through `+14` days are inserted safely without altering existing bookings.
   - Manual / cron execution is also supported via `npm.cmd run schedules:refresh` (`backend/scripts/refresh-schedules.js`).
3. **Timezone & Expiry Rules:** Dates and slots are constructed via `createISTDateTime()` (`Asia/Kolkata`, `+05:30`), stored as `Timestamptz`, and queried with `startsAt > NOW()`. Past or cancelled slots cannot be booked (`409 SCHEDULE_PAST` / `SCHEDULE_UNAVAILABLE`).

---

## 3. REST API Reference

Base URL: `/api` (dev `http://localhost:5002/api`) · `express.json({ limit: "16kb" })` · Zod validation on params, queries, and bodies.

| Method | Endpoint | Purpose & Rate Limit |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Liveness status (`generalApiLimiter`: `300 / 15 min`) |
| `GET` | `/api/health/db` | Live PostgreSQL `SELECT 1` check (errors scrubbed) |
| `GET` | `/api/programs` | List active programs (`?category=`, `?sessionType=`) |
| `GET` | `/api/locations` | List active studios with `activeTrainersCount` |
| `GET` | `/api/trainers` | List active trainers (`?locationId=`, `?programId=`) |
| `GET` | `/api/schedules` | Future available/full IST slots (`?programId=`, `?locationId=`, `?trainerId=`, `?sessionType=`, `?date=YYYY-MM-DD`) |
| `POST` | `/api/bookings` | Zod-validated, atomic booking creation + post-commit email trigger (`bookingCreateLimiter`: `10 / 15 min`) |
| `GET` | `/api/bookings/:reference` | Private confirmation summary (`X-Confirmation-Token` required, `bookingLookupLimiter`: `30 / 15 min`) |

### Booking Request & Error Contract
- **`POST /api/bookings` Body:** `{ scheduleId (UUID), idempotencyKey (UUID), customerName (2–100 chars), customerEmail (trimmed lowercase <=160), customerPhone (10–15 digits) }`.
- **Success:** Returns `201 Created` (`200 OK` on idempotent replay) with `{ booking, confirmationToken, idempotentReplay }`. Masked email (`maskedEmail`) is returned instead of raw contact details on subsequent lookups.
- **Error Envelope:** `{ "error": { "code": "...", "message": "...", "details": [...] } }` (`400 VALIDATION_ERROR`, `401/403` token/CORS errors, `404 SCHEDULE_NOT_FOUND` / `BOOKING_NOT_FOUND`, `409 SLOT_FULL` / `SCHEDULE_PAST` / `DUPLICATE_BOOKING` / `IDEMPOTENCY_KEY_CONFLICT`, `429 RATE_LIMITED`).

---

## 4. Confirmation Email Workflow

1. **Decoupled Dispatch (`emailService.js`):** Runs *only after* the database booking transaction commits, keeping `CONFIRMED` bookings safe even if SMTP fails.
2. **Status Handling:**
   - Unconfigured `SMTP_HOST`/`USER`/`PASS` -> stays `PENDING` (`emailError: "SMTP transport not configured"`); never falsely marked `SENT`.
   - SMTP `250 OK` -> updates `emailStatus = "SENT"`, `emailSentAt = NOW()`.
   - SMTP error or timeout (`connectionTimeout: 5000ms`, `greetingTimeout: 5000ms`, `socketTimeout: 8000ms`, hard `10000ms` deadline race — auto `secure: true` on port `465`) -> logs scrubbed error (`sanitizeEmailError`), sets `emailStatus = "FAILED"`, preserves booking.
3. **Safety & Escaping (`emailTemplateService.js`):** Escapes all dynamic text (`escapeHtml()`), omits phone numbers and confirmation tokens from emails, and prevents duplicate sends via in-flight `Map` lock and pre-send `SENT` checks. `/booking/confirmation` polls `PENDING` bookings cleanly up to 2 times (`3s` apart).
