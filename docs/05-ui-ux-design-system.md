# 05 — UI/UX Design System, Accessibility & SEO

**Project:** FitCore Fitness — Fitness Studio & Online Booking System  
**Phase:** Phase 0 (Planning)  

---

## 1. Visual Direction & Brand Identity

- **Brand:** FitCore Fitness
- **Tagline:** *Train Strong. Live Better.*
- **Logo:** Text-based **FitCore Fitness** mark paired with a Lucide `Dumbbell` icon badge (`src/components/shared/brand-logo.jsx`).
- **Tone:** Disciplined, welcoming, energetic yet calm (bridging strength gyms and yoga studios).
- **Layout Philosophy:** Clean editorial grids, generous whitespace, crisp typography, subtle borders, and purposeful orange accent color—avoiding heavy parallax, neon clutter, or distracting animations.

---

## 2. Design-Token Strategy (CSS Variables)

All colors, surfaces, borders, radii, spacing, and shadows are defined centrally as CSS custom properties in `frontend/src/styles/tokens.css`, imported into `frontend/src/app/globals.css`, and mapped to Tailwind CSS v4 (`@theme inline`) and `shadcn/ui` tokens. **Components use semantic token classes rather than hardcoded hex colors.**

### 2.1 Semantic Token Map (Verified in Phase 3)

| Token | Light Mode (`:root`) | Dark Mode (`.dark`) | Purpose |
| :--- | :--- | :--- | :--- |
| `--background` | `#F8FAFC` | `#111827` | Page canvas (`17.06:1` / `16.96:1` text contrast) |
| `--foreground` | `#0F172A` | `#F8FAFC` | Primary text |
| `--card` / `--popover` | `#FFFFFF` | `#1F2937` | Card, popover & dialog surfaces |
| `--card-foreground` | `#0F172A` | `#F8FAFC` | Card text (`14.03:1` in dark) |
| `--primary` | `#C2410C` | `#FB923C` | Brand primary CTAs & active accents (`5.18:1` / `7.84:1` button contrast) |
| `--primary-foreground` | `#FFFFFF` | `#111827` | Text on primary buttons |
| `--secondary` | `#E2E8F0` | `#374151` | Secondary buttons & chips |
| `--secondary-foreground` | `#0F172A` | `#F8FAFC` | Text on secondary surfaces |
| `--accent` / `--accent-foreground` | `#FFEDD5` / `#9A3412` | `#431407` / `#FED7AA` | Warm highlights & dropdown focus |
| `--muted` / `--muted-foreground` | `#F1F5F9` / `#475569` | `#1E293B` / `#CBD5E1` | Subtle surfaces & secondary copy (`7.58:1` / `9.89:1` on card) |
| `--border` | `#CBD5E1` | `#374151` | Card & section dividers |
| `--input` | `#64748B` | `#94A3B8` | High-contrast form control boundaries (`>= 3:1` non-text contrast) |
| `--ring` | `#C2410C` | `#FB923C` | Keyboard `:focus-visible` ring |
| `--success-surface` / `--success-foreground` | `#DCFCE7` / `#14532D` | `#052E16` / `#86EFAC` | Available & confirmed badges (`8.30:1` / `10.62:1`) |
| `--warning-surface` / `--warning-foreground` | `#FEF3C7` / `#78350F` | `#451A03` / `#FDE68A` | Low-spot warning badges (`8.15:1` / `12.03:1`) |
| `--destructive-surface` / `--destructive-foreground` | `#FEE2E2` / `#991B1B` | `#450A0A` / `#FCA5A5` | Error alerts & validation text (`6.80:1` / `8.51:1`) |
| `--disabled` / `--disabled-foreground` | `#E2E8F0` / `#64748B` | `#1F2937` / `#94A3B8` | Disabled controls |
| `--radius` | `0.625rem` (`10px`) | `0.625rem` (`10px`) | Base border radius |
| `--shadow-sm` / `--shadow-md` | Subtle slate shadows | Deeper dark shadows | Card & popover elevation |

---

## 3. Light, Dark & System Theme Implementation (Phase 3)

1. **No External Theme Dependency Needed:** Implemented directly with React's `useSyncExternalStore` in `frontend/src/components/theme/theme-provider.jsx` + `DropdownMenu` switcher (`frontend/src/components/theme/theme-switcher.jsx`) without adding `next-themes`, avoiding extra bundle weight and SSR/hydration mismatches.
2. **Supported Modes:** `"light"`, `"dark"`, and `"system"` (default when `localStorage.getItem("fitcore-theme")` is absent).
3. **FOUC Prevention:** Root `layout.js` includes `<meta name="color-scheme" content="light dark">` and a minimal inline blocking script before first paint that resolves the stored or OS scheme and applies `.dark`/`.light` on `<html>` + updates `<meta name="color-scheme">` prior to render.
4. **Live Sync:** Subscribes to `window.matchMedia("(prefers-color-scheme: dark)")` `change` events (when `"system"` is active) and `storage` events across tabs.

