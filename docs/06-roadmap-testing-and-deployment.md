# 06 — Roadmap, Testing Strategy, Deployment & Checklists

**Project:** FitCore Fitness — Fitness Studio & Online Booking System  
**Phase:** Phase 0 (Planning)  

---

## 1. Testing Strategy

### 1.1 Backend Unit & Integration Testing (Jest + Supertest)

Runs exclusively against the isolated **`fitcore_test`** PostgreSQL database (loaded via `.env.test`).

- **Validation Unit Tests:**
  - Verify Zod schemas reject malformed UUIDs, invalid emails, short/invalid phone numbers, invalid dates, and empty names.
- **API Integration Tests (Supertest):**
  - `GET /api/health` returns `200 OK` and DB status.
  - `GET /api/programs`, `/api/locations`, `/api/trainers` return seeded active items and handle filters cleanly.
  - `GET /api/schedules` returns slots with accurate `spotsRemaining` and flags full slots (`spotsRemaining: 0`, `availabilityStatus: "FULL"`).
  - `POST /api/bookings`:
    - Valid payload returns `201 Created`, unique `bookingReference`, and increments `booked_count` by 1.
    - Re-submitting with the same `idempotencyKey` returns the original booking (`200 OK`) without incrementing `booked_count` or inserting a duplicate row.
    - Submitting the same `customerEmail` for the same `scheduleId` with a new `idempotencyKey` returns `409 Conflict` (`DUPLICATE_BOOKING`).
    - Attempting to book a full slot (`booked_count === capacity`) returns `409 Conflict` (`SLOT_FULL`).
    - Concurrent `Promise.all` booking requests on a slot with `capacity = 1` allow **only 1 success** and return `409` for the rest.
    - Mocked Nodemailer failure logs safely, sets `emailStatus = "FAILED"`, returns `201 Created` with the committed booking, and creates **zero duplicate bookings**.
  - `GET /api/bookings/:reference`:
    - Missing or tampered `X-Confirmation-Token` header returns `401/403` (protects customer PII).
    - Valid `X-Confirmation-Token` header returns the matching booking confirmation summary.
  - Rate-limiting test confirms `429 Too Many Requests` after exceeding threshold.

### 1.2 Browser-Based Functional & UI Testing (Phase 7)

Verified in a real browser across desktop (`1280x800`) and mobile (`375x812`) viewports:

- All 9 routes render cleanly with zero console errors or horizontal overflow.
- Light/Dark theme toggle updates UI immediately and persists after full page reload.
- Complete 3-step booking happy path:
  - Step 1 selection -> Step 2 date/slot selection (verifying full slots are disabled and empty dates show empty state) -> Step 3 form validation & review -> Confirmation page displays booking reference and email status.
- Keyboard-only navigation test through header, theme toggle, and 3-step booking form.
- SEO verification: inspect `<title>`, `<meta name="description">`, Open Graph tags, `canonical`, `/sitemap.xml`, `/robots.txt`, and `noindex` on `/booking/confirmation`.

---

## 2. Deployment Strategy (Deferred to Phase 8)

Per project instructions, hosting providers will **not** be finalized until Phase 8. During Phase 8, options will be evaluated against the following criteria:

| Component | Evaluation Criteria | Candidate Types (To Evaluate in Phase 8) |
| :--- | :--- | :--- |
| **Frontend (Next.js)** | Zero-config App Router support, free/student tier, HTTPS preview URL, environment variable management | Vercel, Netlify, or Render Web Service |
| **Backend (Express.js)** | Node 20/24 LTS support, persistent HTTP server (no cold-start timeout issues for SMTP/DB), clean env vars | Render, Railway, or Fly.io |
| **PostgreSQL Database** | Managed PostgreSQL 16/17, SSL connection string (`DATABASE_URL`), automated migrations support | Neon, Supabase, or Render PostgreSQL |
| **SMTP / Email** | Reliable TLS SMTP compatible with Node.js hosting ports (`587`/`465`), sandbox/test mode vs live delivery | Brevo, Resend SMTP, Mailtrap (testing), or Gmail App Password (dev only) |

### Production Readiness Checklist for Phase 8

