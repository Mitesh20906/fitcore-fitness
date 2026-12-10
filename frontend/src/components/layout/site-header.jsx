"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu } from "lucide-react";
import BrandLogo from "@/components/shared/brand-logo";
import Container from "@/components/shared/container";
import ThemeSwitcher from "@/components/theme/theme-switcher";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export const PLANNED_NAV_ITEMS = [
  { label: "Home", href: "/", implemented: true },
  { label: "About", href: null, implemented: false, phase: "Phase 4" },
  { label: "Programs", href: null, implemented: false, phase: "Phase 4" },
  { label: "Locations", href: null, implemented: false, phase: "Phase 4" },
  { label: "Trainers", href: null, implemented: false, phase: "Phase 4" },
  { label: "Memberships", href: null, implemented: false, phase: "Phase 4" },
  { label: "Contact", href: null, implemented: false, phase: "Phase 4" },
];

export default function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-sm">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Container className="flex h-16 items-center justify-between gap-4">
        <BrandLogo />

        {/* Desktop Navigation */}
        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {PLANNED_NAV_ITEMS.map((item) => (
              <li key={item.label}>
                {item.implemented ? (
                  <Link
                    href={item.href}
                    aria-current="page"
                    className="inline-flex min-h-9 items-center rounded-md px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {item.label}
                  </Link>
                ) : (
                  <span
                    aria-disabled="true"
                    title={`${item.label} page scheduled for ${item.phase}`}
                    className="inline-flex min-h-9 cursor-not-allowed items-center rounded-md px-3 py-2 text-sm font-medium text-muted-foreground opacity-80"
                  >
                    {item.label}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </nav>

        {/* Actions + Mobile Drawer Trigger */}
        <div className="flex items-center gap-2">
          <ThemeSwitcher />

          <Button
            type="button"
            disabled
            aria-disabled="true"
            title="Online booking flow scheduled for Phase 5"
            className="hidden sm:inline-flex"
          >
            Book Now
          </Button>

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Open navigation menu"
                data-testid="mobile-menu-trigger"
                className="min-h-9 min-w-9 lg:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72 sm:w-80">
              <SheetHeader className="text-left">
                <SheetTitle>FitCore Navigation</SheetTitle>
                <SheetDescription>
                  Routes marked Phase 4/5 become active in upcoming milestones.
                </SheetDescription>
              </SheetHeader>

              <nav aria-label="Mobile" className="mt-4">
                <ul className="space-y-1">
                  {PLANNED_NAV_ITEMS.map((item) => (
                    <li key={item.label}>
                      {item.implemented ? (
                        <Link
                          href={item.href}
                          aria-current="page"
                          onClick={() => setMobileOpen(false)}
                          className="flex min-h-10 items-center justify-between rounded-md bg-muted px-3 py-2 text-sm font-semibold text-foreground"
                        >
                          <span>{item.label}</span>
                          <Badge variant="secondary">Active</Badge>
                        </Link>
                      ) : (
                        <div
                          aria-disabled="true"
                          className="flex min-h-10 items-center justify-between rounded-md px-3 py-2 text-sm text-muted-foreground"
                        >
                          <span>{item.label}</span>
                          <Badge variant="outline">{item.phase}</Badge>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </nav>

              <div className="mt-6 space-y-3 border-t border-border pt-4">
                <Button
                  type="button"
                  disabled
                  aria-disabled="true"
                  className="w-full"
                >
                  Book Now (Phase 5)
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </Container>
    </header>
  );
}
