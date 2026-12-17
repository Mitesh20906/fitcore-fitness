import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Dumbbell, HeartHandshake, MapPin, CalendarCheck2 } from "lucide-react";
import Container from "@/components/shared/container";
import SectionHeading from "@/components/shared/section-heading";
import FaqSection from "@/components/shared/faq-section";
import HomeCatalogSections from "@/components/home/home-catalog-sections";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { FAQS, MEMBERSHIP_PLANS, WHY_CHOOSE_FITCORE } from "@/lib/constants";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  absoluteTitle: "FitCore Fitness — Train Strong. Live Better.",
  description:
    "Modern strength gyms and yoga studios in Bengaluru. Explore programs, coaches, studio locations, and membership options at FitCore Fitness.",
  path: "/",
  image: "/images/hero-fitness.jpg",
  imageAlt: "FitCore Fitness strength training and yoga studio interior",
});

const WHY_ICONS = [Dumbbell, HeartHandshake, MapPin, CalendarCheck2];

const STUDIO_HIGHLIGHTS = [
  { count: "3 Studios", label: "Across Bengaluru", href: "/locations" },
  { count: "4 Programs", label: "Strength, Yoga, Cardio & 1-on-1", href: "/programs" },
  { count: "6 Trainers", label: "Certified Coaches", href: "/trainers" },
];

export default function HomePage() {
  return (
    <div className="space-y-14 pb-16 md:space-y-20 md:pb-20">
      {/* Hero Section */}
      <section className="border-b border-border bg-card py-10 md:py-16">
        <Container>
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="space-y-5 lg:col-span-6">
              <p className="text-xs font-semibold tracking-wider text-primary uppercase">
                Bengaluru Gyms &amp; Yoga Studios
              </p>
              <h1 className="font-heading text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
                Train Strong.{" "}
                <span className="text-primary">Live Better.</span>
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Coached barbell strength, mindful yoga, interval conditioning, and 1-on-1 personal training—ready to book online with live studio slots.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Button asChild size="lg">
                  <Link href="/booking">
                    Book a Session
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link href="/programs">Explore Programs</Link>
                </Button>
              </div>

              {/* Compact Catalog Highlights */}
              <div className="grid grid-cols-1 gap-2.5 border-t border-border pt-5 min-[360px]:grid-cols-3 sm:gap-3">
                {STUDIO_HIGHLIGHTS.map((item) => (
                  <Link
                    key={item.count}
                    href={item.href}
                    className="group rounded-lg border border-border/70 bg-background/60 p-3 transition-colors hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <p className="font-heading text-base font-bold text-foreground group-hover:text-primary sm:text-lg">
                      {item.count}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {item.label}
                    </p>
                  </Link>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-border bg-muted shadow-md">
                <Image
                  src="/images/hero-fitness.jpg"
                  alt="FitCore Fitness strength and conditioning studio with squat racks and natural daylight"
                  fill
                  priority
                  fetchPriority="high"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Featured Programs, Coaches & Studios */}
      <Container className="space-y-16">
        <HomeCatalogSections />
      </Container>

      <Separator />

      {/* Why Choose FitCore */}
      <Container>
        <section className="space-y-8">
          <SectionHeading
            eyebrow="Why FitCore"
            title="Built Around Steady Progress"
            description="Attentive coaching, clean equipment, and balanced strength and recovery sessions."
          />

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_CHOOSE_FITCORE.map((item, idx) => {
              const Icon = WHY_ICONS[idx % WHY_ICONS.length];
              return (
                <Card key={item.title} className="shadow-sm">
                  <CardHeader className="space-y-3 pb-2">
                    <div
                      aria-hidden="true"
                      className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-accent-foreground"
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <CardTitle className="font-heading text-base font-bold leading-snug">
                      {item.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>
      </Container>

      {/* Membership Introduction */}
      <section className="border-y border-border bg-card py-12 md:py-16">
        <Container className="space-y-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow="Memberships"
              title="Flexible Membership Options"
              description="Compare single-studio access, all-club memberships, or 1-on-1 coaching with enquiry-based studio pricing."
            />
            <Button asChild variant="outline" className="w-fit shrink-0">
              <Link href="/memberships">
                Compare Plans
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {MEMBERSHIP_PLANS.map((plan) => (
              <Card
                key={plan.slug}
                className={
                  plan.highlighted
                    ? "border-primary/70 ring-1 ring-primary/20 shadow-md"
                    : "shadow-sm"
                }
              >
                <CardHeader className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant={plan.highlighted ? "default" : "secondary"}>
                      {plan.badge}
                    </Badge>
                    <span className="text-xs font-medium text-muted-foreground">
                      {plan.subtitle}
                    </span>
                  </div>
                  <CardTitle className="font-heading text-xl font-bold">
                    {plan.name}
                  </CardTitle>
                  <p className="text-sm font-semibold text-primary">
                    {plan.pricingNote}
                  </p>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    {plan.description}
                  </p>
                  <ul className="space-y-1.5 text-sm">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                          aria-hidden="true"
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      {/* Frequently Asked Questions */}
      <Container className="space-y-8">
        <SectionHeading
          eyebrow="FAQ"
          title="Frequently Asked Questions"
          description="Quick answers about session formats, first visits, and studio enquiries."
        />
        <FaqSection items={FAQS} />
      </Container>

      {/* Final Booking CTA */}
      <Container>
        <Card className="border-primary/40 bg-card shadow-md">
          <CardContent className="flex flex-col items-start justify-between gap-6 p-8 md:flex-row md:items-center md:p-10">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold tracking-wider text-primary uppercase">
                Online Session Booking
              </p>
              <h2 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">
                Ready to reserve your next gym or yoga session?
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                Pick a program, choose one of our three Bengaluru studios, and confirm your spot in three quick steps.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/booking">
                  Book Now
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/locations">Explore Studios</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </Container>
    </div>
  );
}
