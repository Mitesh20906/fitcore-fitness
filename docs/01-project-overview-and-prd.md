# 01 — Project Overview & Product Requirements Document (PRD)

**Project:** FitCore Fitness — Fitness Studio & Online Booking System  
**Phase:** Phase 0 (Planning)  

---

## 1. Executive Summary & Brand Profile

**FitCore Fitness** is a fictional multi-location fitness brand operating integrated strength gyms and mindful yoga studios. The goal of Internship Task 2 is to design and build a fast, modern, accessible public marketing website paired with a reliable **3-step online session booking flow** backed by a REST API and PostgreSQL database.

### Fictional Brand Baseline (Proposed for Approval)

- **Brand Name:** FitCore Fitness
- **Tagline:** *Strength in Motion. Balance in Mind.*
- **Fictional Locations (3 Studios):**
  1. **FitCore Downtown Flagship** — Full-service strength gym, cardio zone & turf track.
  2. **FitCore Westside Yoga & Mobility** — Dedicated heated & restorative yoga studio.
  3. **FitCore Midtown Athletic Club** — Hybrid strength, HIIT cardio, and personal training studio.
- **Core Fitness Programs (4 Categories):**
  1. **Strength Training** (Barbell Foundations, Hypertrophy & Conditioning)
  2. **Yoga** (Vinyasa Flow, Restorative Mobility)
  3. **Cardio & HIIT** (Metabolic Conditioning, Endurance Row & Ride)
  4. **Personal Training** (1-on-1 Assessment & Custom Coaching)
- **Session Types:**
  - *Group Class* (fixed studio capacity, e.g., 12–20 spots)
  - *1-on-1 Personal / Trial Session* (capacity 1, paired with a specific trainer)
- **Contact / Support Email (Fictional):** `hello@fitcorefitness.example` (actual sender address configured via SMTP environment variables in Phase 6).

---

## 2. Project Goals

1. Present FitCore Fitness professionally across desktop, tablet, and mobile viewports with clean design-token-based Light and Dark modes.
2. Guide visitors through a frictionless, accessible **3-step online booking experience** (Service -> Schedule -> Personal Details).
3. Guarantee booking data integrity on the server (Zod validation, duplicate submission prevention, overbooking protection via database transactions).
4. Issue a unique booking reference, display a clean confirmation screen, and send a confirmation email reliably without creating duplicate bookings if email delivery fails.
5. Implement technical SEO foundations (per-page metadata, Open Graph, canonical URLs, XML sitemap, `robots.txt`, and `noindex` on private confirmation pages).

---

## 3. Scope & Exclusions

### 3.1 In-Scope Features

- **9 Public Website Pages:**
  1. Home (`/`)
  2. About Us (`/about`)
  3. Fitness Programs (`/programs`)
  4. Gym and Studio Locations (`/locations`)
  5. Trainers (`/trainers`)
  6. Membership Plans (`/memberships`)
  7. Online Booking (`/book`)
  8. Contact Us (`/contact` — informational only: studio addresses, hours, phone, email, FAQ)
  9. Booking Confirmation (`/booking/confirmation`)
- **3-Step Booking Flow** with live slot availability, capacity checks, client + server validation, and step preservation.
- **Design System** using CSS custom properties (design tokens), Tailwind CSS, shadcn/ui components, and persisted Light/Dark theme toggle.
- **Backend REST API** in Express.js + Prisma + PostgreSQL + Zod + rate limiting + safe error handling.
- **Confirmation Email Trigger** via Nodemailer with resilient error handling.
- **SEO & Accessibility** compliance (semantic HTML, WCAG 2.1 AA contrast & keyboard navigation, `sitemap.xml`, `robots.txt`).
- **Automated & Browser Testing** (Jest + Supertest + browser functional testing).

### 3.2 Explicit Exclusions (Out of Scope)

- Online payment gateways, checkout flows, or subscription billing.
- Customer accounts, login, registration, passwords, or OAuth.
- Admin or staff management dashboard.
- Real-time WebSocket seat maps or push notifications.
- Cancellation/rescheduling self-service portals (unless separately approved later).
- Unauthenticated public APIs returning customer bookings or PII.
- Contact enquiry submission API or database persistence for contact messages.

