"use client";

import { useCallback } from "react";
import { fetchLocations } from "@/lib/api";
import { useAsyncData } from "@/lib/use-async-data";
import LocationCard from "@/components/catalog/location-card";
import LoadingState from "@/components/shared/loading-state";
import ErrorState from "@/components/shared/error-state";
import EmptyState from "@/components/shared/empty-state";

export default function LocationsCatalog() {
  const fetcher = useCallback((signal) => fetchLocations({ signal }), []);
  const { loading, error, data: locations, reload } = useAsyncData(
    fetcher,
    [],
    []
  );

  if (loading) {
    return <LoadingState cards={3} label="Loading FitCore studio locations" />;
  }

  if (error) {
    return (
      <ErrorState
        title="Could not load studio locations"
        message={error}
        onRetry={reload}
      />
    );
  }

  if (locations.length === 0) {
    return (
      <EmptyState
        title="No active studio locations found"
        description="Studio directory details will appear here once active locations are available."
      />
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {locations.map((location, idx) => (
        <LocationCard key={location.id} location={location} priority={idx < 2} />
      ))}
    </div>
  );
}
