import { Suspense } from "react";
import Container from "@/components/shared/container";
import SectionHeading from "@/components/shared/section-heading";
import LoadingState from "@/components/shared/loading-state";
import BookingWizard from "@/components/booking/booking-wizard";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Book a Session",
  description:
    "Reserve your FitCore Fitness workout or personal training session in three guided steps with live studio availability in IST.",
  path: "/booking",
  image: "/images/programs/cardio.jpg",
  imageAlt: "Book an upcoming group class or personal session at FitCore Fitness",
});

export default function BookingPage() {
  return (
    <div className="py-12 md:py-16">
      <Container className="space-y-10">
        <SectionHeading
          align="center"
          as="h1"
          eyebrow="Online Booking"
          title="Reserve Your FitCore Session"
          description="Select your program, studio, live time slot in Asia/Kolkata (IST), and guest details to receive an instant booking reference."
        />

        <Suspense
          fallback={<LoadingState cards={4} label="Loading booking wizard" />}
        >
          <BookingWizard />
        </Suspense>
      </Container>
    </div>
  );
}
