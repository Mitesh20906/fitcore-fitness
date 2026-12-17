# FitCore Fitness — Project Documentation Index

**Project:** FitCore Fitness — Fitness Studio & Online Booking System (Internship Task 2)  
**Phase:** Final Functional Audit & Production Readiness (Complete — Pending Phase 8)  
**Status:** Production-Ready (Code & DB); Pending Hosting & Live SMTP Credentials  
**Last Updated:** 2026-12-17  

---

## 1. Purpose of This Documentation

This `docs/` folder contains the complete Phase 0 planning, architecture, database, API, UI/UX, testing, and delivery blueprint for **FitCore Fitness**, a responsive, accessible public website and 3-step online booking application built for a fictional chain of gyms and yoga studios.

All documents follow the Internship Task 2 requirements and are designed to guide Phase 1 through Phase 9 without scope creep or unnecessary architectural complexity.

---

## 2. Document Map

| Document | Title | Contents Summary |
| :--- | :--- | :--- |
| [01-project-overview-and-prd.md](./01-project-overview-and-prd.md) | Project Overview & PRD | Client background, goals, functional & non-functional requirements, scope & exclusions, Requirement Traceability Matrix (RTM), assumptions, and pending approvals. |
| [02-technology-stack-and-architecture.md](./02-technology-stack-and-architecture.md) | Technology Stack & System Architecture | Stack choices & rationale, workspace/repo layout, Mermaid system architecture diagram, security & privacy architecture, environment variable plan, and local tooling notes. |
| [03-database-design.md](./03-database-design.md) | Database Design | PostgreSQL & Prisma schema design, tables, columns, relationships, Mermaid ER diagram, constraints against overbooking/duplicates, indexing, seeding, and dev/test DB separation. |
| [04-api-and-booking-flow.md](./04-api-and-booking-flow.md) | API Specification & Booking Flow | REST API endpoints, Zod validation rules, 3-step booking workflow diagram, transaction-safe booking & idempotency strategy, Nodemailer confirmation email workflow, rate limiting, and privacy rules. |
| [05-ui-ux-design-system.md](./05-ui-ux-design-system.md) | UI/UX & Design System | Brand identity, CSS-variable design tokens, light/dark theme persistence, page inventory (9 pages), state handling, WCAG 2.1 AA accessibility checklist, and SEO checklist. |
| [06-roadmap-testing-and-deployment.md](./06-roadmap-testing-and-deployment.md) | Roadmap, Testing & Deployment | Jest/Supertest & browser testing strategy, hosting evaluation plan (deferred to Phase 8), Phase 0–9 implementation checklist, risks, Phase 1 plan, and final submission checklist. |
| [07-phase-7-testing-and-quality-report.md](./07-phase-7-testing-and-quality-report.md) | Phase 7 Quality Report | Image replacement & compression summary, Lighthouse before-and-after benchmarks, standalone `axe-core` WCAG 2.2 AA results, security hardenings, `npm audit` breakdown, `26/26` Jest coverage, E2E/SEO checks, and Phase 8 readiness checklist. |
| [08-final-audit-and-production-readiness.md](./08-final-audit-and-production-readiness.md) | Final Audit & Production Readiness | Requirements traceability, independent audit fixes (self-healing 14-day schedule maintenance, `300` req/15m rate limit, fail-closed API URL, SMTP timeouts/465 SSL, CORS allowlist, Step 2 chip labels, `320px` layout), Chrome/Edge `320px–1440px` results, and `30/30` Jest verification. |

---

## 3. Quick Project Snapshot

- **Brand:** FitCore Fitness (fictional chain of modern strength gyms and mindful yoga studios).
- **Frontend:** Next.js (App Router, JavaScript), Tailwind CSS, shadcn/ui, Lucide Icons.
- **Backend:** Node.js, Express.js, Zod validation, Nodemailer.
- **Database:** PostgreSQL with Prisma ORM (separate dev and test databases).
- **Core Deliverable:** 9-page responsive public website with light/dark theme + 3-step validated online booking flow + unique booking reference + confirmation page + confirmation email trigger + SEO (`sitemap.xml`, `robots.txt`, Open Graph, canonical URLs).
- **Explicit Exclusions:** No online payments, no customer login/authentication, and no admin dashboard.

---

## 4. Approval Gate

> [!IMPORTANT]
> **Phase 0 Gate:** No application code, package installations, database creation, or GitHub setup will begin until the user reviews these planning documents and approves the open decisions listed in [01-project-overview-and-prd.md](./01-project-overview-and-prd.md#7-assumptions--decisions-requiring-approval).
