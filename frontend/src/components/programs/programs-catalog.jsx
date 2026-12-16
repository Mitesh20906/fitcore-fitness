"use client";

import { useCallback, useState } from "react";
import { fetchPrograms } from "@/lib/api";
import { useAsyncData } from "@/lib/use-async-data";
import { PROGRAM_CATEGORIES } from "@/lib/constants";
import ProgramCard from "@/components/catalog/program-card";
import LoadingState from "@/components/shared/loading-state";
import ErrorState from "@/components/shared/error-state";
import EmptyState from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";

export default function ProgramsCatalog() {
  const [selectedCategory, setSelectedCategory] = useState("ALL");

  const fetcher = useCallback(
    (signal) => fetchPrograms({ category: selectedCategory }, { signal }),
    [selectedCategory]
  );

  const {
    loading,
    error,
    data: programs,
    reload,
    markLoading,
  } = useAsyncData(fetcher, [selectedCategory], []);

  const handleCategoryChange = (nextCategory) => {
    if (nextCategory === selectedCategory) return;
    markLoading();
    setSelectedCategory(nextCategory);
  };

  return (
    <div className="space-y-8">
      <div
        role="group"
        aria-label="Filter programs by category"
        className="flex flex-wrap gap-2"
      >
        {PROGRAM_CATEGORIES.map((category) => {
          const active = selectedCategory === category.value;
          return (
            <Button
              key={category.value}
              type="button"
              variant={active ? "default" : "outline"}
              size="sm"
              aria-pressed={active}
              onClick={() => handleCategoryChange(category.value)}
            >
              {category.label}
            </Button>
          );
        })}
      </div>

      {loading ? (
        <LoadingState cards={4} label="Loading fitness programs" />
      ) : error ? (
        <ErrorState
          title="Could not load programs"
          message={error}
          onRetry={reload}
        />
      ) : programs.length === 0 ? (
        <EmptyState
          title="No programs match this category"
          description="Try viewing all fitness categories to explore available classes and coaching."
          actionLabel="Show All Programs"
          onAction={() => handleCategoryChange("ALL")}
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {programs.map((program, idx) => (
            <ProgramCard key={program.id} program={program} priority={idx < 2} />
          ))}
        </div>
      )}
    </div>
  );
}
