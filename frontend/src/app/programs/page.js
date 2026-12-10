import Container from "@/components/shared/container";
import SectionHeading from "@/components/shared/section-heading";
import ProgramsCatalog from "@/components/programs/programs-catalog";

export const metadata = {
  title: "Fitness Programs",
  description:
    "Explore Strength Training, Vinyasa Yoga, HIIT Metabolic Cardio, and 1-on-1 Personal Coaching programs at FitCore Fitness.",
};

export default function ProgramsPage() {
  return (
    <div className="py-12 md:py-16">
      <Container className="space-y-10">
        <SectionHeading
          as="h1"
          eyebrow="Training Catalog"
          title="Fitness Programs"
          description="Filter our strength, yoga, cardio, and personal training programs to compare durations, skill levels, and session formats."
        />
        <ProgramsCatalog />
      </Container>
    </div>
  );
}
