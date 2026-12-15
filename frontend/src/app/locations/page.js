import Container from "@/components/shared/container";
import SectionHeading from "@/components/shared/section-heading";
import LocationsCatalog from "@/components/locations/locations-catalog";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Studio Locations",
  description:
    "View FitCore Fitness sample studio locations across Bengaluru including addresses, amenities, operating hours, and coaching teams.",
  path: "/locations",
  image: "/images/locations/downtown-flagship.jpg",
  imageAlt: "FitCore Downtown Flagship studio facility in Bengaluru",
});

export default function LocationsPage() {
  return (
    <div className="py-12 md:py-16">
      <Container className="space-y-10">
        <SectionHeading
          as="h1"
          eyebrow="Our Studios"
          title="Gym &amp; Yoga Studio Locations"
          description="Explore our three fictional Bengaluru FitCore studios, operating hours, amenities, and on-site coaching teams."
        />
        <LocationsCatalog />
      </Container>
    </div>
  );
}
