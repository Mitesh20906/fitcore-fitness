"use client";

import { useState } from "react";
import { Calendar, Clock, MapPin } from "lucide-react";
import { useTheme } from "@/components/theme/theme-provider";
import Container from "@/components/shared/container";
import SectionHeading from "@/components/shared/section-heading";
import LoadingState from "@/components/shared/loading-state";
import EmptyState from "@/components/shared/empty-state";
import ErrorState from "@/components/shared/error-state";
import SuccessState from "@/components/shared/success-state";
import HealthStatus from "@/components/health-status";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";

const COLOR_TOKENS = [
  { name: "Background", token: "--background", swatchClass: "bg-background border-border" },
  { name: "Card Surface", token: "--card", swatchClass: "bg-card border-border" },
  { name: "Primary", token: "--primary", swatchClass: "bg-primary border-primary" },
  { name: "Secondary", token: "--secondary", swatchClass: "bg-secondary border-border" },
  { name: "Accent", token: "--accent", swatchClass: "bg-accent border-border" },
  { name: "Muted", token: "--muted", swatchClass: "bg-muted border-border" },
  { name: "Success", token: "--success-surface", swatchClass: "bg-success-surface border-success-border" },
  { name: "Warning", token: "--warning-surface", swatchClass: "bg-warning-surface border-warning-border" },
  { name: "Destructive", token: "--destructive-surface", swatchClass: "bg-destructive-surface border-destructive-border" },
];

