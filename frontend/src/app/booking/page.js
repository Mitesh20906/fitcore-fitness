import { Suspense } from "react";
import Container from "@/components/shared/container";
import SectionHeading from "@/components/shared/section-heading";
import LoadingState from "@/components/shared/loading-state";
import BookingPlaceholder from "@/components/booking/booking-placeholder";

export const metadata = {
  title: "Online Booking",
  description:
    "FitCore Fitness online session booking placeholder. The 3-step booking flow launches in Phase 5.",
};

export default function BookingPage() {
  return (
    <div className="py-12 md:py-16">
      <Container className="space-y-10">
        <SectionHeading
          align="center"
          as="h1"
          eyebrow="Online Booking"
          title="Reserve Your FitCore Session"
          description="Selections from Programs, Locations, and Trainers carry through cleanly for the upcoming 3-step booking flow."
        />

        <Suspense fallback={<LoadingState cards={1} label="Loading booking preview" />}>
          <BookingPlaceholder />
        </Suspense>
      </Container>
    </div>
  );
}
