import Container from "@/components/shared/container";
import SectionHeading from "@/components/shared/section-heading";
import TrainersCatalog from "@/components/trainers/trainers-catalog";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Trainers",
  description:
    "Meet FitCore Fitness certified strength coaches, conditioning specialists, and yoga instructors across our Bengaluru studios.",
  path: "/trainers",
  image: "/images/programs/personal-training.jpg",
  imageAlt: "One-on-one coaching led by a certified FitCore trainer",
});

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
