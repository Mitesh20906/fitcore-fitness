import BrandLogo from "@/components/shared/brand-logo";
import Container from "@/components/shared/container";
import { Separator } from "@/components/ui/separator";

export default function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-card text-card-foreground">
      <Container className="py-10">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="space-y-3">
            <BrandLogo showTagline />
            <p className="max-w-xs text-sm text-muted-foreground">
              Strength gyms and mindful yoga studios built around consistent coaching and simple online session booking.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="font-heading text-sm font-semibold text-foreground">
              Studios (Fictional)
            </h2>
            <ul className="space-y-1.5 text-sm text-muted-foreground">
              <li>FitCore Downtown Flagship — Bengaluru</li>
              <li>FitCore Westside Yoga &amp; Mobility — Bengaluru</li>
              <li>FitCore Midtown Athletic Club — Bengaluru</li>
            </ul>
          </div>

          <div className="space-y-2">
            <h2 className="font-heading text-sm font-semibold text-foreground">
              Planned Public Sections
            </h2>
            <p className="text-sm text-muted-foreground">
              Programs, Locations, Trainers, Memberships, Contact (Phase 4), and 3-Step Online Booking (Phase 5).
            </p>
          </div>
        </div>

        <Separator className="my-6" />

        <div className="flex flex-col gap-2 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; 2026 FitCore Fitness. All rights reserved.</p>
          <p>Phase 3 — Design System &amp; Light/Dark Theme Foundation</p>
        </div>
      </Container>
    </footer>
  );
}
