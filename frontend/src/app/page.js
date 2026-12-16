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

export default function HomePage() {
  return (
    <div className="space-y-16 pb-16 md:space-y-24 md:pb-24">
      {/* Hero Section */}
      <section className="border-b border-border bg-card py-12 md:py-20">
        <Container>
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="space-y-6 lg:col-span-6">
              <Badge variant="secondary">Bengaluru Gyms &amp; Yoga Studios</Badge>
              <h1 className="font-heading text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
                Train Strong.{" "}
                <span className="text-primary">Live Better.</span>
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                FitCore Fitness brings coached barbell strength, breath-led yoga, metabolic conditioning, and 1-on-1 personal training together across three welcoming Bengaluru studios.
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

      {/* API-Driven Featured Programs, Trainers & Locations */}
      <Container className="space-y-20">
        <HomeCatalogSections />
      </Container>

      <Separator />

      {/* Why Choose FitCore */}
      <Container>
        <section className="space-y-8">
          <SectionHeading
            eyebrow="Why FitCore"
            title="Built Around Consistent Progress"
            description="Practical coaching, well-maintained training floors, and an integrated balance of strength and recovery."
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
      <section className="border-y border-border bg-card py-14 md:py-20">
        <Container className="space-y-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow="Memberships"
              title="Flexible Studio Membership Options"
              description="Enquiry-based membership plans tailored to single-studio training, all-club access, or 1-on-1 personal coaching."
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
                    ? "border-primary shadow-md"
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
                    {plan.features.slice(0, 3).map((feature) => (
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
                Start Training
              </p>
              <h2 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">
                Ready to reserve your next gym or yoga session?
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                Browse programs, choose a Bengaluru studio, or preview our upcoming 3-step booking flow.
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
                <Link href="/contact">Contact Studios</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </Container>
    </div>
  );
}
