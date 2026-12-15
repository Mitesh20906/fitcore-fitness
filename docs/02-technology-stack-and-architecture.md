# 02 — Technology Stack & System Architecture

**Project:** FitCore Fitness — Fitness Studio & Online Booking System  
**Phase:** Phase 0 (Planning)  

---

## 1. Proposed Technology Stack

The stack is intentionally simple, stable, beginner-friendly, and aligned with the internship requirements.

| Layer | Technology | Rationale |
| :--- | :--- | :--- |
| **Frontend Framework** | **Next.js (App Router, JavaScript)** | Built-in routing, Server Components for SEO metadata, `sitemap.js` / `robots.js`, `next/image` optimization, and straightforward deployment. |
| **Styling & Tokens** | **Tailwind CSS + CSS Variables** | Centralized design tokens in CSS custom properties mapped to Tailwind utilities for clean Light/Dark theme switching. |
| **UI Component Library** | **shadcn/ui (JavaScript)** | Accessible Radix-based primitives (Dialog, Select, RadioGroup, Button, Card, Input, Badge, Alert) copied directly into the repo with zero vendor lock-in. |
| **Icons** | **Lucide React** | Lightweight, consistent stroke icons with tree-shaking. |
| **Backend Runtime & API** | **Node.js + Express.js** | Simple, explicit REST API layer with clear middleware pipeline (`helmet`, `cors`, rate limiter, Zod validation, error handler). |
| **Validation** | **Zod** | Schema-first request validation on the backend (and optionally shared patterns on the frontend) with structured field-level error messages. |
| **Database & ORM** | **PostgreSQL + Prisma ORM** | Strong ACID transactions, relational foreign keys, unique constraints for duplicate prevention, and clean schema migrations/seeding. |
| **Email Delivery** | **Nodemailer (SMTP)** | Standard Node.js email transport compatible with local test relays (Ethereal/Mailpit) in dev and transactional SMTP providers in production. |
| **Testing** | **Jest + Supertest + Browser Testing** | Unit & integration API tests via Jest + Supertest; end-to-end UI, responsive, and booking flow verification via browser testing. |
| **Version Control** | **Git + GitHub** | Clean commit history across phases and single-repository submission. |

### Local Environment & Package Versions (Verified in Phase 1)

- **Workspace:** `C:\Users\User\Desktop\Internship Project\Fitness Task-2` (local Git initialized on `main`)
- **Node.js:** `v24.22.3`
- **npm:** `11.19.1` via `npm.cmd` / `npx.cmd` (`npm.ps1` blocked by PowerShell script execution policy)
- **Git:** `2.56.1.windows.1`
- **PostgreSQL:** `PostgreSQL 17.12` running on port `5432`
- **Frontend Packages (`frontend/package.json`):** `next@16.5.1`, `react@19.3.1`, `react-dom@19.3.1`, `tailwindcss@4.3.3`, `lucide-react@1.89.0`, `shadcn@4.24.1`, `radix-ui@1.8.4`, `eslint@^10`, `eslint-config-next@16.5.1`
- **Backend Packages (`backend/package.json`):** `express@^5.3.0`, `prisma@^6.19.3`, `@prisma/client@^6.19.3`, `nodemailer@^10.6.7`, `zod@^4.6.7`, `dotenv@^17.4.2`, `cors@^2.8.6`, `helmet@^8.3.1`, `express-rate-limit@^8.7.5`, `jest@^30.5.2`, `supertest@^7.3.2`

---

## 2. Proposed Repository & Folder Structure

A single monorepo with two clearly separated apps (`frontend/` and `backend/`) keeps the GitHub submission clean while allowing independent deployment of frontend and backend services in Phase 8.

```text
Fitness Task-2/
├── docs/                           # Phase 0 planning & project documentation
├── frontend/                       # Next.js (App Router, JavaScript)
│   ├── src/
│   │   ├── app/                    # App Router pages, layout.js, sitemap.js, robots.js
│   │   ├── components/
│   │   │   ├── ui/                 # shadcn/ui components
│   │   │   ├── layout/             # Header, Footer, ThemeToggle
│   │   │   ├── marketing/          # Public page sections
│   │   │   └── booking/            # 3-step booking wizard components
│   │   ├── lib/                    # API client, formatters, validators
│   │   └── styles/                 # Design tokens & global CSS
│   ├── public/                     # Optimized static images & brand assets
│   ├── .env.example
│   └── package.json
├── backend/                        # Express.js + Prisma + Nodemailer
│   ├── prisma/
│   │   ├── schema.prisma           # PostgreSQL schema
│   │   ├── migrations/             # Prisma migration history
│   │   └── seed.js                 # Fictional FitCore sample data
│   ├── src/
│   │   ├── config/                 # env validation, logger, mailer
│   │   ├── middleware/             # cors, helmet, rateLimit, validate, errorHandler
│   │   ├── routes/                 # programs, locations, trainers, schedules, bookings, health
│   │   ├── controllers/            # HTTP request/response handlers
│   │   ├── services/               # booking transaction logic, email service
│   │   ├── validators/             # Zod schemas
│   │   ├── app.js                  # Express app export (for Supertest)
│   │   └── server.js               # HTTP server entrypoint
│   ├── tests/                      # Jest + Supertest unit & integration suites
│   ├── .env.example
│   ├── .env.test.example
│   └── package.json
├── .gitignore
└── README.md                       # Root project overview & setup guide (Phase 1+)
```

