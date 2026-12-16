"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchLocations, fetchTrainers } from "@/lib/api";
import { useAsyncData } from "@/lib/use-async-data";
import TrainerCard from "@/components/catalog/trainer-card";
import LoadingState from "@/components/shared/loading-state";
import ErrorState from "@/components/shared/error-state";
import EmptyState from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";

export default function TrainersCatalog() {
  const [selectedLocationId, setSelectedLocationId] = useState("ALL");
  const [locations, setLocations] = useState([]);

  useEffect(() => {
    const controller = new AbortController();
    fetchLocations({ signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) {
          setLocations(data);
        }
      })
      .catch(() => {
        // Location filter pills fall back cleanly to "All Studios"
      });
    return () => controller.abort();
  }, []);

  const fetcher = useCallback(
    (signal) =>
      fetchTrainers(
        { locationId: selectedLocationId === "ALL" ? undefined : selectedLocationId },
        { signal }
      ),
    [selectedLocationId]
  );

  const {
    loading,
    error,
    data: trainers,
    reload,
    markLoading,
  } = useAsyncData(fetcher, [selectedLocationId], []);

  const handleLocationChange = (nextLocationId) => {
    if (nextLocationId === selectedLocationId) return;
    markLoading();
    setSelectedLocationId(nextLocationId);
  };

  return (
    <div className="space-y-8">
      <div
        role="group"
        aria-label="Filter trainers by studio location"
        className="flex flex-wrap gap-2"
      >
        <Button
          type="button"
          size="sm"
          variant={selectedLocationId === "ALL" ? "default" : "outline"}
          aria-pressed={selectedLocationId === "ALL"}
          onClick={() => handleLocationChange("ALL")}
        >
          All Studios
        </Button>
        {locations.map((loc) => {
          const active = selectedLocationId === loc.id;
          return (
            <Button
              key={loc.id}
              type="button"
              size="sm"
              variant={active ? "default" : "outline"}
              aria-pressed={active}
              onClick={() => handleLocationChange(loc.id)}
            >
              {loc.name.replace("FitCore ", "")}
            </Button>
          );
        })}
      </div>

      {loading ? (
        <LoadingState cards={6} label="Loading FitCore coaching team" />
      ) : error ? (
        <ErrorState
          title="Could not load trainers"
          message={error}
          onRetry={reload}
        />
      ) : trainers.length === 0 ? (
        <EmptyState
          title="No trainers found for this studio"
          description="Try viewing all studios to browse our complete coaching roster."
          actionLabel="Show All Trainers"
          onAction={() => handleLocationChange("ALL")}
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {trainers.map((trainer, idx) => (
            <TrainerCard key={trainer.id} trainer={trainer} priority={idx < 2} />
          ))}
        </div>
      )}
    </div>
  );
}
