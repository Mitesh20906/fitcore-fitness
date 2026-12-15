# 04 — API Specification & 3-Step Booking Workflow

**Project:** FitCore Fitness — Fitness Studio & Online Booking System  
**Phase:** Phase 0 (Planning)  

---

## 1. API Design Standards

- **Base Path:** `/api` (dev: `http://localhost:5002/api`, isolated test: `http://localhost:5003/api`)
- **Content-Type:** `application/json`
- **Validation:** Every query string, route param, and JSON body is validated via **Zod** before controller/service execution.
- **Standard Error Envelope:**
  ```json
  {
    "error": {
      "code": "VALIDATION_ERROR",
      "message": "Please check the highlighted fields.",
      "details": [
        { "field": "customerEmail", "message": "Enter a valid email address." }
      ]
    }
  }
  ```
- **No PII Leakage:** No endpoint lists customer bookings publicly. Confirmation lookup requires a signed, expiring token sent via the `X-Confirmation-Token` request header (never in URL query parameters or logs).

---

## 2. Proposed REST API Endpoints

| Method | Endpoint | Purpose | Rate Limit | Auth / Access |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Basic API health check | Exempt / High | Public |
| `GET` | `/api/health/db` | Live PostgreSQL connectivity check | Exempt / High | Public |
| `GET` | `/api/programs` | List active fitness programs (filterable by `category`, `sessionType`) | General | Public |
| `GET` | `/api/locations` | List active gym & yoga studio locations | General | Public |
| `GET` | `/api/trainers` | List active trainers (filterable by `locationId`, `programId`) | General | Public |
| `GET` | `/api/schedules` | List upcoming schedules for Step 2 with remaining spots (`capacity - bookedCount`) and `isAvailable` flag | General | Public (no customer PII) |
| `POST` | `/api/bookings` | Validate & atomically create a booking, generate reference + lookup token, trigger confirmation email | Strict (`10 / 15 min` per IP) | Public (Idempotent) |
| `GET` | `/api/bookings/:reference` | Retrieve booking summary & email status for `/booking/confirmation` | General | Requires valid `X-Confirmation-Token` header |

> **Scope Note (Approved):** `/contact` is informational only; no contact enquiry API endpoint is included.

### 2.1 Detailed Endpoint Specifications

#### `GET /api/schedules`
- **Query Parameters (Zod validated, all optional filters):**
  - `programId` (UUID, optional)
  - `locationId` (UUID, optional)
  - `sessionType` (`GROUP_CLASS` | `ONE_ON_ONE`, optional)
  - `date` (`YYYY-MM-DD`, optional — IST calendar date)
  - `trainerId` (UUID, optional)
- **Response (`200 OK`):** Returns `{ schedules, count }` where each slot includes `id`, `sessionType`, `sessionDate` (`Asia/Kolkata` `YYYY-MM-DD`), `startTime` (`HH:mm`), `endTime` (`HH:mm`), `startsAt`, `endsAt`, `timezone: "Asia/Kolkata"`, `capacity`, `bookedCount`, `spotsRemaining`, `isAvailable`, `availabilityStatus` (`AVAILABLE` | `FULL`), `program`, `location`, and `trainer`. Fully booked slots return `spotsRemaining: 0`, `isAvailable: false`, and `availabilityStatus: "FULL"`.

#### `POST /api/bookings`
- **Request Body (Zod strict schema):**
  - `scheduleId`: UUID (required)
  - `idempotencyKey`: UUID (required)
  - `customerName`: trimmed string, 2–100 chars, letters/spaces/periods/hyphens/apostrophes (required)
  - `customerEmail`: trimmed lowercase email, max 160 chars (required)
  - `customerPhone`: trimmed phone string (`+`, digits, spaces, parentheses, dots, hyphens) with 10–15 digits (required)
- **Success Response (`201 Created`, or `200 OK` if matching `idempotentReplay`):**
  ```json
  {
    "booking": {
      "bookingReference": "FC-20261209-UDU668",
      "status": "CONFIRMED",
      "emailStatus": "PENDING",
      "customerName": "Riya Sharma",
      "maskedEmail": "r***@fitcore.example",
      "sessionType": "GROUP_CLASS",
      "sessionDate": "2026-12-10",
      "startTime": "06:30",
      "endTime": "07:30",
      "timezone": "Asia/Kolkata"
    },
    "confirmationToken": "<hmac-signed-token>",
    "idempotentReplay": false
  }
  ```