---

## 4. Typography, Spacing, Components & Phase 3 Verification

- **Fonts (`next/font/google`):** `Plus Jakarta Sans` (`--font-heading`), `Inter` (`--font-sans`), and `JetBrains Mono` (`--font-mono` for booking references).
- **Spacing & Breakpoints:** Container `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`; verified zero horizontal overflow across `375px` (Mobile), `768px` (Tablet), `1024px` (Laptop), and `1440px` (Desktop).
- **Installed `shadcn/ui` Components (`15`):** `Button`, `Card`, `Input`, `Label`, `Select`, `Textarea`, `Checkbox`, `RadioGroup`, `Badge`, `Alert`, `Skeleton`, `Separator`, `Dialog`, `Sheet`, `DropdownMenu`.
- **Shared Components (`8`):** `BrandLogo`, `ThemeSwitcher`, `Container`, `SectionHeading`, `LoadingState`, `EmptyState`, `ErrorState`, `SuccessState`, plus `SiteHeader` and `SiteFooter`.
- **Browser Evidence (`docs/evidence/phase-3/`):**
  - [light-desktop.png](./evidence/phase-3/light-desktop.png)
  - [dark-desktop.png](./evidence/phase-3/dark-desktop.png)
  - [mobile-375.png](./evidence/phase-3/mobile-375.png)
- **Phase 4 Public Website & Image Assets (`docs/evidence/phase-4/`):**
  - Activated all 7 public routes (`/`, `/about`, `/programs`, `/locations`, `/trainers`, `/memberships`, `/contact`) plus temporary `/booking` Phase 5 placeholder using reusable API client (`src/lib/api.js`), `useAsyncData` hook (`src/lib/use-async-data.js`), `ProgramCard`, `LocationCard`, `TrainerCard`, and `FaqSection`.
  - Local photography & illustrative trainer portraits stored under `frontend/public/images/` (zero external image URLs; all optimized via `next/image`).
  - Screenshots: [home-light.png](./evidence/phase-4/home-light.png), [home-dark.png](./evidence/phase-4/home-dark.png), [programs.png](./evidence/phase-4/programs.png), [locations.png](./evidence/phase-4/locations.png), [trainers.png](./evidence/phase-4/trainers.png), [memberships.png](./evidence/phase-4/memberships.png), [mobile-home.png](./evidence/phase-4/mobile-home.png).
- **Phase 5 Three-Step Booking Flow & Confirmation (`docs/evidence/phase-5/`):**
  - Implemented `BookingWizard`, `BookingStepper`, `BookingSummarySidebar`, `StepServiceSelection`, `StepScheduleSelection`, `StepDetailsReview` (`/booking`), and `BookingConfirmationView` (`/booking/confirmation`) using existing semantic design tokens, accessible `<fieldset>`/`<legend>` controls, step heading focus management, `aria-current="step"`, inline validation + focus-to-first-invalid-input, disabled full-slot cards, Light/Dark themes, and `375px` mobile layout.
  - Screenshots: [step1-service.png](./evidence/phase-5/step1-service.png), [unavailable-slot.png](./evidence/phase-5/unavailable-slot.png), [step2-schedule.png](./evidence/phase-5/step2-schedule.png), [step3-details-review.png](./evidence/phase-5/step3-details-review.png), [dark-mode-booking.png](./evidence/phase-5/dark-mode-booking.png), [mobile-booking.png](./evidence/phase-5/mobile-booking.png), [booking-confirmation.png](./evidence/phase-5/booking-confirmation.png).