- Set `FRONTEND_ORIGIN` on backend to exact deployed frontend URL.
- Set `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_SITE_URL` on frontend to exact deployed URLs.
- Run `npx prisma migrate deploy` and idempotent seed script on production PostgreSQL.
- Verify live confirmation email delivery and confirm `/sitemap.xml` and `/robots.txt` use the production domain.

---

## 3. Phase-Wise Implementation Checklist

- **Phase 0 — Requirement Analysis & Project Planning** *(Approved)*
  - [x] Inspect workspace and local toolchain (`Node`, `npm.cmd`, `Git`, `psql`).
  - [x] Create `docs/` planning suite (`README.md` + `01`–`06`).
  - [x] User approval on Phase 0 decisions recorded.
- **Phase 1 — Workspace & Environment Setup** *(Complete & Verified)*
  - [x] Initialize Git repository (`main` branch) and root `.gitignore` + root `README.md`.
  - [x] Scaffold `frontend/` (Next.js `16.5.1` App Router, JS, Tailwind CSS `4.3.3`, ESLint, `shadcn/ui`, `lucide-react`) on port `3002`.
  - [x] Scaffold `backend/` (Express `5.3.0`, Prisma `6.19.3`, Zod `4.6.7`, Helmet, CORS, rate-limit, Jest, Supertest) on port `5002` with `/api/health` & `/api/health/db` (Nodemailer deferred to Phase 6).
  - [x] Create `.env.example` / `.env.test.example` templates and verify `npm audit` (frontend: `0` vulnerabilities; backend: `0` vulnerabilities in Express/Zod/CORS/Helmet/rate-limit, `22` transitive dev/CLI vulnerabilities [`18 moderate`, `4 high`] in `prisma` & `jest` requiring breaking `--force` upgrades left untouched).
  - [x] Provision PostgreSQL `fitcore_app` least-privilege role (`NOSUPERUSER NOCREATEDB NOCREATEROLE`) and isolated `fitcore_dev`, `fitcore_test`, and `fitcore_shadow` databases; verify `prisma validate` & `prisma generate`, `GET /api/health` (`200`), `GET /api/health/db` (`200`), Jest (`3/3` passing on `fitcore_test`), live browser UI connectivity at `http://localhost:3002`, and frontend lint/build.
- **Phase 2 — Database & Backend Development** *(Complete & Verified)*
  - [x] Author `prisma/schema.prisma` (5 models + enums + indexes), apply migration `20261209104800_init_business_schema` with `CHECK` constraints and overlap/consistency trigger to `fitcore_dev` and `fitcore_test`, and create idempotent `prisma/seed.js`.
  - [x] Build Express middleware, Zod validators, services, and REST routes (`/api/health`, `/api/health/db`, `/api/programs`, `/api/locations`, `/api/trainers`, `/api/schedules`, `/api/bookings`, `/api/bookings/:reference`).
  - [x] Implement transaction-safe atomic capacity locking, strict idempotency replay/conflict checks, `emailStatus: "PENDING"` stub (Nodemailer deferred to Phase 6), and HMAC `X-Confirmation-Token` header verification.
  - [x] Verify all 3 Jest + Supertest suites (`19/19` tests passing on `fitcore_test`, `88.48%` statement coverage) and manual API checks against `fitcore_dev`.
- **Phase 3 — Design System & Light/Dark Theme** *(Complete & Verified)*
  - [x] Define centralized CSS-variable tokens (`frontend/src/styles/tokens.css`, light & dark) and map Tailwind v4 + 15 `shadcn/ui` components (`Button`, `Card`, `Input`, `Label`, `Select`, `Textarea`, `Checkbox`, `RadioGroup`, `Badge`, `Alert`, `Skeleton`, `Separator`, `Dialog`, `Sheet`, `DropdownMenu`).
  - [x] Implement custom `ThemeProvider` (`useSyncExternalStore`, no `next-themes` dependency needed), pre-paint `<head>` FOUC-prevention script, `ThemeSwitcher` (Light/Dark/System), shared UI state components, `SiteHeader` (desktop + mobile `Sheet`), `SiteFooter`, and temporary Phase 3 preview on `/`.
  - [x] Verify browser Light/Dark/reload persistence, zero console/hydration errors, zero overflow at `375px`/`768px`/`1024px`/`1440px`, backend connectivity (`19/19` Jest tests passing), frontend lint/build, and capture evidence screenshots under `docs/evidence/phase-3/` (Note: `emulateMedia()` was unsupported in the headless browser sandbox, so OS-dark `system` switching was verified structurally via `matchMedia` listener while `system` -> OS light resolved cleanly).
