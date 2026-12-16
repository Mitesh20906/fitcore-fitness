import Link from "next/link";
import { ArrowRight, Clock, Mail, MessageSquareText, Phone } from "lucide-react";
import Container from "@/components/shared/container";
import SectionHeading from "@/components/shared/section-heading";
import FaqSection from "@/components/shared/faq-section";
import StudioDirectory from "@/components/contact/studio-directory";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { BRAND, FAQS } from "@/lib/constants";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Contact Us",
  description:
    "Studio phone numbers, email addresses, opening hours, enquiry guidance, and FAQs for FitCore Fitness.",
  path: "/contact",
  image: "/images/locations/westside-yoga.jpg",
  imageAlt: "FitCore Westside Yoga and Mobility studio space",
});

export default function ContactPage() {
  return (
    <div className="space-y-14 py-12 md:py-16">
      <Container className="space-y-10">
        <SectionHeading
          as="h1"
          eyebrow="Get in Touch"
          title="Contact FitCore Fitness"
          description="Reach any of our three fictional Bengaluru studios directly by phone, email, or in-person front desk visit during operating hours."
        />

        {/* General Contact & Enquiry Guidance */}
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="font-heading text-lg font-bold">
                Central Support Desk
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <span>
                  General Email:{" "}
                  <strong className="text-foreground">{BRAND.email}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <span>
                  Studio Desk:{" "}
                  <strong className="text-foreground">{BRAND.phone}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <span>{BRAND.hoursSummary}</span>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-heading text-lg font-bold">
                <MessageSquareText className="h-5 w-5 text-primary" aria-hidden="true" />
                General Enquiry Guidance
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
              <p>
                For membership plan pricing, corporate wellness enquiries, or first-time studio orientation, please email or call your preferred branch directly.
              </p>
              <p>
                To reserve an upcoming class or 1-on-1 coaching session, use our online session booking flow.
              </p>
              <Button asChild size="sm" className="mt-1">
                <Link href="/booking">
                  Go to Online Booking
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </Container>

      <Container className="space-y-6">
        <SectionHeading
          eyebrow="Studio Directory"
          title="Branch Contact Details"
          description="Phone numbers, studio emails, and opening hours for all three Bengaluru branches."
        />
        <StudioDirectory />
      </Container>

      <Separator />

      <Container className="space-y-8">
        <SectionHeading
          eyebrow="FAQ"
          title="Frequently Asked Questions"
          description="Answers to common questions about visiting FitCore Fitness."
        />
        <FaqSection items={FAQS} />
      </Container>
    </div>
  );
}
