import Container from "@/components/shared/container";
import SectionHeading from "@/components/shared/section-heading";
import TrainersCatalog from "@/components/trainers/trainers-catalog";

export const metadata = {
  title: "Trainers",
  description:
    "Meet FitCore Fitness certified strength coaches, conditioning specialists, and yoga instructors across our Bengaluru studios.",
};

export default function TrainersPage() {
  return (
    <div className="py-12 md:py-16">
      <Container className="space-y-10">
        <SectionHeading
          as="h1"
          eyebrow="Coaching Roster"
          title="Meet Our Trainers"
          description="Filter coaches by studio location to review specializations, certifications, and coaching experience."
        />
        <TrainersCatalog />
      </Container>
    </div>
  );
}
