import Container from "@/components/shared/container";
import SectionHeading from "@/components/shared/section-heading";
import BookingConfirmationView from "@/components/booking/booking-confirmation-view";

export const metadata = {
  title: "Booking Confirmation",
  description:
    "View your private FitCore Fitness session reservation summary and booking reference.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function BookingConfirmationPage() {
  return (
    <div className="py-12 md:py-16">
      <Container className="space-y-10">
        <SectionHeading
          align="center"
          as="h1"
          eyebrow="Reservation Confirmed"
          title="Your FitCore Booking Summary"
          description="Keep your unique booking reference handy when you arrive at the studio."
        />

        <BookingConfirmationView />
      </Container>
    </div>
  );
}
