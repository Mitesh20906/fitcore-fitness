# 05 — UI/UX Design System, Accessibility & SEO

**Project:** FitCore Fitness — Fitness Studio & Online Booking System  
**Phase:** Phase 0 (Planning)  

---

## 1. Visual Direction & Brand Identity

- **Brand:** FitCore Fitness
- **Tone:** Disciplined, welcoming, energetic yet calm (bridging strength training and yoga).
- **Layout Philosophy:** Clean editorial grids, generous whitespace, crisp typography, subtle borders, and purposeful accent color—avoiding heavy parallax, neon clutter, or distracting animations.

---

## 2. Design-Token Strategy (CSS Variables)

All colors, surfaces, borders, radii, and focus rings are defined centrally as CSS custom properties in `frontend/src/styles/tokens.css` (imported into `globals.css`) and mapped to Tailwind CSS and `shadcn/ui` theme tokens. **No hard-coded hex colors inside page components.**

### 2.1 Semantic Token Map

| Token | Light Mode (`:root`) | Dark Mode (`.dark`) | Purpose |
| :--- | :--- | :--- | :--- |
| `--background` | `#F8FAFC` (Crisp Off-White) | `#0B0F14` (Deep Slate Charcoal) | Page canvas |
| `--foreground` | `#0F172A` (Slate 900) | `#F1F5F9` (Slate 100) | Primary text |
| `--card` | `#FFFFFF` | `#121821` | Card & form surfaces |
| `--card-foreground` | `#0F172A` | `#F1F5F9` | Card text |
| `--muted` | `#F1F5F9` | `#1E293B` | Subtle secondary surfaces / skeletons |
| `--muted-foreground` | `#475569` | `#94A3B8` | Helper text & metadata (`>= 4.5:1` contrast) |
| `--primary` | `#0F766E` (Deep Athletic Teal) | `#14B8A6` (Bright Teal) | Primary CTAs & active step indicators |
| `--primary-foreground` | `#FFFFFF` | `#042F2E` | Text on primary buttons |
| `--secondary` | `#E2E8F0` | `#1E293B` | Secondary buttons & filter chips |
| `--accent` | `#EA580C` (Warm Amber/Energy Accent) | `#FB923C` | Highlights & promotional badges |
| `--destructive` | `#DC2626` | `#EF4444` | Form errors & unavailable/alert states |
| `--success` | `#15803D` | `#22C55E` | Booking confirmed & available badges |
| `--border` | `#CBD5E1` | `#263244` | Card & input borders |
| `--ring` | `#0F766E` | `#2DD4BF` | Keyboard focus indicator ring |
| `--radius` | `0.625rem` (`10px`) | `0.625rem` (`10px`) | Consistent border radius |

> Note: Exact contrast ratios will be verified in Phase 3 & Phase 7 using contrast checks to ensure `>= 4.5:1` for normal text and `>= 3:1` for large text and interactive borders in both modes.

---

## 3. Light & Dark Theme Persistence Strategy

1. **Class-Based Toggling:** Tailwind configured with `darkMode: "class"` toggling `.dark` on `<html>`.
2. **Persistence:** Selected theme (`"light"` or `"dark"`) stored in `localStorage` under key `fitcore-theme`.
3. **Default Behavior:** On first visit (no saved preference), respect `window.matchMedia("(prefers-color-scheme: dark)")`, defaulting to `"light"` if unavailable.
4. **No-Flash Hydration:** A tiny inline blocking script in root `layout.js` reads `fitcore-theme` before first paint so dark-mode users never see a bright white flash on reload.
5. **Accessible Toggle:** Header includes a `<button>` with `aria-label` announcing current/target mode (e.g., `"Switch to dark mode"`).

---

## 4. Typography, Spacing & Component Rules

- **Fonts:** `Plus Jakarta Sans` (headings/UI) and `Inter` (body copy) loaded via `next/font/google` for zero layout shift.
- **Type Scale:** Clear hierarchy (`h1` `2.25rem–3rem`, `h2` `1.75rem–2.25rem`, `h3` `1.25rem`, `body` `1rem` / `16px` minimum).
- **Spacing:** Consistent `4px`/`8px` Tailwind scale; section vertical padding `py-12 md:py-20`; max container width `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`.
- **UI Components (`shadcn/ui`):** `Button`, `Card`, `Badge`, `Input`, `Label`, `Select`, `RadioGroup`, `Alert`, `Skeleton`, `Separator`, `Sheet` (accessible mobile navigation drawer).

---

## 5. Public Website Page Inventory (9 Pages)