---

## 3. System Architecture Diagram

```mermaid
flowchart LR
    User["Visitor Browser (Desktop / Tablet / Mobile)"]
    NextApp["Next.js App Router Frontend (Pages, SEO, Theme, 3-Step Form)"]
    ExpressAPI["Express.js REST API (Helmet, CORS, Rate Limiter, Zod)"]
    BookingSvc["Booking Transaction Service"]
    PrismaORM["Prisma ORM"]
    PostgresDB[("PostgreSQL Database")]
    EmailSvc["Nodemailer Email Service"]
    SMTP["SMTP Provider / Test Relay"]

    User -->|"HTTPS / Page Load & UI Actions"| NextApp
    NextApp -->|"REST JSON over HTTPS (fetch)"| ExpressAPI
    ExpressAPI -->|"Validated Request"| BookingSvc
    BookingSvc -->|"Atomic Transaction"| PrismaORM
    PrismaORM -->|"SQL Queries & Locks"| PostgresDB
    BookingSvc -->|"Post-Commit Async/Safe Trigger"| EmailSvc
    EmailSvc -->|"SMTP TLS"| SMTP
    SMTP -->|"Booking Confirmation Email"| User
```

### Architectural Boundaries

1. **Frontend (`Next.js`):**
   - Renders public marketing pages using Server Components for fast load and clean SEO metadata.
   - Renders the interactive `/book` 3-step booking wizard as a Client Component communicating with the Express API via `NEXT_PUBLIC_API_URL`.
   - Never connects directly to PostgreSQL or holds SMTP/database secrets.
2. **Backend (`Express.js`):**
   - Owns all business rules, input validation, capacity locking, booking reference generation, rate limiting, and email dispatching.
   - Separates `app.js` (Express instance) from `server.js` (port listener) so Supertest can test routes cleanly without port conflicts.
3. **Database (`PostgreSQL + Prisma`):**
   - Single source of truth for programs, locations, trainers, schedules, and bookings.
   - Enforces referential integrity, non-negative capacities, and uniqueness constraints at the database level.

---

## 4. Security & Privacy Architecture

| Control | Implementation Plan |
| :--- | :--- |
| **Input Validation** | Strict Zod schemas on every `POST` and query parameter; unknown fields stripped or rejected. |
| **Rate Limiting** | `express-rate-limit` configured with general API limits (e.g., 100 req / 15 min per IP) and stricter booking creation limits (e.g., 10 booking attempts / 15 min per IP). |
| **Security Headers & CORS** | `helmet()` enabled; `cors()` restricted to configured `FRONTEND_ORIGIN` allowlist (no wildcard `*` in production). |
| **Customer Data Privacy** | No `GET /api/bookings` collection endpoint. Confirmation retrieval (`GET /api/bookings/:reference`) requires a signed, expiring `X-Confirmation-Token` request header returned only upon booking creation—never placed in URL query strings, logs, or browser history. |
| **Safe Error Responses** | Centralized error middleware catches Prisma/SMTP/runtime errors, logs details server-side (redacting PII), and returns sanitized `{ error: { code, message } }` JSON to clients. |
| **Environment Separation** | Separate `.env` (dev), `.env.test` (automated test DB), and hosting env vars (prod). Secret files are never committed to Git. |

---

## 5. Environment Variable Strategy

### Frontend (`frontend/.env.example`)

- `NEXT_PUBLIC_API_URL` — Base URL of the Express API (dev: `http://localhost:5002/api`, isolated test: `http://localhost:5003/api`)
- `NEXT_PUBLIC_SITE_URL` — Canonical public website URL for metadata, Open Graph, `sitemap.xml`, and `robots.txt` (dev: `http://localhost:3002`; Phase 8 production must configure the deployed HTTPS domain and never omit it or point it to `localhost`, as `seo.js` omits canonical URLs in unconfigured production builds rather than emitting `localhost`)

### Backend (`backend/.env.example` & `backend/.env.test.example`)

- `NODE_ENV` — `development`, `test`, or `production`
- `PORT` — API server port (dev: `5002`, isolated test: `5003`)
- `FRONTEND_ORIGIN` — Allowed frontend origin for CORS (dev: `http://localhost:3002`, isolated test: `http://localhost:3003`)
- `DATABASE_URL` — PostgreSQL connection string using dedicated least-privilege role `fitcore_app` (`fitcore_dev` vs `fitcore_test` on port `5432`)
- `BOOKING_TOKEN_SECRET` — HMAC secret used to sign/verify single-booking confirmation lookup tokens
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` — Nodemailer SMTP configuration (added in Phase 6)
- `RATE_LIMIT_WINDOW_MS`, `RATE_LIMIT_MAX`, `BOOKING_RATE_LIMIT_MAX` — Configurable rate-limiting thresholds
