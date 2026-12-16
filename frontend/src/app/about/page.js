import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Compass, Target } from "lucide-react";
import Container from "@/components/shared/container";
import SectionHeading from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "About Us",
  description:
    "Learn about FitCore Fitness mission, training philosophy, gym and yoga facilities, and core studio values.",
  path: "/about",
  image: "/images/programs/yoga.jpg",
  imageAlt: "Mindful mobility and strength spaces inside FitCore Fitness",
});

const BRAND_VALUES = [
  {
    title: "Evidence-Led Coaching",
    description:
      "Every strength and conditioning block prioritizes safe movement mechanics and sustainable progression over shortcuts.",
  },
  {
    title: "Mindful Balance",
    description:
      "Dedicated yoga and mobility spaces sit alongside Olympic lifting racks so recovery is treated as essential training.",
  },
  {
    title: "Welcoming Standards",
    description:
      "Beginners and experienced athletes share clear equipment standards, spotless facilities, and supportive guidance.",
  },
  {
    title: "Transparent Access",
    description:
      "Simple session scheduling, honest enquiry-based membership guidance, and zero hidden checkout hoops.",
  },
];

const FACILITIES = [
  "Calibrated barbell platforms and competition-grade squat racks",
  "Dedicated turf lanes, concept rowers, and conditioning equipment",
  "Heated oak-floored yoga studios with cork blocks and bolsters",
  "Private 1-on-1 assessment pods and clean shower suites",
];

export default function AboutPage() {
  return (
    <div className="space-y-16 py-12 md:space-y-20 md:py-16">
      {/* Intro */}
      <Container>
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="space-y-5 lg:col-span-6">
            <p className="text-xs font-semibold tracking-wider text-primary uppercase">
              About FitCore Fitness
            </p>
            <h1 className="font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">
              Integrated Strength Gyms &amp; Mindful Yoga Studios
            </h1>
            <p className="text-base leading-relaxed text-muted-foreground">
              FitCore Fitness is a fictional demonstration brand built around a simple idea: members stay consistent when strength coaching, conditioning, and yoga belong to one welcoming community.
            </p>
            <p className="text-base leading-relaxed text-muted-foreground">
              Across our three Bengaluru studios, our coaches guide small group classes and 1-on-1 training tailored to sustainable weekly routines.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Button asChild>
                <Link href="/booking">
                  Book a Session
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/trainers">Meet Our Trainers</Link>
              </Button>
              <Button asChild variant="ghost">
                <Link href="/locations">View Studios</Link>
              </Button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-muted shadow-sm">
              <Image
                src="/images/locations/downtown-flagship.jpg"
                alt="FitCore Downtown strength floor with sunlit squat racks, dumbbells, and wood slat walls"
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover"
              />
            </div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-muted shadow-sm">
              <Image
                src="/images/locations/westside-yoga.jpg"
                alt="FitCore Westside sunlit yoga studio with oak floor and mats"
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </Container>

      {/* Mission & Vision */}
      <Container>
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="shadow-sm">
            <CardHeader className="space-y-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-accent-foreground"
              >
                <Target className="h-5 w-5" />
              </div>
              <CardTitle className="font-heading text-xl font-bold">
                Our Mission
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                To make high-quality strength coaching, conditioning, and restorative yoga approachable through clean spaces, attentive coaches, and friction-free session booking.
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardHeader className="space-y-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-accent-foreground"
              >
                <Compass className="h-5 w-5" />
              </div>
              <CardTitle className="font-heading text-xl font-bold">
                Our Vision
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                To build neighborhood training clubs where strength and mobility reinforce one another—helping every member train strong and live better year-round.
              </p>
            </CardContent>
          </Card>
        </div>
      </Container>

      {/* Fitness Philosophy & Facilities */}
      <section className="border-y border-border bg-card py-14">
        <Container className="grid gap-10 lg:grid-cols-2 lg:items-start">
          <div className="space-y-4">
            <SectionHeading
              eyebrow="Training Philosophy"
              title="Progressive Strength Meets Active Recovery"
              description="Our sessions balance compound lifting, structured heart-rate intervals, and mobility-focused yoga flows."
            />
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              Rather than chasing exhausting random workouts, FitCore coaches emphasize clean technique, appropriate loading, and measurable progression across 45- to 60-minute sessions.
            </p>
          </div>

          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="font-heading text-lg font-bold">
                Gym &amp; Yoga Facilities
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 text-sm text-muted-foreground">
                {FACILITIES.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </Container>
      </section>

      {/* Brand Values */}
      <Container className="space-y-8">
        <SectionHeading
          eyebrow="Our Principles"
          title="FitCore Brand Values"
          description="The standards that guide our studio floors, coaching team, and member experience."
        />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {BRAND_VALUES.map((val) => (
            <Card key={val.title} className="shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="font-heading text-base font-bold">
                  {val.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {val.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="border-primary/40 shadow-sm">
          <CardContent className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-heading text-xl font-bold">
                Meet the Coaches &amp; Visit a Studio
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Explore our coaching roster or reserve a session at any of our three Bengaluru branches.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild variant="outline">
                <Link href="/trainers">View Trainers</Link>
              </Button>
              <Button asChild>
                <Link href="/booking">
                  Book a Session
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </Container>
    </div>
  );
}
