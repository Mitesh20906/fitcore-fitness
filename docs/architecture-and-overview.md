# FitCore Fitness — Architecture & Overview

**Project:** FitCore Fitness — Fitness Studio & Online Booking System  
**Tagline:** *Train Strong. Live Better.*  
**Scope:** Public Website + 3-Step Online Booking Flow (Fictional Demonstration Brand)

---

## 1. Project Overview & Scope

**FitCore Fitness** is a fictional chain of integrated strength gyms and mindful yoga studios across Bengaluru (`3` studio branches, `4` fitness program categories, `6` certified coaches, and automated rolling `14`-day schedules in `Asia/Kolkata`).

### Features Implemented
- **9 Public & Booking Pages (Next.js App Router, JavaScript):**
  - `/` (Home), `/about`, `/programs`, `/locations`, `/trainers`, `/memberships`, `/contact`, `/booking` (3-step wizard), `/booking/confirmation` (`noindex` private confirmation).
- **Simplified Navigation & Discoverability:**
  - Desktop bar: `Home | Programs | Memberships | About Us | Theme Icon | Book Now`, with active orange bottom-border highlight (`after:bg-primary`), responsive mobile `Sheet` drawer, and organized footer links (`Locations`, `Trainers`, `Contact Us`, `About Us`).
- **3-Step Booking Wizard (`/booking`):**
  1. **Select Service:** Program, Studio Location, and supported Session Format (`Group Class` or `1-on-1 Session`), honoring URL query preselections (`?program=`, `?location=`, `?trainer=`).
  2. **Select Date, Time & Trainer:** Live slot availability filtered in `Asia/Kolkata` (`IST`), showing remaining seats, disabled `Fully Booked` slots, trainer selector for `1-on-1` sessions, and empty-state quick recovery.
  3. **Guest Details & Review:** Inline accessible validation + review summary before transactional confirmation.
- **Design Tokens & Light/Dark Theme (`tokens.css`):**
  - Centralized CSS custom properties integrated with Tailwind CSS v4 and `shadcn/ui`, accessible icon `ThemeSwitcher` (`Light`, `Dark`, `System`), zero-flash pre-hydration script, and persistent preference across reloads.
- **SEO & Accessibility Foundations:**
  - App Router `metadata` per route, OpenGraph/Twitter previews, canonical URLs, `/sitemap.xml` (`8` public routes), `/robots.txt` (disallowing `/booking/confirmation` and `/api/`), skip link, keyboard focus rings (including `@media (forced-colors: active)`), and WCAG 2.2 AA targeted contrast & markup.
- **Intentional Exclusions:** No online payment gateway, user accounts/authentication, admin dashboard, or contact enquiry form API (membership pricing and contact channels are informational).

---

## 2. Technology Stack

| Layer | Technology & Selected Version | Role |
| :--- | :--- | :--- |
| **Frontend** | Next.js `16.5.1` (App Router, JavaScript), React `19.3.1` | Static marketing routes, Metadata API, `next/image`, client booking wizard (`devIndicators: false`) |
| **UI & Styling** | Tailwind CSS `4.3.3`, `shadcn/ui`, `radix-ui@1.8.4`, `lucide-react@1.89.0`, `cn@0.5.2` | Semantic design tokens (`--primary: #C2410C` light / `#FB923C` dark) and accessible UI primitives |
| **Backend API** | Node.js `v24.22.3`, Express `5.3.0`, Zod `4.6.7`, `helmet`, `cors`, `express-rate-limit` | REST API, validation, rate limiting, security headers, CORS allowlist |
| **Database** | PostgreSQL `17.12`, Prisma `6.19.3` & `@prisma/client` | Relational schema, transactional capacity locking, DB `CHECK` constraints, trigger enforcement |
| **Email** | Nodemailer `10.6.7` | Post-commit confirmation email dispatch (HTML-escaped + plain-text fallback) |
| **Testing** | Jest `30.5.2`, Supertest `7.3.2`, Headless Chrome/Edge CDP + `axe-core` | Backend integration/unit tests, cross-viewport checks, WCAG scans |

---

## 3. System Architecture

```mermaid
flowchart LR
    User["Visitor Browser (Desktop / Tablet / Mobile)"]
    NextApp["Next.js App Router Frontend (SEO, Theme, 3-Step Booking Wizard)"]
    ExpressAPI["Express.js REST API (Helmet, CORS Allowlist, Rate Limiter, Zod)"]
    BookingSvc["Booking & Schedule Services (Prisma Transaction + Atomic Locking)"]
    PostgresDB[("PostgreSQL Database")]
    EmailSvc["Nodemailer Email Service"]
    SMTP["SMTP Provider"]

    User -->|"Page Load & Interactions"| NextApp
    NextApp -->|"REST JSON (NEXT_PUBLIC_API_URL)"| ExpressAPI
    ExpressAPI -->|"Validated Request"| BookingSvc
    BookingSvc -->|"Transaction + Constraints"| PostgresDB
    BookingSvc -->|"Post-Commit Email Dispatch"| EmailSvc
    EmailSvc -->|"SMTP TLS"| SMTP
    SMTP -->|"Booking Confirmation"| User
```

### Security & Architectural Boundaries
- **No Exposed Secrets:** Frontend communicates strictly with `NEXT_PUBLIC_API_URL` (`resolveApiBaseUrl()` fails closed with `CONFIGURATION_ERROR` if unset in production). Database, SMTP, and HMAC signing secrets live exclusively in backend environment variables.
- **Customer Data Privacy:** No unauthenticated `GET /api/bookings` listing endpoint exists. Individual booking lookups (`GET /api/bookings/:reference`) require a valid, HMAC-SHA256-signed, expiring `X-Confirmation-Token` header stored transiently in browser `sessionStorage`.

---

## 4. Development & Evidence History

The repository evolved cleanly from planning through Phase 7 verification and final pre-submission cleanup:
1. **Phases 0–2:** Requirements/schema planning, PostgreSQL least-privilege role (`fitcore_app`), isolated `fitcore_dev` / `fitcore_test` / `fitcore_shadow` databases, initial Prisma migration (`20261209104800_init_business_schema`), idempotent seeding, transaction-safe `POST /api/bookings`, and `GET /api/bookings/:reference`.
2. **Phases 3–5:** Centralized Light/Dark CSS tokens, responsive 9-page layout, catalog filtering, and 3-step `BookingWizard` with idempotency keys and IST scheduling.
3. **Phases 6–7 & Functional Audit:** Nodemailer post-commit email dispatch, App Router SEO (`sitemap.xml`, `robots.txt`), local studio photography, UI refinements (`Home | Programs | Memberships | About Us | Theme Icon | Book Now`, `devIndicators: false`, uniform coach monogram avatars), automated rolling schedule maintenance (`scheduleMaintenanceService.js`), `300 / 15m` read rate limit, SMTP timeout deadline alignment, and Step 2 date-chip offset fix.

Visual evidence retained in [docs/evidence/](./evidence/):
- [home-light.png](./evidence/home-light.png) — Refined Homepage (Light Mode)
- [home-dark.png](./evidence/home-dark.png) — Refined Homepage (Dark Mode)
- [mobile-home.png](./evidence/mobile-home.png) — Responsive Mobile Homepage (`375px`)
- [booking-confirmation.png](./evidence/booking-confirmation.png) — Confirmed Reservation View