---

## 4. Functional Requirements (FR)

| ID | Category | Requirement Description |
| :--- | :--- | :--- |
| **FR-01** | Public Website | Provide all 9 required pages with consistent navigation header, mobile drawer/menu, and footer. |
| **FR-02** | Public Website | Display fictional fitness programs (Strength, Yoga, Cardio, Personal Training), locations, trainers, and membership plans sourced consistently (programs, locations, trainers from API/DB; static brand copy where appropriate). |
| **FR-03** | Theme | Support Light and Dark modes driven by centralized CSS-variable design tokens and persist user selection across reloads (`localStorage` + no-flash hydration strategy). |
| **FR-04** | Booking Step 1 | Allow user to select a Fitness Program, a Gym/Studio Location, and a Session Type (`GROUP_CLASS` or `ONE_ON_ONE`), filtering incompatible combinations clearly. |
| **FR-05** | Booking Step 2 | Allow user to pick an available Date, Time Slot, and Trainer (required or optional depending on session type/schedule), clearly indicating unavailable or fully booked slots (`0` spots left) and preventing their selection. |
| **FR-06** | Booking Step 3 | Collect Full Name, Email Address, and Phone Number; display a full summary of Steps 1–3 for review; allow editing previous steps before confirming. |
| **FR-07** | Validation | Validate all inputs on both client (accessible inline field errors) and server (Zod schemas). |
| **FR-08** | Booking Integrity | Create bookings inside a PostgreSQL transaction that checks schedule availability and remaining capacity atomically to prevent overbooking under concurrent requests. |
| **FR-09** | Idempotency | Prevent duplicate submissions caused by double-clicks or network retries using a client-generated idempotency key and database uniqueness checks (same person + same schedule). |
| **FR-10** | Confirmation | Generate a unique human-readable booking reference (e.g., `FC-YYYYMMDD-XXXX`) and navigate to `/booking/confirmation` showing booking summary and email status. |
| **FR-11** | Email Trigger | Trigger a confirmation email via Nodemailer after the booking is committed; if email sending fails, keep the committed booking intact, log the failure safely, and inform the user clearly without creating duplicate bookings. |
| **FR-12** | Privacy | Never expose customer booking records or PII on unauthenticated list/lookup endpoints; confirmation lookup requires a signed, expiring `X-Confirmation-Token` request header (not exposed in URL query strings, logs, or browser history). |
| **FR-13** | States | Handle loading skeletons/spinners, empty states (e.g., no slots on selected date), error states (with retry), and success states gracefully across all API-driven views. |
| **FR-14** | SEO | Serve page-specific `<title>`, `<meta name="description">`, Open Graph tags, canonical URLs, `/sitemap.xml`, and `/robots.txt`, with `noindex, nofollow` on `/booking/confirmation`. |

---

## 5. Non-Functional Requirements (NFR)

| ID | Category | Target / Standard |
| :--- | :--- | :--- |
| **NFR-01** | Responsiveness | Usable, overflow-free layouts on mobile (`360px+`), tablet (`768px+`), and desktop (`1280px+`). |
| **NFR-02** | Accessibility | Target WCAG 2.1 Level AA: semantic landmarks (`header`, `nav`, `main`, `footer`), `aria-invalid`/`aria-describedby` on form errors, keyboard-navigable multi-step flow, visible focus rings, and `>= 4.5:1` normal text contrast in both Light and Dark modes. |
| **NFR-03** | Security | Strict CORS allowlist, Helmet security headers, Express rate limiting on booking and API routes, parameterized Prisma queries, no stack traces or internal DB errors leaked in API responses, and `.env` secrets excluded from Git. |
| **NFR-04** | Performance | Next.js optimized images (`next/image`), minimal client JS, avoid heavy animation libraries, fast initial render on public marketing pages. |
| **NFR-05** | Maintainability | Clean, beginner-friendly JavaScript codebase (no over-engineered microservices), clear folder separation, and strict separation of development and test PostgreSQL databases. |
| **NFR-06** | Reliability | Atomic DB transactions for booking creation; idempotent retry behavior; decoupled email failure handling. |