| Route | Page Name | Key Sections & Data Source |
| :--- | :--- | :--- |
| `/` | **Home** | Hero + "Book a Session" CTA, Featured Programs (4 categories), Studio Highlights, Trainer Preview, Membership Teaser, Final Booking CTA. |
| `/about` | **About Us** | Brand story, training philosophy (Strength + Mindful Recovery), studio standards, key stats (fictional). |
| `/programs` | **Fitness Programs** | Filterable program catalog (`All`, `Strength`, `Yoga`, `Cardio`, `Personal Training`) from `GET /api/programs`, with direct "Book This Program" links into `/book?program=...`. |
| `/locations` | **Gym & Studio Locations** | Studio cards from `GET /api/locations` with address, opening hours, amenities, and "Book at This Studio" CTA. |
| `/trainers` | **Trainers** | Filterable trainer roster (by studio location) from `GET /api/trainers` showing certifications, experience, and specialty. |
| `/memberships` | **Membership Plans** | Informational comparison of 3 fictional plans (Essential Studio, All-Access Strength & Yoga, Personal Coaching Pass) + FAQ + "Book Now" CTA (no payment flow). |
| `/book` | **Online Booking (3-Step Flow)** | Interactive accessible stepper: Step 1 (Service) -> Step 2 (Schedule) -> Step 3 (Personal Details & Review). |
| `/contact` | **Contact Us** | Informational studio directory, hours, phone/email channels, and studio FAQ (no contact enquiry API). |
| `/booking/confirmation` | **Booking Confirmation** | Reads reference/token from transient `sessionStorage`, fetches `GET /api/bookings/:reference` with `X-Confirmation-Token` header (never putting tokens or PII in URLs), displays reference badge, session summary, and email delivery notice (`noindex, nofollow`). |

---

## 6. UI State Standards (Loading, Empty, Error, Success)

Every data-driven component and booking step must implement all 4 UI states:

- **Loading:** Skeleton cards (`<Skeleton />`) matching final card layout to prevent layout shift (CLS); disabled submit button with spinner + `"Confirming..."` label during `POST /api/bookings`.
- **Empty:** Helpful message + reset/action button (e.g., *"No open slots found for this date. Try selecting tomorrow or switching to another studio."*).
- **Error:** Accessible `role="alert"` banner with human-readable message and a **"Try Again"** button (never raw stack traces or generic browser alerts).
- **Success:** Clear confirmation state with high-contrast badge, copyable booking reference, and explicit email status indicator.

---

## 7. Accessibility (WCAG 2.1 AA) Checklist

- [ ] Single `<h1>` per page; logical heading hierarchy (`h1` -> `h2` -> `h3`) without skipped levels.
- [ ] Semantic landmarks: `<header>`, `<nav aria-label="Main navigation">`, `<main id="main-content">`, `<footer>`.
- [ ] "Skip to main content" link visible on keyboard focus.
- [ ] Every form input has an explicit `<label htmlFor="...">`; radio groups and steppers use proper `fieldset`/`legend` or `aria-labelledby`.
- [ ] Validation errors use `aria-invalid="true"` and `aria-describedby` pointing to the field error message, plus `aria-live="polite"` summary when step validation fails.
- [ ] Full keyboard navigation (`Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape` on mobile drawer/selects).
- [ ] Visible focus ring (`focus-visible:ring-2 focus-visible:ring-ring`) on all interactive controls.
- [ ] Decorative icons use `aria-hidden="true"`; meaningful images have descriptive `alt` text.
- [ ] Respect `prefers-reduced-motion: reduce`.

---

## 8. SEO Checklist

- [ ] Page-specific `title` (template: `%s | FitCore Fitness`) and concise `description` (`140–160` chars) via Next.js Metadata API.
- [ ] Open Graph tags (`og:title`, `og:description`, `og:type`, `og:url`, `og:site_name`, `og:image`) and Twitter summary card metadata.
- [ ] Canonical URLs configured via `metadataBase` + `alternates.canonical` on every public page.
- [ ] Dynamic `frontend/src/app/sitemap.js` generating `/sitemap.xml` for all indexable public routes (`/`, `/about`, `/programs`, `/locations`, `/trainers`, `/memberships`, `/book`, `/contact`).
- [ ] `frontend/src/app/robots.js` generating `/robots.txt` allowing public pages, disallowing `/booking/confirmation` and `/api/`, and referencing the sitemap URL.
- [ ] `/booking/confirmation` explicitly sets `robots: { index: false, follow: false }` so private confirmation screens are never indexed.
- [ ] `next/image` used for all photographs/illustrations with explicit dimensions/aspect ratios to protect Core Web Vitals (LCP & CLS).