- **Phase 4 — Public Website Development** *(Complete & Verified)*
  - [x] Build Home (`/`), About Us (`/about`), Fitness Programs (`/programs`), Locations (`/locations`), Trainers (`/trainers`), Membership Plans (`/memberships` with enquiry-based pricing), Contact Us (`/contact` informational), and temporary `/booking` placeholder preserving query selections.
  - [x] Integrate `GET /api/programs`, `GET /api/locations`, and `GET /api/trainers` via `src/lib/api.js` and `useAsyncData` with Loading, Empty, Error, and Retry recovery states (and zero build-time dependency on a running local backend).
  - [x] Verify navigation across all routes, category & location filters, backend-unavailable error/retry recovery, Light/Dark theme persistence across pages, responsive widths (`375px`/`768px`/`1024px`/`1440px`), `0` console/hydration errors, `19/19` backend regression tests, `eslint`/`next build`, and `docs/evidence/phase-4/` screenshots.
  - *Known Limitations:* Interactive 3-step booking flow (`/book`) and full SEO (`sitemap.xml`, `robots.txt`, Open Graph/canonical audit) are deferred to Phases 5 and 6; `backend` retains `22` unresolved transitive dev/CLI `npm audit` findings (`18 moderate`, `4 high`) in `prisma` & `jest`.
- **Phase 5 — Three-Step Booking Flow & API Integration** *(Complete & Verified)*
  - [x] Replaced `/booking` placeholder with interactive `BookingWizard` (Step 1: Program/Studio/Supported Format; Step 2: 14-day `Asia/Kolkata` dates, Trainer selection for One-on-One / pre-assigned coach for Group Class, disabled Fully Booked slots, empty-date handling, downstream reset, `AbortController` + request sequence guards; Step 3: Guest Name/Email/Phone + Review Summary + `POST /api/bookings` with fingerprint-scoped UUID v4 `idempotencyKey` and 400/409/429/network error recovery).
  - [x] Implemented `/booking/confirmation` (`robots: { index: false, follow: false }`) using sessionStorage + `X-Confirmation-Token` header lookup, supporting same-session reload, missing/invalid token states, masked email display, and honest `emailStatus: "PENDING"` notice.
  - [x] Fixed rolling `seedDatabase` duplicate `FC-SEED-GRP001` collision across shifting days and added backend Jest idempotency regression test (`20/20` tests passing across `3/3` suites on `fitcore_test`).
  - [x] Executed live browser end-to-end tests (`FC-20261214-UPAN32` & `FC-20261214-XPSGLL`), verified PostgreSQL row creation and `bookedCount` increment (`2` of `14`), backend-unavailable error/retry recovery, duplicate `409` handling, `401` token rejection, Light/Dark & `375px` mobile layout (`0` console/hydration errors), clean `eslint`/`next build` (`12/12` static routes with zero backend running), frontend audit (`0` vulnerabilities), and captured `docs/evidence/phase-5/` screenshots.
  - *Known Limitations:* Confirmation email delivery remains queued (`PENDING`) until Phase 6; full SEO (`sitemap.xml`, `robots.txt`), image enhancements (Phase 7), and live deployment (Phase 8) remain scoped to upcoming phases; `backend` retains `22` transitive dev/CLI `npm audit` findings (`18 moderate`, `4 high`) in `prisma` & `jest`. (In browser verification, `sessionStorage.setItem` tampering was tested directly at the backend API level `401` due to `webview_browser` worker sandboxing, while fresh-tab empty `sessionStorage` was verified in-browser.)
