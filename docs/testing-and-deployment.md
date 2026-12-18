# FitCore Fitness — Testing Results, Deployment Guide & Limitations

---

## 1. Automated & Verification Test Summary

| Check | Scope & Environment | Verified Result |
| :--- | :--- | :--- |
| **Backend Automated Suite (`npm.cmd test`)** | Isolated `fitcore_test` DB (`health`, `catalog`, `bookings`, `email`, `scheduleMaintenance`) | **`5/5` suites passed, `33/33` tests passed** (`0` failed, `0` skipped — includes `3` Brevo HTTPS email adapter & key-redaction tests) |
| **Backend Coverage (Phase 7 Baseline + Expanded Tests)** | Jest `--coverage` on Phase 7 (`26/26` -> expanded to `30/30` in Final Audit) | Core routes/validators/catalog `100%`; services `>=87.96%` statement coverage observed at Phase 7 gate |
| **Frontend Lint & Build (`npm.cmd run lint`, `npm.cmd run build`)** | Standalone build with zero running local backend | **`0` ESLint errors/warnings**; **`14/14` routes compiled cleanly** |
| **Schedule Maintenance (`npm.cmd run schedules:refresh`)** | `fitcore_dev` PostgreSQL | Safely appended missing Day `+14` slots (`schedulesCreated: 12`, `totalSchedules: 264`, bookings preserved) |
| **Cross-Viewport & Browser Checks** | Chrome `158` & Microsoft Edge Chromium across all `9` routes × `7` widths (`320px`, `375px`, `390px`, `430px`, `768px`, `1024px`, `1440px`) | **`63/63` Chrome + `63/63` Edge checks = `0` horizontal overflows** |
| **Accessibility (`axe-core` WCAG 2.0/2.1/2.2 AA)** | Chrome CDP across Light & Dark themes (all `9` routes pre-refinement; `/` & `/booking` post-audit fixes) | **`0` accessibility violations** (`24` passes on `/`, `26` passes on `/booking`) |
| **Laboratory Lighthouse Benchmarks (Phase 7 Production Server)** | `next start -p 3002` (CPU/network throttled lab runs, *not real-user CWV*) | Desktop (`/` & `/programs` & `/booking`): `100` Perf / `100` A11y / `100` BP / `100` SEO; Mobile `/` refinement spot-check: `Perf 79, A11y 100, BP 100, SEO 100, LCP 1.8 s, CLS 0` |
| **End-to-End Booking, Nav, & Confirmation Flow** | Browser E2E on `http://localhost:3002` -> `5002` | Group & 1-on-1 flows, Step 2 `Fully Booked` disabled state, `Check Tomorrow's Slots` jump, Step 3 validation, `CONFIRMED` booking creation, reload persistence, and fresh-tab missing-token handling verified (`0` console/network errors) |
| **Confirmation Email Delivery Verification** | Automated mock tests + local loopback TCP SMTP + external Ethereal attempt | Jest SMTP mocks (`SENT` & scrubbed `FAILED`), local TCP SMTP (`SENT` via `FC-20261217-G6BC8Z`), external `smtp.ethereal.email` DNS timeout fell back cleanly (`FAILED`, booking preserved `CONFIRMED`) |
| **Dependency Audit (`npm.cmd audit`)** | Frontend & Backend without `--force` | **Frontend: `0` vulnerabilities.** **Backend: `22` (`18` moderate in `jest`, `4` high in `@prisma/config` CLI/dev metadata; `0` in Express runtime packages)** |

---

## 2. Production Deployment Instructions (Phase 8 Checklist)

### Step 1 — PostgreSQL Database Provisioning (Neon Cloud PostgreSQL — Provisioned)
1. Provisioned on **Neon Free Tier** (Project: `fitcore-fitness` / `square-meadow-42559802`, Organization: `org-solitary-boat-33943357`, Region: **AWS Asia Pacific (Singapore — `aws-ap-southeast-1`)**, **PostgreSQL 18.7**, Branch: `production`, Database: `fitcore_prod`). Local cloud credentials are kept strictly in gitignored `backend/.env.neon`.
2. Connection separation:
   - **Application runtime (`DATABASE_URL`):** Neon **pooled** `-pooler` connection (`sslmode=require`); schedule maintenance uses transaction-scoped `pg_try_advisory_xact_lock` cleanly over PgBouncer.
   - **Migrations (`DIRECT_URL`):** Neon **direct** non-pooled connection used for `npx prisma migrate deploy` (`20261209104800_init_business_schema` applied).
3. Idempotent seeding (`prisma/seed.js`) populated `3` locations, `4` programs, `6` trainers, `168` rolling 14-day IST schedules, and `3` built-in `FULL`-slot fixture rows (no local customer records transferred). *(Optional daily cron: `npm run schedules:refresh`; auto-maintenance also runs cleanly when `AUTO_MAINTAIN_SCHEDULES=true`.)*

