# FitCore Fitness — Final Functional Audit & Production Readiness

**Project:** FitCore Fitness — Fitness Studio & Online Booking System (Internship Task 2)  
**Date:** 2026-12-17  
**Status:** Production-Ready (Code & DB) — Pending Cloud Hosting, Real SMTP Credentials & HTTPS Domain  

---

## 1. Original Assignment Traceability

| Requirement | Status | Implementation Evidence |
| --- | --- | --- |
| React / Next.js frontend + component library | Complete | Next.js `16.5.1` App Router (JavaScript), Tailwind CSS v4, shadcn/ui, Lucide icons |
| Backend API integration + loading/error/empty states | Complete | Express `5.3.0` + PostgreSQL + Prisma `6.19.3`, `useAsyncData`, retryable error states, empty states |
| Responsive & accessible website | Complete | `0` overflows across `320px–1440px` in Chrome & Edge (`63` checks each), `0` `axe-core` WCAG 2.2 AA violations on `/` & `/booking` |
| Multi-step booking form with validation | Complete | 3-step `BookingWizard` (Service -> IST Schedule/Trainer -> Guest Details & Review), client + Zod server validation |
| Dark mode & design-token theme | Complete | `tokens.css` Light/Dark CSS variables, compact icon `ThemeSwitcher` with pre-hydration init + reload persistence |
| SEO meta tags & sitemap | Complete | Per-route App Router `metadata`, canonical URLs, OpenGraph/Twitter cards, `sitemap.js` (`8` public URLs), `robots.js`, `noindex` confirmation |
| Confirmation email trigger | Complete (Code) | Post-commit Nodemailer dispatch (`emailService.js`, `emailTemplateService.js`), `PENDING`/`SENT`/`FAILED` status; awaiting live SMTP credentials |

---

## 2. Independent Audit Findings & Fixes Applied

| Severity | Finding | Root Cause & Location | Resolution |
| --- | --- | --- | --- |
| **High** | Rolling 14-day schedules would expire in production after 14 days | Slots only created manually via `npx prisma db seed` | Extracted `scheduleMaintenanceService.js`, added `npm run schedules:refresh` (`scripts/refresh-schedules.js`), and added throttled advisory-locked self-healing check in `catalogService.listSchedules()` |
| **High** | Production frontend silently fell back to `http://localhost:5002/api` | Hardcoded fallback in `frontend/src/lib/api.js` | Replaced with `resolveApiBaseUrl()` failing closed with `CONFIGURATION_ERROR` if unset in production, while translating localhost to LAN host during local non-prod mobile testing |
| **High** | Normal browsing & date-tab clicks hit `HTTP 429` (`100` req / 15m) | `generalApiLimiter` in `backend/src/config/env.js` defaulted to `100` across all `GET` catalog routes | Raised `RATE_LIMIT_MAX` default from `100` -> `300` while preserving strict `bookingCreateLimiter` (`10`) & `bookingLookupLimiter` (`30`) |
| **High** | Stalled SMTP could exceed frontend's `25s` `POST /api/bookings` timeout; port `465` required manual `SMTP_SECURE=true` | Nodemailer connect/greeting/socket timeouts (`10s+10s+15s = 35s`) exceeded `25s` client timeout | Tightened SMTP timeouts (`5s/5s/8s` + `10s` deadline race) in `emailService.js` and auto-inferred `secure: true` on port `465` |
| **High** | Single-URL `FRONTEND_ORIGIN` blocked multi-domain / LAN mobile CORS | Strict single-origin URL parser in `backend/src/config/env.js` & `app.js` | Added comma-separated validated `FRONTEND_ORIGINS` CORS allowlist (wildcards rejected with `403`) |
| **Medium** | Step 2 empty state `"Check Tomorrow's Slots"` jumped to Day After Tomorrow; first chip tomorrow labeled `"Today"` | `dateOptions[1]` off-by-one target and index-based chip label in `step-schedule-selection.jsx` | Fixed jump target to `dateOptions[0]` (`Tomorrow`) and computed date-chip `Today`/`Tomorrow` labels against actual `Asia/Kolkata` calendar date |
| **Medium** | `320px` hero highlights squeezed 3 columns (~64px per cell) | `grid-cols-3` unconditionally on homepage hero stats (`page.js`) | Switched to `grid-cols-1 min-[360px]:grid-cols-3` cleanly tested down to `320px` |

---

## 3. Booking Schedule Lifecycle

1. **Creation & Storage:** `SessionSchedule` rows link `Program`, `Location`, and `Trainer` records via foreign keys, enforcing PostgreSQL `CHECK` constraints (`capacity > 0`, `0 <= bookedCount <= capacity`, `endsAt > startsAt`, `ONE_ON_ONE` capacity `= 1`) and a DB trigger preventing overlapping trainer schedules.
2. **Who Generates Slots:** Initial data and full-slot test scenarios are created by `backend/prisma/seed.js` (`12` daily templates across `3` studios & `6` trainers). Ongoing rolling maintenance uses `scheduleMaintenanceService.js`:
   - **Automatic Self-Healing:** `listSchedules()` runs `ensureScheduleHorizonIfNeeded()` (throttled every 6 hours and protected by `pg_try_advisory_lock`) whenever future availability falls below a 10-day horizon (`AUTO_MAINTAIN_SCHEDULES=true` in dev/prod, `false` in tests).
   - **Manual / Cron CLI:** Deployers can also run `npm.cmd run schedules:refresh` (`backend/scripts/refresh-schedules.js`).