- **Error Responses:**
  - `400 Bad Request` (`VALIDATION_ERROR`) — invalid, missing, or extra strict fields.
  - `404 Not Found` (`SCHEDULE_NOT_FOUND`) — `scheduleId` does not exist.
  - `409 Conflict` (`SLOT_FULL` / `SCHEDULE_PAST` / `SCHEDULE_UNAVAILABLE` / `DUPLICATE_BOOKING` / `IDEMPOTENCY_KEY_CONFLICT`) — capacity exhausted, past/cancelled slot, same email already booked this slot, or same `idempotencyKey` reused with a different request payload.
  - `429 Too Many Requests` (`RATE_LIMITED`) — excessive booking attempts from the same IP.

#### `GET /api/bookings/:reference` (Header: `X-Confirmation-Token: <confirmationToken>`)
- **Security Check:** Verifies the HMAC-SHA256 signature and expiration window of the `X-Confirmation-Token` request header against `bookingReference` using `BOOKING_TOKEN_SECRET`. Never accept or log tokens in URL query parameters or browser history. Returns `401/403` (`INVALID_TOKEN`) if missing or invalid—preventing unauthorized scraping of customer bookings.
- **Response (`200 OK`):** Returns non-sensitive booking summary (`bookingReference`, studio, program, date/time, trainer, confirmation email status) for display on `/booking/confirmation`.

---

## 3. Zod Validation Rules Summary

| Field | Validation Rule | Error Message Example |
| :--- | :--- | :--- |
| `programId` / `locationId` / `scheduleId` | Valid UUID v4 | `"Please select a valid option."` |
| `idempotencyKey` | Valid UUID v4 | `"Invalid submission key. Please refresh and try again."` |
| `sessionType` | Enum `GROUP_CLASS` \| `ONE_ON_ONE` | `"Select either Group Class or 1-on-1 Session."` |
| `sessionDate` | Regex `^\d{4}-\d{2}-\d{2}$` and valid calendar date | `"Select a valid date."` |
| `customerName` | Trimmed, 2–100 chars, letters/spaces/hyphens/apostrophes | `"Enter your full name (2–100 characters)."` |
| `customerEmail` | Valid email format, normalized `.trim().toLowerCase()`, max 160 chars | `"Enter a valid email address."` |
| `customerPhone` | Trimmed, 10–15 digits after stripping formatting (`+`, spaces, `-`, `()`) | `"Enter a valid phone number (10–15 digits)."` |

---

## 4. Three-Step Booking Workflow Diagram (`Phase 5 Implemented`)

> **Canonical Frontend Route:** `/booking` (wizard) and `/booking/confirmation` (`robots: { index: false, follow: false }`).

```mermaid
flowchart TD
    Start["User visits /booking (or CTA link with ?program / ?location / ?trainer)"] --> Step1["Step 1: Select Program, Studio Location & Supported Format"]
    Step1 -->|"Validate Step 1"| Step2["Step 2: Fetch Trainers & IST Schedules (AbortController + seq guard)"]
    Step2 -->|"Slot spotsRemaining == 0"| DisabledSlot["Show 'Fully Booked' badge; disable selection"]
    DisabledSlot --> Step2
    Step2 -->|"No slots for date"| EmptySlots["Show Empty State + alternate date/trainer reset"]
    EmptySlots --> Step2
    Step2 -->|"Valid future slot chosen"| Step3["Step 3: Guest Name, Email, Phone + Review Summary"]
    Step3 -->|"Edit Step 1 or 2"| Step1
    Step3 -->|"Click Confirm Booking"| ClientVal{"Client Validation Passes?"}
    ClientVal -->|"No"| Step3Errors["Show inline errors + focus first invalid input"]
    Step3Errors --> Step3
    ClientVal -->|"Yes"| PostBooking["POST /api/bookings (fingerprint-scoped UUID v4 idempotencyKey)"]
    PostBooking -->|"Network/5xx Error"| RetryUI["Preserve inputs & idempotencyKey; allow safe retry"]
    RetryUI --> PostBooking
    PostBooking --> ServerCheck{"Zod + DB Transaction Checks"}
    ServerCheck -->|"Slot full or duplicate email (409)"| ConflictUI["Show 409 conflict banner + 'Choose Another Time Slot'"]
    ConflictUI --> Step2
    ServerCheck -->|"Success: Row committed & ref generated (emailStatus=PENDING)"| RedirectConf["Save { bookingReference, confirmationToken } in sessionStorage; push /booking/confirmation"]
```

