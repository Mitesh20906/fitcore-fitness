"use client";

import { useCallback } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { fetchLocations, fetchPrograms, fetchTrainers } from "@/lib/api";
import { useAsyncData } from "@/lib/use-async-data";
import ProgramCard from "@/components/catalog/program-card";
import LocationCard from "@/components/catalog/location-card";
import TrainerCard from "@/components/catalog/trainer-card";
import SectionHeading from "@/components/shared/section-heading";
import LoadingState from "@/components/shared/loading-state";
import ErrorState from "@/components/shared/error-state";
import EmptyState from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";

const INITIAL_CATALOG = { programs: [], trainers: [], locations: [] };

export default function HomeCatalogSections() {
  const loadAll = useCallback(async (signal) => {
    const [programs, trainers, locations] = await Promise.all([
      fetchPrograms({}, { signal }),
      fetchTrainers({}, { signal }),
      fetchLocations({ signal }),
    ]);
    return {
      programs,
      trainers: trainers.slice(0, 3),
      locations,
    };
  }, []);

  const { loading, error, data, reload } = useAsyncData(
    loadAll,
    [],
    INITIAL_CATALOG
  );

  const { programs, trainers, locations } = data;

  return (
    <>
      {/* Featured Programs */}
      <section aria-labelledby="home-programs-heading" className="space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            headingId="home-programs-heading"
            eyebrow="Programs"
            title="Training Programs"
            description="Structured group classes and 1-on-1 coaching across strength, yoga, and cardio."
          />
          <Button asChild variant="outline" className="w-fit shrink-0">
            <Link href="/programs">
              View All Programs
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>

        {loading ? (
          <LoadingState cards={4} label="Loading featured fitness programs" />
        ) : error ? (
          <ErrorState
            title="Programs unavailable"
            message={error}
            onRetry={reload}
          />
        ) : programs.length === 0 ? (
          <EmptyState
            title="No programs available"
            description="Check back soon for upcoming FitCore training programs."
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {programs.map((program) => (
              <ProgramCard key={program.id} program={program} />
            ))}
          </div>
        )}
      </section>

      {/* Featured Trainers */}
      <section aria-labelledby="home-trainers-heading" className="space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            headingId="home-trainers-heading"
            eyebrow="Trainers"
            title="Meet Featured Coaches"
            description="Experienced instructors guiding strength mechanics, yoga mobility, and conditioning."
          />
          <Button asChild variant="outline" className="w-fit shrink-0">
            <Link href="/trainers">
              Meet All Coaches
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>

        {loading ? (
          <LoadingState cards={3} label="Loading featured trainers" />
        ) : error ? (
          <ErrorState
            title="Trainers unavailable"
            message={error}
            onRetry={reload}
          />
        ) : trainers.length === 0 ? (
          <EmptyState
            title="No coaches listed"
            description="Coach profiles will appear here shortly."
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {trainers.map((trainer) => (
              <TrainerCard key={trainer.id} trainer={trainer} />
            ))}
          </div>
        )}
      </section>

      {/* Studio Locations */}
      <section id="studio-locations" aria-labelledby="home-locations-heading" className="space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            headingId="home-locations-heading"
            eyebrow="Locations"
            title="Three Bengaluru Studios"
            description="Sample studios equipped for barbell strength, restorative yoga, and conditioning."
          />
          <Button asChild variant="outline" className="w-fit shrink-0">
            <Link href="/locations">
              Explore Studios
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>

        {loading ? (
          <LoadingState cards={3} label="Loading studio locations" />
        ) : error ? (
          <ErrorState
            title="Locations unavailable"
            message={error}
            onRetry={reload}
          />
        ) : locations.length === 0 ? (
          <EmptyState
            title="No studios available"
            description="Studio location details are currently unavailable."
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {locations.map((location) => (
              <LocationCard key={location.id} location={location} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
