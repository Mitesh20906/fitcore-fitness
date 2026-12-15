import Container from "@/components/shared/container";
import SectionHeading from "@/components/shared/section-heading";
import ProgramsCatalog from "@/components/programs/programs-catalog";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Fitness Programs",
  description:
    "Explore Strength Training, Vinyasa Yoga, HIIT Metabolic Cardio, and 1-on-1 Personal Coaching programs at FitCore Fitness.",
  path: "/programs",
  image: "/images/programs/strength.jpg",
  imageAlt: "Barbell strength training program at FitCore Fitness",
});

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