- **Accessibility Notes:** Verified `0` console errors, `0` hydration errors, skip link, keyboard focus indicators, `Escape` dismissal on mobile `Sheet`, step-heading focus transitions, and semantic HTML landmarks (`header`, `nav`, `main`, `footer`).
- **Phase 7 Accessibility, Contrast, Media & UI Polish (`docs/evidence/phase-7/`):**
  - Replaced 6 reused/illustrative images with distinct studio photographs (`downtown-flagship.jpg`, `programs/strength.jpg`, `programs/cardio.jpg`, `programs/personal-training.jpg`, `locations/westside-yoga.jpg`) and `trainers/aarav-mehta.jpg` portrait, and compressed `hero-fitness.jpg`, `programs/yoga.jpg`, and `locations/midtown-athletic.jpg`. Preserved 5 trainer monogram cards honestly with `illustrative coach profile card` alt text due to `HTTP 429` image quota exhaustion.
  - Fixed `<dl>` DOM nesting in `BookingSummarySidebar` and `BookingConfirmationView` (raising Booking Lighthouse Accessibility from `93` to `100`), enlarged `Button` and footer link touch targets, added `@media (forced-colors: active)` `:focus-visible` outlines, and matched hero `aspect-[16/9]` with `fetchPriority="high"`.
  - Executed `18` standalone `axe-core` WCAG 2.2 AA scans (9 routes × Light/Dark via Chrome 158 CDP) with `0` violations, and verified all 9 routes achieved `100/100` Lighthouse Accessibility and `0` horizontal overflow at `375px`, `768px`, `1024px`, and `1440px`. Note: manual assistive-technology screen-reader testing (NVDA/JAWS/VoiceOver) remains out of scope for automated checks.
  - Evidence screenshots: [home-light.png](./evidence/phase-7/home-light.png), [home-dark.png](./evidence/phase-7/home-dark.png), [mobile-home.png](./evidence/phase-7/mobile-home.png), [programs.png](./evidence/phase-7/programs.png), [locations.png](./evidence/phase-7/locations.png), [trainers.png](./evidence/phase-7/trainers.png), [mobile-booking.png](./evidence/phase-7/mobile-booking.png), [booking-confirmation.png](./evidence/phase-7/booking-confirmation.png), [lighthouse-before-after.png](./evidence/phase-7/lighthouse-before-after.png), [accessibility-audit.png](./evidence/phase-7/accessibility-audit.png).
- **Phase 7 Final UI/UX Refinement (`docs/evidence/phase-7-refinement/`):**
  - Simplified primary desktop navigation to `Home | Programs | Memberships | About Us | Theme Icon | Book Now` with an accessible subtle orange bottom-bar underline highlight (`after:bg-primary`) instead of heavy active pills, compacted `ThemeSwitcher` to a clean icon trigger (`36x36`), and organized Locations, Trainers, Contact Us, and About Us cleanly in footer columns (with Trainers also highlighted on `/about` and mobile drawer).
  - Configured `devIndicators: false` in `frontend/next.config.mjs` (confirmed hidden in both Next.js dev and production builds).
  - Added compact catalog highlights (`3 Studios`, `4 Programs`, `6 Trainers`) in the hero, tightened Memberships to 3 cards with subtle Premium emphasis and a single primary CTA per card, applied uniform circular monogram avatar headers across all 6 `TrainerCard` components (preserving existing portrait files due to `HTTP 429` image quota reset `3h51m11s`), and removed leftover Phase copy from public UI.
  - Refinement screenshots: [home-light.png](./evidence/phase-7-refinement/home-light.png), [home-dark.png](./evidence/phase-7-refinement/home-dark.png), [programs.png](./evidence/phase-7-refinement/programs.png), [trainers.png](./evidence/phase-7-refinement/trainers.png), [memberships.png](./evidence/phase-7-refinement/memberships.png), [mobile-home.png](./evidence/phase-7-refinement/mobile-home.png), [booking.png](./evidence/phase-7-refinement/booking.png).

---

## 5. Public Website Page Inventory (9 Pages)

| Route | Page Name | Key Sections & Data Source |
| :--- | :--- | :--- |
| `/` | **Home** | Hero + "Book a Session" CTA, Featured Programs (4 categories), Studio Highlights, Trainer Preview, Membership Teaser, Final Booking CTA. |
| `/about` | **About Us** | Brand story, training philosophy (Strength + Mindful Recovery), studio standards, key stats (fictional). |
| `/programs` | **Fitness Programs** | Filterable program catalog (`All`, `Strength`, `Yoga`, `Cardio`, `Personal Training`) from `GET /api/programs`, with direct "Book Program" links into `/booking?program=...`. |
| `/locations` | **Gym & Studio Locations** | Studio cards from `GET /api/locations` with address, opening hours, amenities, and "Book at This Studio" CTA. |
| `/trainers` | **Trainers** | Filterable trainer roster (by studio location) from `GET /api/trainers` showing certifications, experience, and specialty. |
| `/memberships` | **Membership Plans** | Informational comparison of 3 fictional plans (Basic, Premium, Personal Training) + FAQ + "Book Now" CTA (no payment flow). |
| `/booking` | **Online Booking (3-Step Flow)** | Interactive accessible stepper: Step 1 (Service) -> Step 2 (Schedule & Trainer in IST) -> Step 3 (Guest Details & Review). |
| `/contact` | **Contact Us** | Informational studio directory, hours, phone/email channels, and studio FAQ (no contact enquiry API). |
| `/booking/confirmation` | **Booking Confirmation** | Reads reference/token from transient `sessionStorage`, fetches `GET /api/bookings/:reference` with `X-Confirmation-Token` header (never putting tokens or PII in URLs), displays reference badge, session summary, and `emailStatus` notice (`noindex, nofollow`). |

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