### Step 2 — Backend Deployment (Render Free Web Service, Singapore — Deployed & Verified)
- **Live Backend URL:** `https://fitcore-fitness-vnre.onrender.com` (deployed commit `e99df7b`, Plan: **Free**, Region: **Singapore**, Root Directory: `backend`, Build: `npm ci && npx prisma generate`, Start: `npm start`, Health Check: `/api/health`).
- **Live Verification (`2026-12-18`):**
  - `GET /api/health` (`200 OK`, `420` ms warm), `GET /api/health/db` (`200 OK`, `849` ms warm, Neon `fitcore_prod` connected).
  - Catalog & rolling IST schedule availability verified (`GET /api/programs`: `4` programs in `265` ms; `GET /api/locations`: `3` studios in `137` ms; `GET /api/trainers`: `6` trainers in `303` ms; `GET /api/schedules`: `156` future IST slots across `13` dates `2026-12-19`..`2026-12-31`, `154` available / `2` full fixture rows in `405` ms).
  - Security headers (`Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Content-Security-Policy`, `Referrer-Policy: no-referrer`, `x-powered-by` removed), `express-rate-limit` (`300` per `900s`), exact CORS enforcement (`http://localhost:3002` allowed `200`/`204`, `https://evil.example.com` blocked `403 CORS_FORBIDDEN`), and safe error responses (`404 NOT_FOUND`, `400 VALIDATION_ERROR` / `INVALID_JSON`, `401 MISSING_CONFIRMATION_TOKEN` / `INVALID_CONFIRMATION_TOKEN`) verified without creating booking rows.

Required environment variables in the Render dashboard (never commit secrets; local template tracked in gitignored `backend/.env.render`):
- `NODE_ENV=production`
- Host-injected `PORT` (do not hardcode if host assigns `$PORT`)
- `DATABASE_URL=<production-pooled-neon-postgresql-uri>`
- `FRONTEND_ORIGIN=<exact-https-frontend-origin>` *(currently `http://localhost:3002`; update to the Vercel `https://` production URL in Phase 8.4)*
- `BOOKING_TOKEN_SECRET=<random-64-char-hex-secret>` (at least 32 characters)
- `BOOKING_TOKEN_TTL_SECONDS=86400`
- `RATE_LIMIT_MAX=300`, `BOOKING_RATE_LIMIT_MAX=10`, `BOOKING_LOOKUP_RATE_LIMIT_MAX=30`
- `AUTO_MAINTAIN_SCHEDULES=true`
- **Confirmation Email Configuration (HTTPS API or SMTP):**
  - `EMAIL_PROVIDER=auto` (`auto` prefers Brevo HTTPS API when `BREVO_API_KEY` is configured, else SMTP)
  - `BREVO_API_KEY` *(optional v3 API key from Brevo over HTTPS port `443`, avoids Render outbound SMTP port restrictions)*
  - `EMAIL_FROM="FitCore Fitness <your-verified-sender@domain>"`
  - Fallback SMTP options if not using Brevo HTTPS API: `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`.

### Step 3 — Frontend Deployment (Vercel / Netlify)
Set environment variables before running the production build:
- `NEXT_PUBLIC_API_URL=https://<your-backend-domain>/api` *(required in production — unconfigured builds fail closed cleanly instead of calling `localhost`)*
- `NEXT_PUBLIC_SITE_URL=https://<your-frontend-domain>` *(required for canonical URLs, OpenGraph URLs, `/sitemap.xml`, and `/robots.txt`)*

### Step 4 — Physical Mobile & Post-Deploy Smoke Checks
- On a local network prior to deployment: run `npx.cmd next dev -H 0.0.0.0 -p 3002`, add `http://<LAN_IP>:3002` to `FRONTEND_ORIGIN` in `backend/.env`, and open `http://<LAN_IP>:3002` on your phone.
- After cloud deploy: test `/`, `/programs`, `/booking`, complete 1 live booking to a test inbox, confirm receipt of HTML email, verify `/sitemap.xml`, `/robots.txt`, and `noindex` on `/booking/confirmation`.

---

## 3. Known Limitations

1. **Real Inbox Email Delivery Pending Sender & API Key Setup:** The backend (`e99df7b`) supports Brevo HTTPS (`BREVO_API_KEY`) alongside SMTP fallback, and preserves confirmed bookings cleanly if unconfigured or failing, but `BREVO_API_KEY` is not yet configured on Render — so live bookings keep `emailStatus = PENDING` until a verified sender and `BREVO_API_KEY` are added. Note also that sending from a free `@gmail.com` address through third-party relays risks DMARC spam filtering without a custom domain.
2. **Render Free Cold Starts & CORS Origin Update Pending:** Render Free instances sleep after inactivity (~15 min) and experienced an initial transient wake failure before responding in `420–849` ms warm (`GET` client calls in `frontend/src/lib/api.js` use `60s` timeout + 1 safe retry on transient network/gateway errors). Also `FRONTEND_ORIGIN` on Render is currently `http://localhost:3002` and must be updated to the deployed Vercel `https://` URL during Phase 8.4.
3. **Untested Browsers & Physical Hardware:** Tested in Chrome `158` and Microsoft Edge Chromium; Firefox, Safari/WebKit, physical mobile phones, and manual assistive-technology screen-reader walkthroughs (NVDA/JAWS/VoiceOver) were not run on this Windows host.
3. **Coach Portraits & Image Generation Quota:** All `6` trainer cards display consistent circular monogram avatars (`Illustrative coach`) because image generation returned `HTTP 429` (`IMAGE_QUOTA_EXHAUSTED`); existing `frontend/public/images/trainers/*.jpg` assets remain intact for future portrait swaps.
4. **Mobile Lab Performance Scores:** Throttled mobile Lighthouse TBT (`430–920 ms`) reflects simulated 4x CPU throttling and intentional client-side `/api/*` catalog hydration (chosen so `next build` succeeds independently of a running backend).
5. **Single-Instance Rate Limiting:** `express-rate-limit` uses process-local memory (sufficient for single-node backend deployment; multi-replica scaling would need a shared store).
6. **Backend Dev/CLI Dependency Audit Warnings:** `22` transitive CLI/dev warnings remain in `jest@30` and `@prisma/config` lockfile metadata (`npm audit fix --force` avoided to preserve stable `prisma@6` and `jest@30`); Express runtime packages and `frontend` have `0` vulnerabilities.
