import Link from "next/link";
import { ArrowRight, Check, Info } from "lucide-react";
import Container from "@/components/shared/container";
import SectionHeading from "@/components/shared/section-heading";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
import { MEMBERSHIP_PLANS } from "@/lib/constants";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Membership Plans",
  description:
    "Compare FitCore Fitness Basic, Premium, and Personal Training membership plans with enquiry-based studio pricing.",
  path: "/memberships",
  image: "/images/locations/midtown-athletic.jpg",
  imageAlt: "FitCore Midtown Athletic Club training floor",
});

export default function MembershipsPage() {
  return (
    <div className="py-12 md:py-16">
      <Container className="space-y-12">
        <SectionHeading
          as="h1"
          eyebrow="Memberships"
          title="Membership Plans"
          description="Choose a flexible studio membership or 1-on-1 coaching pass. Membership rates are shared on enquiry—no online payment or subscription checkout is required."
        />

        <div className="grid gap-6 lg:grid-cols-3">
          {MEMBERSHIP_PLANS.map((plan) => (
            <Card
              key={plan.slug}
              className={`flex h-full flex-col ${
                plan.highlighted ? "border-primary shadow-md" : "shadow-sm"
              }`}
            >
              <CardHeader className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant={plan.highlighted ? "default" : "secondary"}>
                    {plan.badge}
                  </Badge>
                  <span className="text-xs font-medium text-muted-foreground">
                    {plan.subtitle}
                  </span>
                </div>
                <CardTitle className="font-heading text-2xl font-bold">
                  {plan.name}
                </CardTitle>
                <p className="text-sm font-semibold text-primary">
                  {plan.pricingNote}
                </p>
                <CardDescription className="text-sm leading-relaxed">
                  {plan.description}
                </CardDescription>
              </CardHeader>

              <CardContent className="flex-1">
                <h2 className="mb-3 font-heading text-sm font-semibold text-foreground">
                  Included Benefits
                </h2>
                <ul className="space-y-2.5 text-sm text-muted-foreground">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>

              <CardFooter className="flex flex-col gap-2.5 border-t border-border pt-5">
                <Button
                  asChild
                  variant={plan.highlighted ? "default" : "outline"}
                  className="w-full"
                >
                  <Link href="/booking">
                    {plan.ctaLabel}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild variant="ghost" size="sm" className="w-full">
                  <Link href="/contact">Enquire About Rates</Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>

        <Alert className="p-5">
          <Info className="h-4 w-4 text-primary" aria-hidden="true" />
          <div>
            <AlertTitle>Enquiry-Based Membership Pricing</AlertTitle>
            <AlertDescription className="mt-1">
              FitCore Fitness shares monthly and quarterly membership rates directly at each studio desk or via our{" "}
              <Link href="/contact" className="font-medium text-primary underline-offset-4 hover:underline">
                Contact page
              </Link>
              . You can book individual studio sessions directly online without purchasing a membership upfront.
            </AlertDescription>
          </div>
        </Alert>
      </Container>
    </div>
  );
}