3. **Expiry & Capacity Safety:** `listSchedules()` filters strictly for `status = 'AVAILABLE'` and `startsAt > NOW()`. Existing bookings and `bookedCount` values are never overwritten by maintenance runs; atomic SQL `UPDATE ... WHERE booked_count < capacity` prevents overbooking under concurrent requests.
4. **Timezone Handling:** Slot templates use `Asia/Kolkata` (`+05:30`) timestamps via `createISTDateTime()` (`utils/datetime.js`), stored as UTC `Timestamptz` and formatted back to `Asia/Kolkata` IST in API responses and UI.

---

## 4. Confirmation Email & Deployment Setup

- **Why Live Inbox Delivery Is Currently Pending:** `backend/.env` intentionally leaves `SMTP_HOST`, `SMTP_USER`, and `SMTP_PASS` blank so no credentials are committed or exposed. Consequently, `createBooking` leaves `emailStatus = "PENDING"` with safe booking preservation.
- **Verification Completed:**
  - `email.test.js` verifies HTML escaping, post-commit SMTP dispatch transitions (`PENDING -> SENT` and `FAILED`), duplicate replay/concurrency guards, and credential scrubbing.
  - Controlled local TCP SMTP verification against `fitcore_test` confirmed unmodified Nodemailer SMTP delivery returned `emailStatus: "SENT"` (`FC-20261217-G6BC8Z`).
  - Attempting external `smtp.ethereal.email` DNS resolution during audit timed out cleanly (`EDNS: DNS lookup for smtp.ethereal.email timed out` -> `emailStatus: "FAILED"`, `CONFIRMED` booking preserved). Real inbox delivery remains unverified until an authorized SMTP account is configured in Phase 8.
- **Production SMTP Provider Guidance:** Configure Gmail (App Password with `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, `SMTP_SECURE=true`), Brevo (`smtp-relay.brevo.com`, port `587`), or Resend SMTP in backend host environment variables. Verify the chosen cloud host allows outbound TCP on port `587`/`465` (some free PaaS tiers restrict outbound SMTP ports).

---

## 5. Physical Mobile & Browser Compatibility Guide

- **Verified Emulated Coverage (`Chrome 158` & `Microsoft Edge` Chromium):** All `9` routes passed `63` checks per browser (`320px`, `375px`, `390px`, `430px`, `768px`, `1024px`, `1440px`) with `0` horizontal overflows; `axe-core` scored `0` violations on `/` (`24` passes) and `/booking` (`26` passes). Firefox and Safari/WebKit were not installed on this Windows machine and were not tested; physical touch-screen devices were not tested.
- **Testing on a Physical Mobile Device via Local Wi-Fi (LAN):**
  1. Start backend (`cd backend && npm.cmd start`) on port `5002` with your phone's frontend URL added to `FRONTEND_ORIGIN` (e.g., `http://localhost:3002,http://192.168.1.50:3002`).
  2. Start frontend (`cd frontend && npx.cmd next dev -H 0.0.0.0 -p 3002`).
  3. Open `http://<YOUR_PC_LAN_IP>:3002` on your phone browser; `resolveApiBaseUrl()` automatically targets `<YOUR_PC_LAN_IP>:5002/api` during dev testing. Or deploy to HTTPS in Phase 8 and test the live preview URL directly.

---

## 6. Verification Summary & Hardware Backup Warning

- **Backend Jest (`npm.cmd test` on `fitcore_test`):** `5/5` suites passed, `30/30` tests passed (`0` failures, `6.9s`).
- **Frontend ESLint & Production Build:** `0` ESLint errors; `next build` compiled cleanly (`14/14` static pages).
- **Schedule Refresh CLI:** `npm.cmd run schedules:refresh` cleanly appended `12` missing Day `+14` slots (`totalSchedules: 264`, existing bookings preserved).
- **E2E Verification:** Full booking (`FC-20261217-D5N3DG`, `Riya Kapoor`), full-slot disabled check (`2026-12-18`), tomorrow-slot empty jump fix, invalid email alert, confirmation reload persistence, and fresh-tab missing-token handling all passed with `0` console/network errors. Step 2 date chips confirmed `["Tomorrow · Fri, 18 Dec","Sat, 19 Dec",...]`.
- **Laptop Shutdown / Off-Device Backup Precaution:** Because `backend/.env`, `backend/.env.test`, and `frontend/.env.local` are excluded from Git for security, keep an encrypted offline/cloud backup of your repository bundle (`git bundle`) or push to your private GitHub repository when approved in Phase 8, and back up local `.env` secrets safely off-device.
