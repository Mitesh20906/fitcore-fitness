# FitCore Fitness — Fitness Studio & Online Booking System

**Internship Task 2:** Public Website + 3-Step Online Booking Flow (Fitness)  
**Current Status:** Phase 2 — Database and Backend Development (Complete & Verified)  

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
├── docs/              # Phase 0–9 planning, architecture, DB, API, UI/UX & roadmap docs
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

## Local Setup & Commands (Phase 2)

### Prerequisites

- Node.js `v24.22.3` (use `npm.cmd` and `npx.cmd` in Windows PowerShell)
- PostgreSQL `17.12` running on port `5432` with `fitcore_app` owning `fitcore_dev`, `fitcore_test`, and `fitcore_shadow`

### Backend Setup, Migrations, Seed & Tests

```powershell
cd backend
npm.cmd install
copy .env.example .env
copy .env.test.example .env.test
# Configure DATABASE_URL, SHADOW_DATABASE_URL, and BOOKING_TOKEN_SECRET in .env and .env.test

npx.cmd prisma generate
npx.cmd prisma migrate dev
npx.cmd prisma db seed

# Run isolated automated tests (fitcore_test)
npm.cmd test
npm.cmd run test:coverage

# Start development API server on port 5002
npm.cmd run dev
```

### Frontend Setup

```powershell
cd frontend
npm.cmd install
copy .env.example .env.local
npm.cmd run lint
npm.cmd run build
npm.cmd run dev
```

Open `http://localhost:3002` in your browser.
