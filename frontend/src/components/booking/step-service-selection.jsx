"use client";

import { useRef, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Dumbbell,
  Info,
  MapPin,
  UserCheck,
  Users,
} from "lucide-react";
import { CATEGORY_LABELS } from "@/lib/constants";
import ErrorState from "@/components/shared/error-state";
import EmptyState from "@/components/shared/empty-state";
import LoadingState from "@/components/shared/loading-state";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function StepServiceSelection({
  headingRef,
  programs,
  locations,
  loading,
  error,
  onRetry,
  selectedProgramId,
  selectedLocationId,
  selectedSessionType,
  preselectedTrainer,
  invalidParamNotice,
  onSelectProgram,
  onSelectLocation,
  onSelectSessionType,
  onNext,
}) {
  const [stepErrors, setStepErrors] = useState({});
  const programSectionRef = useRef(null);
  const locationSectionRef = useRef(null);
  const formatSectionRef = useRef(null);

  const selectedProgram = programs.find((p) => p.id === selectedProgramId) || null;

  const supportedSessionTypes = selectedProgram
    ? [
        ...(selectedProgram.supportsGroup
          ? [
              {
                value: "GROUP_CLASS",
                label: "Group Class",
                description:
                  "Structured small-group training led by a pre-assigned FitCore coach.",
                icon: Users,
              },
            ]
          : []),
        ...(selectedProgram.supportsOneOnOne
          ? [
              {
                value: "ONE_ON_ONE",
                label: "One-on-One Session",
                description:
                  "Private coaching where you can choose an eligible studio trainer.",
                icon: UserCheck,
              },
            ]
          : []),
      ]
    : [];

  function handleProgramChange(programId) {
    setStepErrors((prev) => ({ ...prev, program: "", sessionType: "" }));
    onSelectProgram(programId);
  }

  function handleLocationChange(locationId) {
    setStepErrors((prev) => ({ ...prev, location: "" }));
    onSelectLocation(locationId);
  }

  function handleSessionTypeChange(sessionType) {
    setStepErrors((prev) => ({ ...prev, sessionType: "" }));
    onSelectSessionType(sessionType);
  }

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};

    if (!selectedProgramId || !selectedProgram) {
      nextErrors.program = "Please select a fitness program to continue.";
    }
    if (!selectedLocationId || !locations.some((l) => l.id === selectedLocationId)) {
      nextErrors.location = "Please select a studio location to continue.";
    }
    const validType = supportedSessionTypes.some(
      (t) => t.value === selectedSessionType,
    );
    if (!selectedSessionType || !validType) {
      nextErrors.sessionType =
        "Please select a supported session format for this program.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setStepErrors(nextErrors);
      if (nextErrors.program) {
        programSectionRef.current?.focus();
      } else if (nextErrors.location) {
        locationSectionRef.current?.focus();
      } else {
        formatSectionRef.current?.focus();
      }
      return;
    }

    setStepErrors({});
    onNext();
  }

  return (
    <Card className="border-border bg-card shadow-sm">
      <CardHeader className="space-y-2">
        <CardTitle
          ref={headingRef}
          tabIndex={-1}
          className="font-heading text-2xl font-bold tracking-tight focus:outline-none"
        >
          Step 1: Choose Program, Studio & Format
        </CardTitle>
        <CardDescription>
          Pick the workout program, your preferred FitCore studio, and an eligible session format.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {invalidParamNotice ? (
          <Alert variant="warning" role="status">
            <Info className="h-4 w-4" aria-hidden="true" />
            <AlertTitle>Selection updated</AlertTitle>
            <AlertDescription>{invalidParamNotice}</AlertDescription>
          </Alert>
        ) : null}

        {preselectedTrainer ? (
          <Alert role="status" className="border-primary/30 bg-primary/5">
            <UserCheck className="h-4 w-4 text-primary" aria-hidden="true" />
            <AlertTitle>Preferred Trainer Context</AlertTitle>
            <AlertDescription>
              You started from{" "}
              <strong className="font-medium text-foreground">
                {preselectedTrainer.fullName}
              </strong>
              {" "}({preselectedTrainer.location?.name}). Choose a program supporting One-on-One coaching to pick them in Step 2, or select any Group Class for a studio-assigned coach.
            </AlertDescription>
          </Alert>
        ) : null}

        {loading ? (
          <LoadingState cards={4} label="Loading programs and studio locations" />
        ) : error ? (
          <ErrorState
            title="Could not load booking options"
            message={error}
            onRetry={onRetry}
          />
        ) : programs.length === 0 || locations.length === 0 ? (
          <EmptyState
            icon={Dumbbell}
            title="Booking options unavailable"
            description="No active programs or studio locations are currently available for booking."
            actionLabel="Refresh"
            onAction={onRetry}
          />
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-8">
            <fieldset
              ref={programSectionRef}
              tabIndex={-1}
              aria-describedby={stepErrors.program ? "step1-program-error" : undefined}
              className="space-y-3 focus:outline-none"
            >
              <legend className="font-heading text-base font-semibold text-foreground">
                1. Select Fitness Program{" "}
                <span aria-hidden="true" className="text-destructive">
                  *
                </span>
              </legend>

              {stepErrors.program ? (
                <p
                  id="step1-program-error"
                  role="alert"
                  className="text-sm font-medium text-destructive"
                >
                  {stepErrors.program}
                </p>
              ) : null}

              <div className="grid gap-3 sm:grid-cols-2">
                {programs.map((program) => {
                  const isSelected = program.id === selectedProgramId;
                  return (
                    <label
                      key={program.id}
                      className={cn(
                        "relative flex cursor-pointer flex-col justify-between gap-3 rounded-xl border p-4 transition-colors focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2",
                        isSelected
                          ? "border-primary bg-primary/10 ring-1 ring-primary/30"
                          : "border-border bg-card hover:border-primary/50 hover:bg-muted/40",
                      )}
                    >
                      <input
                        type="radio"
                        name="booking-program"
                        value={program.id}
                        checked={isSelected}
                        onChange={() => handleProgramChange(program.id)}
                        className="sr-only"
                      />
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <Badge variant="secondary">
                            {CATEGORY_LABELS[program.category] || program.category}
                          </Badge>
                          {isSelected ? (
                            <CheckCircle2
                              className="h-4 w-4 shrink-0 text-primary"
                              aria-hidden="true"
                            />
                          ) : null}
                        </div>
                        <p className="font-heading text-base font-semibold text-foreground">
                          {program.name}
                        </p>
                        <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                          {program.shortDescription}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          {program.durationMinutes} min
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{program.difficultyLevel}</span>
                      </div>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <fieldset
              ref={locationSectionRef}
              tabIndex={-1}
              aria-describedby={
                stepErrors.location ? "step1-location-error" : undefined
              }
              className="space-y-3 focus:outline-none"
            >
              <legend className="font-heading text-base font-semibold text-foreground">
                2. Select Studio Location{" "}
                <span aria-hidden="true" className="text-destructive">
                  *
                </span>
              </legend>

              {stepErrors.location ? (
                <p
                  id="step1-location-error"
                  role="alert"
                  className="text-sm font-medium text-destructive"
                >
                  {stepErrors.location}
                </p>
              ) : null}

              <div className="grid gap-3 sm:grid-cols-3">
                {locations.map((location) => {
                  const isSelected = location.id === selectedLocationId;
                  return (
                    <label
                      key={location.id}
                      className={cn(
                        "relative flex cursor-pointer flex-col justify-between gap-2 rounded-xl border p-4 transition-colors focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2",
                        isSelected
                          ? "border-primary bg-primary/10 ring-1 ring-primary/30"
                          : "border-border bg-card hover:border-primary/50 hover:bg-muted/40",
                      )}
                    >
                      <input
                        type="radio"
                        name="booking-location"
                        value={location.id}
                        checked={isSelected}
                        onChange={() => handleLocationChange(location.id)}
                        className="sr-only"
                      />
                      <div className="space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <MapPin
                            className="h-4 w-4 shrink-0 text-primary"
                            aria-hidden="true"
                          />
                          {isSelected ? (
                            <CheckCircle2
                              className="h-4 w-4 shrink-0 text-primary"
                              aria-hidden="true"
                            />
                          ) : null}
                        </div>
                        <p className="font-heading text-sm font-semibold text-foreground">
                          {location.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {location.addressLine}, {location.city}
                        </p>
                      </div>
                      <p className="text-[11px] font-medium text-muted-foreground">
                        {location.activeTrainersCount}{" "}
                        {location.activeTrainersCount === 1
                          ? "trainer"
                          : "trainers"}
                      </p>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <fieldset
              ref={formatSectionRef}
              tabIndex={-1}
              aria-describedby={
                stepErrors.sessionType ? "step1-format-error" : undefined
              }
              className="space-y-3 focus:outline-none"
            >
              <legend className="font-heading text-base font-semibold text-foreground">
                3. Select Session Format{" "}
                <span aria-hidden="true" className="text-destructive">
                  *
                </span>
              </legend>

              {stepErrors.sessionType ? (
                <p
                  id="step1-format-error"
                  role="alert"
                  className="text-sm font-medium text-destructive"
                >
                  {stepErrors.sessionType}
                </p>
              ) : null}

              {!selectedProgram ? (
                <div className="rounded-xl border border-dashed border-border bg-muted/40 p-4 text-sm text-muted-foreground">
                  Select a fitness program above to view its supported session formats.
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {supportedSessionTypes.map((option) => {
                    const Icon = option.icon;
                    const isSelected = option.value === selectedSessionType;
                    return (
                      <label
                        key={option.value}
                        className={cn(
                          "relative flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2",
                          isSelected
                            ? "border-primary bg-primary/10 ring-1 ring-primary/30"
                            : "border-border bg-card hover:border-primary/50 hover:bg-muted/40",
                        )}
                      >
                        <input
                          type="radio"
                          name="booking-session-type"
                          value={option.value}
                          checked={isSelected}
                          onChange={() => handleSessionTypeChange(option.value)}
                          className="sr-only"
                        />
                        <div
                          aria-hidden="true"
                          className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground"
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-heading text-sm font-semibold text-foreground">
                              {option.label}
                            </p>
                            {isSelected ? (
                              <CheckCircle2
                                className="h-4 w-4 shrink-0 text-primary"
                                aria-hidden="true"
                              />
                            ) : null}
                          </div>
                          <p className="text-xs leading-relaxed text-muted-foreground">
                            {option.description}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              )}
            </fieldset>

            <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-muted-foreground">
                Live slot availability in Asia/Kolkata (IST) loads in the next step.
              </p>
              <Button type="submit" size="lg" className="w-full sm:w-auto">
                Continue to Schedule
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