### Phase 5 Frontend Implementation Notes
- **Preselection & Downstream Resets:** `BookingWizard` (`frontend/src/components/booking/booking-wizard.jsx`) validates incoming `?program`, `?location`, and `?trainer` query parameters against active catalog records, restricts session formats to those supported by the chosen program, and clears stale slot/trainer selections whenever earlier choices change.
- **Stale Response & Race Prevention:** `StepScheduleSelection` guards `fetchTrainers` and `fetchSchedules` with both `AbortController` and monotonic request sequence IDs (`latestTrainerReqRef`, `latestScheduleReqRef`), and filters dates cleanly in `Asia/Kolkata` (`IST`).
- **Idempotency & Privacy:** `attemptRef` binds a UUID v4 `idempotencyKey` to `buildBookingFingerprint(scheduleId, normalizedCustomer)` so identical retries after temporary connectivity loss reuse the same key while payload edits allocate a fresh key. `/booking/confirmation` reads `{ bookingReference, confirmationToken }` from `sessionStorage` (without exposing tokens or PII in URLs or persistent `localStorage`) and renders `emailStatus: "PENDING"` honestly until Phase 6 email delivery is activated.

---

## 5. Confirmation Email Workflow & Failure Resilience (`Phase 6 Implemented`)

A core project requirement is: **handle email delivery failures without creating duplicate bookings**.

### Execution Sequence

1. **Step A — Commit First:** `POST /api/bookings` runs the Prisma `$transaction` **only** for validation, atomic `booked_count` increment, and `bookings` insert (`email_status = 'PENDING'`).
2. **Step B — Post-Commit Nodemailer Trigger (`backend/src/services/emailService.js`):**
   - Executed strictly after `$transaction` succeeds and skipped on `idempotentReplay: true` requests.
   - An in-flight `Map` lock keyed by `bookingReference` plus a pre-send `emailStatus === "SENT"` check prevent concurrent duplicate emails.
   - If `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`, and `EMAIL_FROM` are not configured, `emailService` never falsely marks a booking as `SENT`; it leaves `emailStatus = "PENDING"`.
3. **Step C — HTML/Text Template (`backend/src/services/emailTemplateService.js`) & Bounded Timeouts:**
   - Escapes all interpolated user/studio fields via `escapeHtml()`, renders responsive FitCore inline-CSS HTML plus a plain-text fallback (`text`), and omits confirmation tokens and phone numbers.
   - Applies bounded SMTP timeouts (`connectionTimeout: 10000`, `greetingTimeout: 10000`, `socketTimeout: 15000`).
4. **Step D — Outcome Persistence & Frontend Confirmation Display:**
   - **SMTP accepted (`250 OK`):** Updates `email_status = 'SENT'`, `email_sent_at = NOW()`, `email_error = NULL`. `/booking/confirmation` shows **Email: Sent** (`"Confirmation email has been sent to <maskedEmail>."`).
   - **SMTP error or timeout:** Logs a scrubbed warning, sets `email_status = 'FAILED'` with sanitized `email_error` (no passwords/raw emails), and returns `HTTP 201 Created` (`status: "CONFIRMED"`). `/booking/confirmation` shows **Booking Confirmed — Email Delivery Failed** without failing the booking.
   - **Unconfigured / still `PENDING`:** `/booking/confirmation` runs a bounded status check (max 2 refreshes spaced 3 seconds apart) without excessive polling.
   - *Tradeoff / Limitation:* To keep architecture simple without Redis/BullMQ queues, email dispatch runs inline post-commit; automated background retries for `FAILED` bookings are deferred unless a worker queue is approved in future phases.

---

## 6. Rate Limiting & Abuse Protection

- **General API Limiter:** `100` requests per `15` minutes per IP across `/api/*`.
- **Booking Creation Limiter:** `10` requests per `15` minutes per IP on `POST /api/bookings`.
- **Confirmation Lookup Limiter:** `30` requests per `15` minutes per IP on `GET /api/bookings/:reference` to deter brute-force reference/token guessing.
- **Request Body Size Limit:** `express.json({ limit: '16kb' })` to prevent oversized payload abuse.
