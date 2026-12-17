# FitCore Fitness — Fitness Studio & Online Booking System

**Internship Task 2:** Public Website + 3-Step Online Booking Flow (Fitness)  
**Stack:** Next.js 16 (App Router, JavaScript) · Tailwind CSS · shadcn/ui · Express.js · Zod · Prisma ORM · PostgreSQL · Nodemailer

---

## Features & Website Routes

**FitCore Fitness** is a responsive, accessible website and 3-step session booking platform for a fictional chain of strength gyms and yoga studios across Bengaluru (`3` studios, `4` programs, `6` trainers, and automated rolling `14`-day IST schedules).

| Route | Purpose | Data Source |
| :--- | :--- | :--- |
| `/` | Home (hero, studio highlights, featured programs/coaches/locations, memberships preview, FAQs) | `GET /api/programs`, `/trainers`, `/locations` |
| `/about` | Brand story, mission, vision, facilities, values, and trainer links | Static editorial |
| `/programs` | Filterable Strength, Yoga, Cardio, and Personal Coaching catalog | `GET /api/programs` |
| `/locations` | Fictional Bengaluru studio branches, hours, amenities, and coach counts | `GET /api/locations` |
| `/trainers` | Filterable coaching roster with uniform monogram profile cards | `GET /api/trainers`, `/locations` |
| `/memberships` | Basic, Premium, and Personal Training plan comparison (enquiry-based pricing) | Static editorial |
| `/contact` | Studio directory, hours, enquiry details, and FAQs (informational only) | `GET /api/locations` |
| `/booking` | 3-step wizard: Service -> IST Schedule/Trainer -> Guest Details & Review | `GET /api/*`, `POST /api/bookings` |
| `/booking/confirmation` | Private session-scoped reservation summary (`noindex`, `X-Confirmation-Token`) | `GET /api/bookings/:reference` |

Additional highlights:
- **Theme System:** CSS-variable design tokens supporting Light, Dark, and System modes with reload persistence.
- **Booking Integrity:** Atomic SQL seat reservation, duplicate-email blocking, fingerprint-scoped `idempotencyKey` retries, and self-healing rolling 14-day schedule maintenance.
- **Confirmation Email & SEO:** Post-commit Nodemailer HTML/text confirmation email with failure isolation, App Router metadata, `/sitemap.xml`, and `/robots.txt`.

---

## Repository Structure

```text
Fitness Task-2/
├── backend/                     # Express.js REST API, Prisma schema/migrations, services, Jest tests
│   ├── prisma/                  # schema.prisma, migrations/, idempotent seed.js
│   ├── scripts/                 # refresh-schedules.js CLI schedule maintenance
│   ├── src/                     # app.js, server.js, config/, middleware/, routes/, services/, utils/, validators/
│   ├── tests/                   # 5 Jest + Supertest suites (30 tests) against isolated fitcore_test DB
│   ├── .env.example
│   └── .env.test.example
├── frontend/                    # Next.js App Router (JavaScript, Tailwind CSS v4, shadcn/ui, Lucide)
│   ├── public/images/           # Local optimized hero, program, location, and preserved trainer assets
│   ├── src/                     # app/, components/, lib/, styles/
│   └── .env.example
├── docs/                        # Consolidated technical documentation & 4 key screenshots
│   ├── architecture-and-overview.md
│   ├── database-and-api.md
│   ├── testing-and-deployment.md
│   └── evidence/
├── .gitignore
└── README.md
```

---

## Local Setup & Commands

### Prerequisites
- **Node.js** `v24.22.3` (`npm.cmd` / `npx.cmd` on Windows PowerShell)
- **PostgreSQL** `17.12` on port `5432` with least-privilege role `fitcore_app` owning `fitcore_dev`, `fitcore_test`, and `fitcore_shadow`

### 1. Backend Setup (`http://localhost:5002`)

```powershell
cd backend
npm.cmd install
copy .env.example .env
copy .env.test.example .env.test
# Set DATABASE_URL, SHADOW_DATABASE_URL, FRONTEND_ORIGIN, and BOOKING_TOKEN_SECRET in .env and .env.test
# Optional SMTP (leave blank to safely keep confirmation emailStatus PENDING locally):
# SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS, EMAIL_FROM

npx.cmd prisma generate
npx.cmd prisma migrate deploy
npx.cmd prisma db seed
npm.cmd run schedules:refresh
npm.cmd test
npm.cmd run dev
```

### 2. Frontend Setup (`http://localhost:3002`)

```powershell
cd frontend
npm.cmd install
copy .env.example .env.local
# Configure NEXT_PUBLIC_API_URL=http://localhost:5002/api and NEXT_PUBLIC_SITE_URL=http://localhost:3002
# Production builds must use your exact HTTPS origins (never localhost).

npm.cmd run lint
npm.cmd run build
npm.cmd run dev
```

Open `http://localhost:3002` in your browser.

---

## Technical Documentation

- [Architecture & Project Overview](./docs/architecture-and-overview.md) — Features, tech stack, system diagram, design-token theme summary, and evidence previews.
- [Database, Schedule Lifecycle & API Reference](./docs/database-and-api.md) — Prisma/PostgreSQL ER diagram, constraints, rolling 14-day schedule maintenance, REST endpoints, and Nodemailer email workflow.
- [Testing Results, Deployment Guide & Known Limitations](./docs/testing-and-deployment.md) — `30/30` backend test results, `320px–1440px` Chrome/Edge verification, production deployment checklist, SMTP guide, and honest limitations.
