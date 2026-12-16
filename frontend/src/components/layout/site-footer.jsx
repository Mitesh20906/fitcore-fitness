import Link from "next/link";
import BrandLogo from "@/components/shared/brand-logo";
import Container from "@/components/shared/container";
import { Separator } from "@/components/ui/separator";
import { BRAND } from "@/lib/constants";

const FOOTER_LINKS = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Fitness Programs", href: "/programs" },
  { label: "Studio Locations", href: "/locations" },
  { label: "Trainers", href: "/trainers" },
  { label: "Membership Plans", href: "/memberships" },
  { label: "Contact Us", href: "/contact" },
  { label: "Book a Session", href: "/booking" },
];

export default function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-card text-card-foreground">
      <Container className="py-12">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="space-y-3 md:col-span-4">
            <BrandLogo showTagline />
            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
              Modern strength gyms and mindful yoga studios built around attentive coaching and straightforward online session booking.
            </p>
          </div>

          <div className="space-y-3 md:col-span-4">
            <h2 className="font-heading text-sm font-semibold text-foreground">
              Explore FitCore
            </h2>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
              {FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-7 items-center rounded-sm text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3 md:col-span-4">
            <h2 className="font-heading text-sm font-semibold text-foreground">
              Bengaluru Studios (Sample)
            </h2>
            <ul className="space-y-1.5 text-sm text-muted-foreground">
              <li>FitCore Downtown Flagship — MG Road</li>
              <li>FitCore Westside Yoga &amp; Mobility — Indiranagar</li>
              <li>FitCore Midtown Athletic Club — Koramangala</li>
            </ul>
            <div className="pt-1 text-sm text-muted-foreground">
              <p>{BRAND.hoursSummary}</p>
              <p className="mt-1">
                Enquiries:{" "}
                <Link
                  href="/contact"
                  className="font-medium text-primary underline-offset-4 hover:underline"
                >
                  {BRAND.email}
                </Link>
              </p>
            </div>
          </div>
        </div>

        <Separator className="my-8" />

        <div className="flex flex-col gap-2 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; 2026 FitCore Fitness. Fictional brand created for internship demonstration.</p>
          <p>Train Strong. Live Better.</p>
        </div>
      </Container>
    </footer>
  );
}
