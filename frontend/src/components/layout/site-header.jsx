"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import BrandLogo from "@/components/shared/brand-logo";
import Container from "@/components/shared/container";
import ThemeSwitcher from "@/components/theme/theme-switcher";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Programs", href: "/programs" },
  { label: "Memberships", href: "/memberships" },
  { label: "About Us", href: "/about" },
];

const SECONDARY_MOBILE_ITEMS = [
  { label: "Locations", href: "/locations" },
  { label: "Trainers", href: "/trainers" },
  { label: "Contact", href: "/contact" },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isRouteActive = (href) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-sm">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Container className="flex h-16 items-center justify-between gap-4">
        <BrandLogo />

        {/* Primary Desktop Navigation + Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <nav aria-label="Primary" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {NAV_ITEMS.map((item) => {
                const active = isRouteActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative inline-flex min-h-9 items-center px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        active
                          ? "font-semibold text-primary after:absolute after:inset-x-2.5 after:bottom-0.5 after:h-0.5 after:rounded-full after:bg-primary"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <ThemeSwitcher />

          <Button asChild className="hidden sm:inline-flex">
            <Link href="/booking">Book Now</Link>
          </Button>

          {/* Mobile Drawer Trigger */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Open navigation menu"
                data-testid="mobile-menu-trigger"
                className="min-h-9 min-w-9 md:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72 sm:w-80">
              <SheetHeader className="text-left">
                <SheetTitle>FitCore Navigation</SheetTitle>
                <SheetDescription>
                  Browse programs, studios, trainers, and session booking.
                </SheetDescription>
              </SheetHeader>

              <nav aria-label="Mobile" className="mt-4 space-y-4">
                <ul className="space-y-1">
                  {NAV_ITEMS.map((item) => {
                    const active = isRouteActive(item.href);
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          onClick={() => setMobileOpen(false)}
                          className={cn(
                            "flex min-h-10 items-center rounded-md border-l-2 px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            active
                              ? "border-primary bg-primary/5 font-semibold text-primary"
                              : "border-transparent text-foreground hover:bg-muted"
                          )}
                        >
                          {item.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>

                <Separator />

                <div>
                  <p className="px-3 pb-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Studios &amp; Support
                  </p>
                  <ul className="space-y-1">
                    {SECONDARY_MOBILE_ITEMS.map((item) => {
                      const active = isRouteActive(item.href);
                      return (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            aria-current={active ? "page" : undefined}
                            onClick={() => setMobileOpen(false)}
                            className={cn(
                              "flex min-h-9 items-center rounded-md border-l-2 px-3 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                              active
                                ? "border-primary font-semibold text-primary"
                                : "border-transparent text-muted-foreground hover:text-foreground"
                            )}
                          >
                            {item.label}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </nav>

              <div className="mt-6 border-t border-border pt-4">
                <Button
                  asChild
                  className="w-full"
                  onClick={() => setMobileOpen(false)}
                >
                  <Link href="/booking">Book Now</Link>
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </Container>
    </header>
  );
}