export default function DesignSystemPreview() {
  const { theme, resolvedTheme, mounted } = useTheme();
  const [sessionType, setSessionType] = useState("group");
  const [studio, setStudio] = useState("downtown");
  const [agreed, setAgreed] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [emptyResetCount, setEmptyResetCount] = useState(0);
  const [retryCount, setRetryCount] = useState(0);

  return (
    <div className="space-y-12 py-10 md:py-14">
      {/* 1. Hero / Brand Identity & Connectivity */}
      <Container>
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          <div className="space-y-4 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <Badge>Phase 3 — Temporary Preview</Badge>
              <Badge variant="outline">
                Active Theme:{" "}
                {mounted ? `${theme} (${resolvedTheme})` : "loading..."}
              </Badge>
            </div>
            <h1 className="font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              FitCore Fitness Design System
            </h1>
            <p className="text-lg font-medium text-primary">
              Train Strong. Live Better.
            </p>
            <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
              Centralized CSS-variable tokens, accessible Light/Dark/System theme switching, reusable shadcn/ui primitives, and responsive layout foundations. This temporary preview will be replaced by the public pages in Phase 4 and excluded from production sitemaps.
            </p>
          </div>

          <div className="lg:col-span-5">
            <HealthStatus />
          </div>
        </div>
      </Container>

      <Separator />

      {/* 2. Color Tokens & Typography */}
      <Container className="space-y-10">
        <section className="space-y-6">
          <SectionHeading
            eyebrow="Design Tokens"
            title="Color Palette & Semantic Surfaces"
            description="Every surface, border, and semantic state resolves from CSS custom properties in tokens.css with Light and Dark overrides."
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {COLOR_TOKENS.map((item) => (
              <Card key={item.name} className="shadow-sm">
                <CardContent className="flex items-center gap-4 p-4">
                  <div
                    aria-hidden="true"
                    className={`h-12 w-12 shrink-0 rounded-lg border ${item.swatchClass}`}
                  />
                  <div className="min-w-0">
                    <p className="font-heading text-sm font-semibold text-foreground">
                      {item.name}
                    </p>
                    <p className="truncate font-mono text-xs text-muted-foreground">
                      {item.token}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section className="space-y-6">
          <SectionHeading
            eyebrow="Typography"
            title="Heading & Body Scale"
            description="Plus Jakarta Sans for headings, Inter for readable body copy, and JetBrains Mono for booking references."
          />
          <Card>
            <CardContent className="space-y-4 p-6">
              <div>
                <p className="font-mono text-xs text-muted-foreground">H1 / Display</p>
                <p className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
                  Strength &amp; Mindful Conditioning
                </p>
              </div>
              <div>
                <p className="font-mono text-xs text-muted-foreground">H2 / Section Title</p>
                <h2 className="font-heading text-2xl font-bold tracking-tight">
                  Built for Every Training Goal
                </h2>
              </div>
              <div>
                <p className="font-mono text-xs text-muted-foreground">H3 / Card Title</p>
                <h3 className="font-heading text-xl font-semibold">
                  Barbell Strength Foundations
                </h3>
              </div>
              <div>
                <p className="font-mono text-xs text-muted-foreground">Body &amp; Monospace Reference</p>
                <p className="text-base leading-relaxed text-muted-foreground">
                  Consistent coaching across Downtown, Westside, and Midtown studios. Sample booking reference:{" "}
                  <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-sm text-foreground">
                    FC-20261210-A7K2
                  </code>
                </p>
              </div>
            </CardContent>
          </Card>
        </section>
      </Container>

      <Separator />

      {/* 3. Buttons, Badges, Cards & Dialog */}
      <Container className="space-y-8">
        <SectionHeading
          eyebrow="Components"
          title="Buttons, Badges, Cards & Dialogs"
          description="Consistent focus indicators, accessible contrast, and touch-friendly controls across themes."
        />

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Button Variants &amp; Modal Trigger</CardTitle>
              <CardDescription>
                Primary, secondary, outline, ghost, destructive, link, and disabled states.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-3">
                <Button type="button">Primary CTA</Button>
                <Button type="button" variant="secondary">
                  Secondary
                </Button>
                <Button type="button" variant="outline">
                  Outline
                </Button>
                <Button type="button" variant="ghost">
                  Ghost
                </Button>
                <Button type="button" variant="destructive">
                  Destructive
                </Button>
                <Button type="button" variant="link">
                  Link Action
                </Button>
                <Button type="button" disabled>
                  Disabled
                </Button>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <Badge>Default</Badge>
                <Badge variant="secondary">Secondary</Badge>
                <Badge variant="outline">Outline</Badge>
                <Badge variant="success">Available (6 spots)</Badge>
                <Badge variant="warning">2 spots left</Badge>
                <Badge variant="destructive">Fully Booked</Badge>
              </div>
            </CardContent>
            <CardFooter className="border-t border-border pt-4">
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button type="button" variant="outline">
                    Open Accessible Dialog
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Studio Booking Policy Preview</DialogTitle>
                    <DialogDescription>
                      Arrive 10 minutes before your scheduled session with indoor athletic footwear and a water bottle.
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter>
                    <Button type="button" onClick={() => setDialogOpen(false)}>
                      Got It
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardFooter>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <Badge variant="success">Available</Badge>
                <span className="font-mono text-xs text-muted-foreground">
                  GROUP CLASS
                </span>
              </div>
              <CardTitle className="pt-1">Vinyasa Flow &amp; Mobility Yoga</CardTitle>
              <CardDescription>
                Breath-led dynamic flow tailored for flexibility, posture, and active recovery.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
                <span>FitCore Westside Yoga &amp; Mobility</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-primary" aria-hidden="true" />
                <span>Tomorrow &middot; 60 minutes</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary" aria-hidden="true" />
                <span>07:30 – 08:30 IST &middot; 8 spots remaining</span>
              </div>
            </CardContent>
            <CardFooter className="justify-between border-t border-border pt-4">
              <span className="text-sm font-medium text-foreground">
                Instructor: Ananya Iyer
              </span>
              <Button type="button" size="sm" disabled>
                Book (Phase 5)
              </Button>
            </CardFooter>
          </Card>
        </div>
      </Container>

      <Separator />

      {/* 4. Form Controls & Accessible Validation */}
      <Container className="space-y-6">
        <SectionHeading
          eyebrow="Forms & Validation"
          title="Accessible Form Controls"
          description="Explicit label associations, aria-invalid and aria-describedby error messaging, high-contrast input borders, and keyboard-operable controls."
        />

        <Card>
          <CardContent className="grid gap-6 p-6 md:grid-cols-2">
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="preview-name">Full Name</Label>
                <Input
                  id="preview-name"
                  type="text"
                  defaultValue="Riya Sharma"
                  placeholder="Enter your full name"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="preview-email-error">Email Address (Validation Example)</Label>
                <Input
                  id="preview-email-error"
                  type="email"
                  defaultValue="riya.sharma@"
                  aria-invalid="true"
                  aria-describedby="preview-email-error-msg"
                />
                <p
                  id="preview-email-error-msg"
                  role="alert"
                  className="text-xs font-medium text-destructive-foreground"
                >
                  Enter a valid email address (for example, name@example.com).
                </p>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="preview-studio-select">Preferred Studio</Label>
                <Select value={studio} onValueChange={setStudio}>
                  <SelectTrigger id="preview-studio-select" className="w-full">
                    <SelectValue placeholder="Choose a FitCore studio" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="downtown">FitCore Downtown Flagship</SelectItem>
                    <SelectItem value="westside">FitCore Westside Yoga &amp; Mobility</SelectItem>
                    <SelectItem value="midtown">FitCore Midtown Athletic Club</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="preview-disabled">Disabled Field</Label>
                <Input
                  id="preview-disabled"
                  type="text"
                  value="Auto-assigned studio trainer"
                  disabled
                  readOnly
                />
              </div>
            </div>

            <div className="space-y-5">
              <fieldset className="space-y-2.5">
                <legend className="text-sm font-medium text-foreground">
                  Session Format
                </legend>
                <RadioGroup value={sessionType} onValueChange={setSessionType}>
                  <div className="flex items-center gap-2.5">
                    <RadioGroupItem value="group" id="fmt-group" />
                    <Label htmlFor="fmt-group">Group Class (up to 16 members)</Label>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <RadioGroupItem value="one-on-one" id="fmt-1on1" />
                    <Label htmlFor="fmt-1on1">1-on-1 Personal Coaching</Label>
                  </div>
                </RadioGroup>
              </fieldset>

              <div className="space-y-1.5">
                <Label htmlFor="preview-notes">Training Goals (Optional)</Label>
                <Textarea
                  id="preview-notes"
                  placeholder="Share mobility focus, barbell experience, or schedule preferences..."
                />
              </div>

              <div className="flex items-start gap-2.5">
                <Checkbox
                  id="preview-consent"
                  checked={agreed}
                  onCheckedChange={(checked) => setAgreed(Boolean(checked))}
                />
                <Label htmlFor="preview-consent" className="leading-snug">
                  I agree to studio safety guidelines and booking confirmation notices.
                </Label>
              </div>
            </div>
          </CardContent>
        </Card>
      </Container>

      <Separator />

      {/* 5. UI States: Loading, Empty, Error, Success */}
      <Container className="space-y-8">
        <SectionHeading
          eyebrow="UI State Patterns"
          title="Loading, Empty, Error & Success States"
          description="Standardized feedback components for Phase 4 catalog views and Phase 5 booking flows."
        />

        <div className="space-y-4">
          <h3 className="font-heading text-base font-semibold">Loading Skeletons</h3>
          <LoadingState cards={3} label="Loading sample studio cards" />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <h3 className="font-heading text-base font-semibold">Empty State</h3>
            <EmptyState
              title="No open slots for selected date"
              description={`Try choosing tomorrow or switching studio locations. (Resets clicked: ${emptyResetCount})`}
              actionLabel="Reset Filters"
              onAction={() => setEmptyResetCount((c) => c + 1)}
            />
          </div>

          <div className="space-y-4">
            <h3 className="font-heading text-base font-semibold">Error &amp; Success States</h3>
            <ErrorState
              title="Unable to reserve time slot"
              message={`That session just filled up. Please choose another available slot. (Retries: ${retryCount})`}
              onRetry={() => setRetryCount((c) => c + 1)}
            />
            <SuccessState
              title="Booking Confirmed — FC-20261210-A7K2"
              message="Your spot is reserved for Barbell Strength Foundations tomorrow at 07:00 IST."
              action={<Badge variant="success">Confirmed</Badge>}
            />
          </div>
        </div>
      </Container>
    </div>
  );
}
