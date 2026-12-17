# FitCore Fitness — Fitness Studio & Online Booking System

**Internship Task 2:** Public Website + 3-Step Online Booking Flow (Fitness)  
**Current Status:** Phase 4 — Public Website Development (Complete & Verified)  

---

## Project Overview

**FitCore Fitness** is a responsive, accessible public fitness studio website and 3-step online booking application built with Next.js (App Router, JavaScript), Tailwind CSS, shadcn/ui, Express.js, Zod, Prisma ORM, and PostgreSQL.

Full architecture, database design, API contracts, UI/UX design tokens, and roadmap documentation are located in [docs/README.md](./docs/README.md).

---

## Repository Structure

```text
Fitness Task-2/
├── frontend/          # Next.js 16.5.1 App Router (JavaScript, Tailwind CSS 4.3.3, shadcn/ui, Lucide) — Port 3002
├── backend/           # Express.js 5.3.0 REST API + Prisma 6.19.3 + Zod 4.6.7 + Jest/Supertest — Port 5002
├── docs/              # Phase 0–9 planning, architecture, DB, API, UI/UX, roadmap & evidence screenshots
├── .gitignore
└── README.md
```

---

## Public Website & Booking Routes (Phases 4–5)

| Route | Purpose | Data Source |
| :--- | :--- | :--- |
| `/` | Public Home (hero, featured programs/trainers/studios, Why FitCore, memberships intro, FAQ, final CTA) | `GET /api/programs`, `/trainers`, `/locations` |
| `/about` | Brand story, mission, vision, training philosophy, facilities, and values | Static editorial + local studio imagery |
| `/programs` | Filterable catalog of Strength, Yoga, Cardio, and Personal Training programs | `GET /api/programs` |
| `/locations` | Three fictional Bengaluru studio branches with addresses, hours, amenities, and coach counts | `GET /api/locations` |
| `/trainers` | Coach directory with location-based filtering | `GET /api/trainers`, `GET /api/locations` |
| `/memberships` | Informational comparison of Basic, Premium, and Personal Training plans (enquiry-based pricing) | Static editorial |
| `/contact` | Informational studio contact directory, operating hours, enquiry guidance, and FAQs | `GET /api/locations` |
| `/booking` | Three-step online booking wizard (Service -> IST Schedule/Trainer -> Guest Details & Review) with query preselection | `GET /api/programs`, `/locations`, `/trainers`, `/schedules`; `POST /api/bookings` |
| `/booking/confirmation` | Private session-scoped booking confirmation view (`noindex`, `X-Confirmation-Token` header lookup, honest `PENDING` email notice) | `GET /api/bookings/:reference` |

---

## Local Image Assets & Licensing

All images under `frontend/public/images/` are stored locally with zero external image URLs:
- **AI-Generated Local Studio & Portrait Photography (project-owned):**
  - Hero & Programs: `hero-fitness.jpg` (`1280x720`, `166 KB`), `programs/strength.jpg`, `programs/yoga.jpg`, `programs/cardio.jpg`, `programs/personal-training.jpg` (all `1152x864` unique studio photographs)
  - Locations: `locations/downtown-flagship.jpg` (`1200x675`), `locations/midtown-athletic.jpg` (`1152x864`), `locations/westside-yoga.jpg` (`1152x864`)
  - Trainer Portrait: `trainers/aarav-mehta.jpg` (`960x720`, photorealistic portrait)
- **Preserved Trainer Assets & Uniform Avatar Treatment:** All six `frontend/public/images/trainers/*.jpg` assets (`aarav-mehta.jpg`, `ananya-iyer.jpg`, `diya-menon.jpg`, `kabir-sharma.jpg`, `meera-nair.jpg`, `rohan-kulkarni.jpg`) remain preserved on disk; because the image-generation quota remained exhausted (`HTTP 429`), all trainer cards consistently display a circular monogram avatar header in UI with explicit `"Illustrative coach"` disclosure.

Detailed Phase 7 test coverage, Lighthouse metrics, `axe-core` audit output, final UI/UX refinement verification (`docs/evidence/phase-7-refinement/`), security hardening, and deployment readiness are documented in [docs/07-phase-7-testing-and-quality-report.md](./docs/07-phase-7-testing-and-quality-report.md) and [docs/08-final-audit-and-production-readiness.md](./docs/08-final-audit-and-production-readiness.md).

---

## Implemented Backend Endpoints (Phase 2)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Basic API health check |
| `GET` | `/api/health/db` | Live PostgreSQL connectivity check |
| `GET` | `/api/programs` | List active fitness programs (`category`, `sessionType` filters) |
| `GET` | `/api/locations` | List active FitCore studio locations with active trainer counts |
| `GET` | `/api/trainers` | List active trainers (`locationId`, `programId` filters) |
| `GET` | `/api/schedules` | List upcoming schedules in `Asia/Kolkata` with `spotsRemaining` & availability |
| `POST` | `/api/bookings` | Zod-validated, transaction-safe, idempotent booking creation + post-commit Nodemailer confirmation email trigger |
| `GET` | `/api/bookings/:reference` | Private confirmation lookup requiring signed `X-Confirmation-Token` header |

### SEO & Discovery Routes (Phase 6)
- `/sitemap.xml` ([sitemap.js](file:///c:/Users/User/Desktop/Internship%20Project/Fitness%20Task-2/frontend/src/app/sitemap.js)): Generated statically for the 8 public routes (`/`, `/programs`, `/locations`, `/trainers`, `/booking`, `/memberships`, `/about`, `/contact`).
- `/robots.txt` ([robots.js](file:///c:/Users/User/Desktop/Internship%20Project/Fitness%20Task-2/frontend/src/app/robots.js)): Allows public pages, disallows `/booking/confirmation` and `/api/`, and references `${NEXT_PUBLIC_SITE_URL}/sitemap.xml`.

---

## Local Setup & Commands

### Prerequisites

- Node.js `v24.22.3` (use `npm.cmd` and `npx.cmd` in Windows PowerShell)
- PostgreSQL `17.12` running on port `5432` with `fitcore_app` owning `fitcore_dev`, `fitcore_test`, and `fitcore_shadow`

### Backend

```powershell
cd backend
npm.cmd install
copy .env.example .env
copy .env.test.example .env.test
# Configure DATABASE_URL, SHADOW_DATABASE_URL, and BOOKING_TOKEN_SECRET in .env and .env.test
# Optional live SMTP (leave empty to keep emailStatus PENDING safely without real delivery):
# SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS, EMAIL_FROM

npx.cmd prisma generate
npx.cmd prisma migrate dev
npx.cmd prisma db seed
npm.cmd run schedules:refresh
npm.cmd test
npm.cmd run dev
```

### Frontend

```powershell
cd frontend
npm.cmd install
copy .env.example .env.local
# Configure NEXT_PUBLIC_API_URL and NEXT_PUBLIC_SITE_URL (Phase 8 production must use exact HTTPS origin, never localhost)
npm.cmd run lint
npm.cmd run build
npm.cmd run dev
```

Open `http://localhost:3002` in your browser.