- **Phase 6 — Confirmation Email & SEO** *(Complete & Verified)*
  - [x] Installed `nodemailer@^10.6.7` in `backend/`, validated `SMTP_HOST`/`SMTP_PORT`/`SMTP_SECURE`/`SMTP_USER`/`SMTP_PASS`/`EMAIL_FROM` in `backend/src/config/env.js`, and documented `.env.example` / `.env.test.example`.
  - [x] Created `emailTemplateService.js` (HTML-escaped responsive FitCore confirmation template + plain-text fallback, IST times, arrival instructions, zero tokens/credentials) and `emailService.js` (post-commit SMTP send with bounded `10s/10s/15s` timeouts, in-flight & `SENT` deduplication, sanitized error logging, honest `PENDING` when SMTP unconfigured).
  - [x] Updated `bookingConfirmationView` (`/booking/confirmation`) to display `PENDING`, `SENT`, and `FAILED` status accurately with bounded async refresh (max 2 retries at `3s`).
  - [x] Implemented `frontend/src/lib/seo.js`, `layout.js` OpenGraph/Twitter defaults + `metadataBase`, per-route `buildPageMetadata` across all 8 public routes (`/` omits `localhost` in unconfigured production), `sitemap.js` (`8` public URLs, excluding `/booking/confirmation` and `/api/`), `robots.js`, and `noindex, nofollow, nocache` on `/booking/confirmation`.
  - [x] Executed backend Jest + Supertest suite (`25/25` passing across `4/4` suites including `email.test.js`), frontend `eslint` (`0` errors) and `next build` (`14/14` static routes), live Ethereal catch-all SMTP delivery (`FC-20261215-2DKMCD` -> `SENT`) & real timeout resilience (`FC-20261215-2VT3LY` -> `FAILED`, `CONFIRMED` preserved), live `/sitemap.xml` / `/robots.txt` / SEO HTML tag audit, Light/Dark & accessibility checks, and captured `docs/evidence/phase-6/` screenshots.
  - *Known Limitations:* No real inbox SMTP credentials are stored in local `.env` (Ethereal `smtp.ethereal.email:587` was used strictly for catch-all SMTP verification, while production inbox SMTP + `NEXT_PUBLIC_SITE_URL` HTTPS domain must be configured in Phase 8); automated retries for `FAILED` emails are not background-queued to avoid extra infrastructure; `backend` retains `22` transitive dev/CLI `npm audit` findings (`18 moderate`, `4 high`) in `prisma` & `jest`.
- **Phase 7 — Testing, Security, Accessibility & UI Improvements *(Complete & Verified)***
  - [x] Run full Jest + Supertest suite (including concurrency, SMTP failure, email error redaction, rate-limit, and idempotency conflict tests) on `fitcore_test` (`4/4` suites, `26/26` tests passing, `87.96%` statement coverage).
  - [x] Replace reused program/location photos (`5`), generate `aarav-mehta.jpg` portrait (`1`), and compress unique studio assets (`3`); remaining `5` trainer portraits preserved honestly due to `HTTP 429` image quota limit.
  - [x] Execute responsive (`375px`–`1440px`), standalone `axe-core` WCAG 2.2 AA (`18` scans, `0` violations), Lighthouse before-and-after (Desktop `100` across all categories; Booking A11y `93 -> 100`), Group + 1-on-1 E2E booking, and SEO regression verification; see [07-phase-7-testing-and-quality-report.md](./07-phase-7-testing-and-quality-report.md).
  - [x] Complete Final UI/UX Refinement pass: simplified top nav (`Home | Programs | Memberships | About Us | Theme Icon | Book Now`), `devIndicators: false` verified in dev & prod, uniform monogram avatar treatment across all 6 trainers (`HTTP 429` quota fallback), concise Memberships/Programs/Homepage copy, `26/26` Jest + `0`-error ESLint/`next build` (`14/14`), `18` `axe-core` scans (`0` violations), mobile Lighthouse homepage check (`Perf 79, A11y 100, BP 100, SEO 100, LCP 1.8 s, CLS 0`), E2E test booking (`FC-20261216-2PN88W`), and `docs/evidence/phase-7-refinement/` screenshots.
  - [x] Complete Final Functional Audit & Production Readiness pass ([08-final-audit-and-production-readiness.md](./08-final-audit-and-production-readiness.md)): added `scheduleMaintenanceService.js` + `npm run schedules:refresh` + advisory-locked rolling 14-day self-healing, fail-closed `resolveApiBaseUrl()`, multi-origin `FRONTEND_ORIGINS`, raised `RATE_LIMIT_MAX=300`, tightened SMTP `10s` deadline + port `465` TLS auto-inference, fixed Step 2 tomorrow jump & `Today`/`Tomorrow` date-chip labels, `320px` hero responsiveness, `5/5` suites (`30/30` tests passing), `63` Chrome + `63` Edge viewport checks (`320px–1440px`, `0` overflows), and E2E booking (`FC-20261217-D5N3DG`).
  - *Known Limitations:* `5` trainer portraits & active yoga photo remain pending image-generation quota reset (`HTTP 429`); Mobile Lighthouse Performance sits at `79–89` due to 4x CPU throttling + client-side catalog hydration; real inbox SMTP + production `NEXT_PUBLIC_SITE_URL` remain pending Phase 8; manual screen-reader walkthrough (NVDA/VoiceOver) was not performed; `backend` retains `22` transitive CLI/dev `npm audit` findings (`4 high` in `@prisma/config`, `18 moderate` in `jest/glob/minimatch`, `0` in runtime Express dependencies or `frontend`).