---

## 6. Requirement Traceability Matrix (RTM)

| Requirement ID | Primary Doc Reference | Implementation Artifact / Component | Verification Method |
| :--- | :--- | :--- | :--- |
| **FR-01, FR-02** | [05-ui-ux-design-system.md](./05-ui-ux-design-system.md) | 9 Next.js App Router pages + shared Navbar/Footer | Browser functional inspection (Phase 7) |
| **FR-03** | [05-ui-ux-design-system.md](./05-ui-ux-design-system.md) | `globals.css` CSS tokens + ThemeProvider + ThemeToggle | Manual & browser theme persistence test |
| **FR-04, FR-05, FR-06** | [04-api-and-booking-flow.md](./04-api-and-booking-flow.md) | `/book` 3-step wizard components & state reducer | Browser E2E booking test |
| **FR-07** | [04-api-and-booking-flow.md](./04-api-and-booking-flow.md) | Client form validation + Backend Zod middleware | Jest unit + Supertest invalid payload tests |
| **FR-08, FR-09** | [03-database-design.md](./03-database-design.md) | Prisma `$transaction`, capacity guard, `idempotencyKey`, unique constraints | Supertest concurrency & duplicate POST tests |
| **FR-10, FR-12** | [04-api-and-booking-flow.md](./04-api-and-booking-flow.md) | `POST /api/bookings` + secure `GET /api/bookings/:reference` + `/booking/confirmation` | Supertest privacy/authz & confirmation flow tests |
| **FR-11** | [04-api-and-booking-flow.md](./04-api-and-booking-flow.md) | Nodemailer service + `emailStatus` column update | Jest mocked SMTP success & failure tests |
| **FR-13** | [05-ui-ux-design-system.md](./05-ui-ux-design-system.md) | Loading, empty, error, and success UI components | Browser testing with empty filters & simulated API error |
| **FR-14** | [05-ui-ux-design-system.md](./05-ui-ux-design-system.md) | Next.js `metadata` exports, `app/sitemap.js`, `app/robots.js` | HTML inspection + route checks for `/sitemap.xml` & `/robots.txt` |
| **NFR-01, NFR-02** | [05-ui-ux-design-system.md](./05-ui-ux-design-system.md) | Tailwind responsive grids + shadcn/ui Radix primitives + contrast tokens | Responsive viewport audit + keyboard-only navigation test |
| **NFR-03** | [02-technology-stack-and-architecture.md](./02-technology-stack-and-architecture.md) | `helmet`, `cors`, `express-rate-limit`, Zod, Prisma | Supertest rate-limit & error-shape tests |

---

## 7. Approved Planning Decisions (Phase 0 -> Phase 1)

1. **Repository Structure (Approved):** Single Git repository containing `frontend/`, `backend/`, and `docs/`.
2. **Confirmation Lookup Privacy (Approved):** `GET /api/bookings/:reference` requires a signed, expiring confirmation token sent in a secure request header (`X-Confirmation-Token`), never in URL query parameters, server logs, or browser history. The frontend stores the token transiently in `sessionStorage` after `POST /api/bookings` and sends it in the header when rendering `/booking/confirmation`.
3. **Contact Us Page Behavior (Approved):** `/contact` is informational only (studio locations, hours, phone, email, FAQ). No contact enquiry API will be created.
4. **Membership Plans Page (Approved):** `/memberships` is an informational comparison page with a "Book Now" CTA linking into `/book`.
5. **Trainer Selection in Step 2 (Approved):** `GROUP_CLASS` sessions have pre-assigned trainers displayed on the slot; `ONE_ON_ONE` (Personal Training) sessions allow trainer selection.
6. **Fictional Brand & Seed Data (Approved):** **FitCore Fitness** brand, 3 studios, 4 fitness program categories, 6 trainers, and rolling 14-day schedules.
7. **Scope Guardrails (Approved):** No online payments, customer authentication, admin dashboard, or additional contact enquiry API.
