# FitCore Fitness — Fitness Studio & Online Booking System

**Internship Task 2:** Public Website + 3-Step Online Booking Flow (Fitness)  
**Current Status:** Phase 1 — Workspace and Environment Setup (Complete & Verified)  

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

## Installed Package Highlights

- **Frontend:** `next@16.5.1`, `react@19.3.1`, `react-dom@19.3.1`, `tailwindcss@4.3.3`, `lucide-react@1.89.0`, `shadcn@4.24.1`, `radix-ui@1.8.4`, `eslint@^10`, `eslint-config-next@16.5.1`
- **Backend:** `express@^5.3.0`, `@prisma/client@^6.19.3`, `prisma@^6.19.3`, `zod@^4.6.7`, `dotenv@^17.4.2`, `cors@^2.8.6`, `helmet@^8.3.1`, `express-rate-limit@^8.7.5`, `jest@^30.5.2`, `supertest@^7.3.2` *(Nodemailer deferred to Phase 6)*

---

## Local Setup (Phase 1)

### Prerequisites

- Node.js `v24.22.3` (use `npm.cmd` and `npx.cmd` in Windows PowerShell if `.ps1` execution is restricted)
- PostgreSQL `17.12` running on port `5432`
- Git `2.56.1`

### 1. Database Provisioning (Manual PostgreSQL Admin Step)

Connect to PostgreSQL (`127.0.0.1:5432`) as administrator (`postgres`) via `psql` or pgAdmin and run:

```sql
CREATE ROLE fitcore_app WITH LOGIN PASSWORD 'REPLACE_WITH_STRONG_PASSWORD' NOSUPERUSER NOCREATEDB NOCREATEROLE;
CREATE DATABASE fitcore_dev OWNER fitcore_app;
CREATE DATABASE fitcore_test OWNER fitcore_app;
CREATE DATABASE fitcore_shadow OWNER fitcore_app;
```

### 2. Backend Setup

```powershell
cd backend
npm.cmd install
npx.cmd prisma generate
copy .env.example .env
copy .env.test.example .env.test
# Update DATABASE_URL (and SHADOW_DATABASE_URL in .env) with your fitcore_app password
npm.cmd test
npm.cmd run dev
```

Health check endpoints:
- `GET http://localhost:5002/api/health`
- `GET http://localhost:5002/api/health/db`

### 3. Frontend Setup

```powershell
cd frontend
npm.cmd install
copy .env.example .env.local
npm.cmd run lint
npm.cmd run build
npm.cmd run dev
```

Open `http://localhost:3002` in your browser.