- **Phase 8 — Live Deployment**
  - [ ] Evaluate and select Frontend, Backend, PostgreSQL, and SMTP providers.
  - [ ] Deploy, migrate/seed production DB, and verify live end-to-end booking + email + SEO routes.
- **Phase 9 — Documentation, GitHub & Final Submission**
  - [ ] Finalize root `README.md` with setup, architecture, API summary, and live preview URL.
  - [ ] Push clean repository to GitHub, record short walkthrough video, and complete final submission checklist.

---

## 4. Risks & Mitigation Plan

| Risk | Impact | Mitigation |
| :--- | :--- | :--- |
| **PowerShell blocks `npm.ps1` locally** | Command errors during Phase 1 setup | Use `npm.cmd` (verified working: `11.19.1`) or Command Prompt for package scripts. |
| **Concurrent requests overbook a slot** | Double-booked 1-on-1 or overfilled class | Use atomic SQL/Prisma conditional update inside `$transaction` + DB `CHECK (booked_count <= capacity)`. |
| **Double-click or network retry duplicates booking** | Two bookings created for one user action | Client sends UUID `idempotencyKey` per checkout; DB enforces unique `idempotency_key` & `(schedule_id, customer_email)`. |
| **SMTP outage causes booking HTTP 500** | User retries and sees error even if DB saved | Commit DB transaction first, catch SMTP errors gracefully, record `email_status = FAILED`, return `201` with warning notice. |
| **Public `/api/bookings/:reference` leaks PII** | Anyone guessing reference numbers reads emails/phones | Require HMAC-signed `X-Confirmation-Token` header returned only at creation + strict rate limiting + `noindex` on confirmation page. |
| **Free-tier SMTP blocks on cloud hosts** | Confirmation emails fail in Phase 8 | Evaluate cloud-friendly SMTP APIs/relays during Phase 8 before finalizing deployment. |

---

## 5. Phase 1 Implementation Plan (Next Step Upon Approval)

Once Phase 0 is approved, Phase 1 will execute in this order:
1. Initialize Git inside `Fitness Task-2` and create `.gitignore` (excluding `node_modules`, `.env`, `.env.local`, `.env.test`, `.next`).
2. Create `backend/` Node.js project (`npm.cmd init -y`), install Express, Prisma, `@prisma/client`, Zod, Nodemailer, `helmet`, `cors`, `express-rate-limit`, `dotenv`, `jest`, `supertest`.
3. Create `frontend/` Next.js App Router (JavaScript + Tailwind CSS) project, initialize `shadcn/ui` and `lucide-react`.
4. Provision local PostgreSQL databases `fitcore_dev` and `fitcore_test` and verify connectivity.
5. Create `.env.example` and `.env.test.example` templates and a baseline root `README.md`.

---

## 6. Final Submission Checklist (Phase 9 Target)

- [ ] Deployed live frontend preview URL accessible publicly.
- [ ] Deployed backend API + PostgreSQL + working confirmation email trigger verified on live URL.
- [ ] Public GitHub repository link with clean commit history and no committed secrets.
- [ ] All 9 pages responsive across mobile, tablet, and desktop in both Light and Dark modes.
- [ ] 3-step booking flow validated end-to-end (including full-slot, duplicate prevention, and confirmation email).
- [ ] SEO deliverables verified (`/sitemap.xml`, `/robots.txt`, Open Graph, canonical URLs, `noindex` on confirmation).
- [ ] Automated Jest + Supertest suite passing on `fitcore_test`.
- [ ] Short walkthrough video recorded demonstrating public pages, dark mode, 3-step booking flow, confirmation page, and email receipt.
