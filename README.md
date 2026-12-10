# FitCore Fitness — Fitness Studio & Online Booking System

**Internship Task 2:** Public Website + 3-Step Online Booking Flow (Fitness)  
**Current Status:** Phase 3 — Design System and Light/Dark Theme (Complete & Verified)  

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

## Local Port Assignments

| Service | Development Port | Isolated Test Port |
| :--- | :--- | :--- |
| Frontend (Next.js) | `3002` | `3003` |
| Backend (Express.js) | `5002` | `5003` |
| PostgreSQL | `5432` | `5432` |

---

## Phase 3 Design System & Theme Highlights

- **Brand Identity:** **FitCore Fitness** — *Train Strong. Live Better.*
- **Centralized Tokens:** Defined in [frontend/src/styles/tokens.css](./frontend/src/styles/tokens.css) and mapped in [frontend/src/app/globals.css](./frontend/src/app/globals.css) (`#C2410C` primary orange on `#F8FAFC`/`#FFFFFF` in Light mode; `#FB923C` primary accent on `#111827`/`#1F2937` in Dark mode).
- **Theme System:** Custom zero-dependency `ThemeProvider` (`useSyncExternalStore`) + blocking pre-paint initialization script in `layout.js` supporting **Light**, **Dark**, and **System** modes persisted via `fitcore-theme` in `localStorage` with zero FOUC or hydration mismatch warnings.
- **Reusable UI & Layout Foundation:** 15 `shadcn/ui` primitives + shared `BrandLogo`, `ThemeSwitcher`, `Container`, `SectionHeading`, `LoadingState`, `EmptyState`, `ErrorState`, `SuccessState`, `SiteHeader` (desktop + mobile `Sheet` drawer), and `SiteFooter`.
- **Temporary Preview:** `/` hosts a temporary Phase 3 design-system preview (including live backend & PostgreSQL connectivity checks), to be replaced by public pages in Phase 4 and excluded from production sitemaps.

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
| `POST` | `/api/bookings` | Zod-validated, transaction-safe, idempotent booking creation (`emailStatus: PENDING`) |
| `GET` | `/api/bookings/:reference` | Private confirmation lookup requiring signed `X-Confirmation-Token` header |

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

npx.cmd prisma generate
npx.cmd prisma migrate dev
npx.cmd prisma db seed
npm.cmd test
npm.cmd run dev
```

### Frontend

```powershell
cd frontend
npm.cmd install
copy .env.example .env.local
npm.cmd run lint
npm.cmd run build
npm.cmd run dev
```

Open `http://localhost:3002` in your browser.
