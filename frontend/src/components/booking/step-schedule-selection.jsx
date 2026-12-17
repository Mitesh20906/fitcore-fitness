"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CalendarX2,
  CheckCircle2,
  Clock,
  Info,
  User,
  Users,
} from "lucide-react";
import { fetchSchedules, fetchTrainers } from "@/lib/api";
import { formatISTDateLabel, getISTDateWindow } from "@/lib/booking-validation";
import EmptyState from "@/components/shared/empty-state";
import ErrorState from "@/components/shared/error-state";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

function isFutureAvailableSlot(slot) {
  if (!slot) return false;
  return (
    Boolean(slot.isAvailable) &&
    slot.spotsRemaining > 0 &&
    slot.availabilityStatus !== "FULL" &&
    new Date(slot.startsAt).getTime() > Date.now()
  );
}

function formatShortChipDate(dateStr) {
  const formatted = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(new Date(`${dateStr}T12:00:00+05:30`));

  const istFormatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const todayStr = istFormatter.format(new Date());
  const todayUtc = Date.parse(`${todayStr}T00:00:00Z`);
  const targetUtc = Date.parse(`${dateStr}T00:00:00Z`);
  const diffDays = Math.round((targetUtc - todayUtc) / 86400000);

  if (diffDays === 0) return `Today · ${formatted}`;
  if (diffDays === 1) return `Tomorrow · ${formatted}`;
  return formatted;
}

export default function StepScheduleSelection({
  headingRef,
  program,
  location,
  sessionType,
  selectedDate,
  selectedTrainerId,
  selectedSchedule,
  onSelectDate,
  onSelectTrainer,
  onSelectSchedule,
  onBack,
  onNext,
}) {
  const dateOptions = useMemo(() => getISTDateWindow(14), []);
  const activeDate = selectedDate || dateOptions[0];

  const [trainersState, setTrainersState] = useState({
    loading: sessionType === "ONE_ON_ONE",
    error: "",
    items: [],
  });
  const [schedulesState, setSchedulesState] = useState({
    loading: true,
    error: "",
    items: [],
  });
  const [trainerReloadCount, setTrainerReloadCount] = useState(0);
  const [scheduleReloadCount, setScheduleReloadCount] = useState(0);
  const [slotError, setSlotError] = useState("");
  const [dateError, setDateError] = useState("");

  const latestTrainerReqRef = useRef(0);
  const latestScheduleReqRef = useRef(0);
  const slotSectionRef = useRef(null);
  const selectedTrainerIdRef = useRef(selectedTrainerId);
  const selectedScheduleRef = useRef(selectedSchedule);
  const onSelectTrainerRef = useRef(onSelectTrainer);
  const onSelectScheduleRef = useRef(onSelectSchedule);

  useEffect(() => {
    selectedTrainerIdRef.current = selectedTrainerId;
    selectedScheduleRef.current = selectedSchedule;
    onSelectTrainerRef.current = onSelectTrainer;
    onSelectScheduleRef.current = onSelectSchedule;
  }, [selectedTrainerId, selectedSchedule, onSelectTrainer, onSelectSchedule]);

  const loadTrainers = useCallback(() => {
    setTrainersState((prev) => ({ ...prev, loading: true, error: "" }));
    setTrainerReloadCount((c) => c + 1);
  }, []);

  const loadSchedules = useCallback(() => {
    setSchedulesState((prev) => ({ ...prev, loading: true, error: "" }));
    setScheduleReloadCount((c) => c + 1);
  }, []);

  // Load eligible trainers when personal training is chosen
  useEffect(() => {
    if (sessionType !== "ONE_ON_ONE" || !program?.id || !location?.id) {
      return;
    }

    const reqId = ++latestTrainerReqRef.current;
    const controller = new AbortController();

    Promise.resolve()
      .then(() => {
        if (latestTrainerReqRef.current === reqId) {
          setTrainersState((prev) =>
            prev.loading ? prev : { ...prev, loading: true, error: "" },
          );
        }
        return fetchTrainers(
          { locationId: location.id, programId: program.id },
          { signal: controller.signal },
        );
      })
      .then((trainers) => {
        if (controller.signal.aborted || latestTrainerReqRef.current !== reqId) {
          return;
        }
        const safeTrainers = Array.isArray(trainers) ? trainers : [];
        setTrainersState({
          loading: false,
          error: "",
          items: safeTrainers,
        });
        if (
          selectedTrainerIdRef.current &&
          !safeTrainers.some((t) => t.id === selectedTrainerIdRef.current)
        ) {
          onSelectTrainerRef.current("");
        }
      })
      .catch((err) => {
        if (
          controller.signal.aborted ||
          err?.code === "REQUEST_ABORTED" ||
          latestTrainerReqRef.current !== reqId
        ) {
          return;
        }
        setTrainersState((prev) => ({
          loading: false,
          error:
            err?.message ||
            "Could not load eligible trainers for this studio.",
          items: prev.items,
        }));
      });

    return () => controller.abort();
  }, [sessionType, program?.id, location?.id, trainerReloadCount]);

  // Load schedules whenever dependencies change, guarding against stale responses
  useEffect(() => {
    if (!program?.id || !location?.id || !sessionType || !activeDate) {
      return;
    }

    const reqId = ++latestScheduleReqRef.current;
    const controller = new AbortController();

    const filters = {
      programId: program.id,
      locationId: location.id,
      sessionType,
      date: activeDate,
      ...(sessionType === "ONE_ON_ONE" && selectedTrainerId
        ? { trainerId: selectedTrainerId }
        : {}),
    };

    Promise.resolve()
      .then(() => {
        if (latestScheduleReqRef.current === reqId) {
          setSchedulesState((prev) =>
            prev.loading ? prev : { ...prev, loading: true, error: "" },
          );
        }
        return fetchSchedules(filters, { signal: controller.signal });
      })
      .then((schedules) => {
        if (controller.signal.aborted || latestScheduleReqRef.current !== reqId) {
          return;
        }

        const nowMs = Date.now();
        const futureSlots = (Array.isArray(schedules) ? schedules : []).filter(
          (slot) => new Date(slot.startsAt).getTime() > nowMs,
        );

        setSchedulesState({
          loading: false,
          error: "",
          items: futureSlots,
        });

        const currentSelected = selectedScheduleRef.current;
        if (currentSelected) {
          const updatedMatch = futureSlots.find(
            (slot) => slot.id === currentSelected.id,
          );
          if (
            !updatedMatch ||
            !updatedMatch.isAvailable ||
            updatedMatch.spotsRemaining <= 0
          ) {
            onSelectScheduleRef.current(null);
          } else {
            onSelectScheduleRef.current(updatedMatch);
          }
        }
      })
      .catch((err) => {
        if (
          controller.signal.aborted ||
          err?.code === "REQUEST_ABORTED" ||
          latestScheduleReqRef.current !== reqId
        ) {
          return;
        }
        setSchedulesState({
          loading: false,
          error:
            err?.message ||
            "Unable to load live session schedules right now. Please try again.",
          items: [],
        });
      });

    return () => controller.abort();
  }, [
    program?.id,
    location?.id,
    sessionType,
    activeDate,
    selectedTrainerId,
    scheduleReloadCount,
  ]);

  function handleDateSelect(nextDate) {
    if (!nextDate) return;
    if (nextDate < dateOptions[0]) {
      setDateError("Please choose today or a future date in Asia/Kolkata (IST).");
      return;
    }
    setDateError("");
    setSlotError("");
    setSchedulesState((prev) => ({ ...prev, loading: true, error: "" }));
    onSelectDate(nextDate);
  }

  function handleTrainerSelect(trainerId) {
    setSlotError("");
    setSchedulesState((prev) => ({ ...prev, loading: true, error: "" }));
    onSelectTrainer(trainerId);
  }

  function handleSlotSelect(slot) {
    if (!isFutureAvailableSlot(slot)) return;
    setSlotError("");
    onSelectSchedule(slot);
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!isFutureAvailableSlot(selectedSchedule)) {
      setSlotError("Please select an available future time slot to continue.");
      slotSectionRef.current?.focus();
      return;
    }
    setSlotError("");
    onNext();
  }

  const availableCount = schedulesState.items.filter(
    (s) => s.isAvailable && s.spotsRemaining > 0,
  ).length;

  return (
    <Card className="border-border bg-card shadow-sm">
      <CardHeader className="space-y-2">
        <CardTitle
          ref={headingRef}
          tabIndex={-1}
          className="font-heading text-2xl font-bold tracking-tight focus:outline-none"
        >
          Step 2: Select Date, Time & Trainer
        </CardTitle>
        <CardDescription>
          All studio schedules operate in{" "}
          <strong className="font-medium text-foreground">
            Asia/Kolkata (IST)
          </strong>{" "}
          for{" "}
          <span className="font-medium text-foreground">{program?.name}</span> at{" "}
          <span className="font-medium text-foreground">{location?.name}</span>.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} noValidate className="space-y-8">
          {sessionType === "GROUP_CLASS" ? (
            <Alert role="status" className="border-border bg-muted/40">
              <Users className="h-4 w-4 text-primary" aria-hidden="true" />
              <AlertTitle>Pre-Assigned Studio Coach</AlertTitle>
              <AlertDescription>
                Group classes are led by a pre-assigned FitCore specialist. Each time slot below displays the assigned trainer.
              </AlertDescription>
            </Alert>
          ) : (
            <fieldset className="space-y-3">
              <legend className="font-heading text-base font-semibold text-foreground">
                1. Choose Trainer (Optional Filter for One-on-One)
              </legend>

              {trainersState.loading ? (
                <LoadingState cards={2} label="Loading studio trainers" />
              ) : trainersState.error ? (
                <ErrorState
                  title="Could not load trainers"
                  message={trainersState.error}
                  onRetry={loadTrainers}
                />
              ) : trainersState.items.length === 0 ? (
                <Alert variant="warning" role="status">
                  <Info className="h-4 w-4" aria-hidden="true" />
                  <AlertTitle>No eligible trainers found</AlertTitle>
                  <AlertDescription>
                    No personal training coaches have upcoming One-on-One availability for this studio and program combination.
                  </AlertDescription>
                </Alert>
              ) : (
                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  <button
                    type="button"
                    onClick={() => handleTrainerSelect("")}
                    aria-pressed={!selectedTrainerId}
                    className={cn(
                      "flex flex-col items-start gap-1 rounded-xl border p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                      !selectedTrainerId
                        ? "border-primary bg-primary/10 ring-1 ring-primary/30"
                        : "border-border bg-card hover:bg-muted/40",
                    )}
                  >
                    <span className="font-heading text-sm font-semibold text-foreground">
                      Any Eligible Trainer
                    </span>
                    <span className="text-xs text-muted-foreground">
                      Show all available one-on-one coaches
                    </span>
                  </button>

                  {trainersState.items.map((trainer) => {
                    const isSelected = trainer.id === selectedTrainerId;
                    return (
                      <button
                        key={trainer.id}
                        type="button"
                        onClick={() => handleTrainerSelect(trainer.id)}
                        aria-pressed={isSelected}
                        className={cn(
                          "flex flex-col items-start gap-1 rounded-xl border p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                          isSelected
                            ? "border-primary bg-primary/10 ring-1 ring-primary/30"
                            : "border-border bg-card hover:bg-muted/40",
                        )}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="font-heading text-sm font-semibold text-foreground">
                            {trainer.fullName}
                          </span>
                          {isSelected ? (
                            <CheckCircle2
                              className="h-4 w-4 shrink-0 text-primary"
                              aria-hidden="true"
                            />
                          ) : null}
                        </div>
                        <span className="line-clamp-1 text-xs text-muted-foreground">
                          {trainer.specialty}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </fieldset>
          )}

          <fieldset className="space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <legend className="font-heading text-base font-semibold text-foreground">
                {sessionType === "ONE_ON_ONE" ? "2." : "1."} Choose Date (IST)
              </legend>
              <div className="flex items-center gap-2">
                <Label
                  htmlFor="booking-custom-date"
                  className="shrink-0 text-xs text-muted-foreground"
                >
                  Jump to date:
                </Label>
                <Input
                  id="booking-custom-date"
                  type="date"
                  min={dateOptions[0]}
                  value={activeDate}
                  onChange={(e) => handleDateSelect(e.target.value)}
                  className="h-9 min-w-0 max-w-full sm:w-auto"
                />
              </div>
            </div>

            {dateError ? (
              <p role="alert" className="text-sm font-medium text-destructive">
                {dateError}
              </p>
            ) : null}

            <div
              role="group"
              aria-label="Rolling 14-day studio dates"
              className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4"
            >
              {dateOptions.map((dateStr) => {
                const isSelected = activeDate === dateStr;
                return (
                  <button
                    key={dateStr}
                    type="button"
                    onClick={() => handleDateSelect(dateStr)}
                    aria-pressed={isSelected}
                    className={cn(
                      "rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                      isSelected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card text-foreground hover:bg-muted/60",
                    )}
                  >
                    {formatShortChipDate(dateStr)}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset
            ref={slotSectionRef}
            tabIndex={-1}
            aria-describedby={slotError ? "step2-slot-error" : undefined}
            className="space-y-3 focus:outline-none"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <legend className="font-heading text-base font-semibold text-foreground">
                {sessionType === "ONE_ON_ONE" ? "3." : "2."} Select Time Slot{" "}
                <span aria-hidden="true" className="text-destructive">
                  *
                </span>
              </legend>
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                {formatISTDateLabel(activeDate)}
              </span>
            </div>

            {slotError ? (
              <p
                id="step2-slot-error"
                role="alert"
                className="text-sm font-medium text-destructive"
              >
                {slotError}
              </p>
            ) : null}

            {schedulesState.loading ? (
              <LoadingState cards={3} label="Checking live time slot availability" />
            ) : schedulesState.error ? (
              <ErrorState
                title="Could not load time slots"
                message={schedulesState.error}
                onRetry={loadSchedules}
              />
            ) : schedulesState.items.length === 0 ? (
              <EmptyState
                icon={CalendarX2}
                title="No sessions on this date"
                description={`No ${sessionType === "GROUP_CLASS" ? "group classes" : "one-on-one sessions"} match your selected program, studio${selectedTrainerId ? ", trainer," : ""} and date (${formatISTDateLabel(activeDate)}). Try another date or studio option.`}
                actionLabel={
                  selectedTrainerId
                    ? "Show All Trainers"
                    : activeDate !== dateOptions[0]
                      ? "Check Tomorrow's Slots"
                      : "Check Next Day's Slots"
                }
                onAction={() => {
                  if (selectedTrainerId) {
                    handleTrainerSelect("");
                  } else if (activeDate !== dateOptions[0]) {
                    handleDateSelect(dateOptions[0]);
                  } else {
                    handleDateSelect(dateOptions[1]);
                  }
                }}
              />
            ) : (
              <div className="space-y-3">
                {availableCount === 0 ? (
                  <Alert variant="warning" role="status">
                    <Info className="h-4 w-4" aria-hidden="true" />
                    <AlertTitle>All listed sessions on this date are full</AlertTitle>
                    <AlertDescription>
                      Please select another date or trainer to find an open spot.
                    </AlertDescription>
                  </Alert>
                ) : null}

                <div className="grid gap-3 sm:grid-cols-2">
                  {schedulesState.items.map((slot) => {
                    const isFull =
                      !slot.isAvailable ||
                      slot.spotsRemaining <= 0 ||
                      slot.availabilityStatus === "FULL";
                    const isSelected = selectedSchedule?.id === slot.id && !isFull;

                    return (
                      <button
                        key={slot.id}
                        type="button"
                        disabled={isFull}
                        aria-disabled={isFull}
                        aria-pressed={isSelected}
                        onClick={() => handleSlotSelect(slot)}
                        className={cn(
                          "flex flex-col justify-between gap-3 rounded-xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                          isFull &&
                            "cursor-not-allowed border-border bg-muted/50 opacity-75",
                          !isFull &&
                            isSelected &&
                            "border-primary bg-primary/10 ring-1 ring-primary/30",
                          !isFull &&
                            !isSelected &&
                            "border-border bg-card hover:border-primary/50 hover:bg-muted/40",
                        )}
                      >
                        <div className="flex w-full items-start justify-between gap-2">
                          <div className="flex items-center gap-2 font-heading text-base font-semibold text-foreground">
                            <Clock
                              className="h-4 w-4 shrink-0 text-primary"
                              aria-hidden="true"
                            />
                            <span>
                              {slot.startTime} – {slot.endTime} IST
                            </span>
                          </div>
                          {isFull ? (
                            <Badge variant="destructive">Fully Booked</Badge>
                          ) : isSelected ? (
                            <Badge variant="default">Selected</Badge>
                          ) : (
                            <Badge variant="success">
                              {slot.spotsRemaining}{" "}
                              {slot.spotsRemaining === 1 ? "spot" : "spots"} left
                            </Badge>
                          )}
                        </div>

                        <div className="space-y-1 text-xs text-muted-foreground">
                          <p className="flex items-center gap-1.5 text-foreground">
                            <User
                              className="h-3.5 w-3.5 shrink-0 text-primary"
                              aria-hidden="true"
                            />
                            <span>Trainer: {slot.trainer?.fullName}</span>
                          </p>
                          <p>
                            {isFull
                              ? `0 of ${slot.capacity} spots remaining (unavailable)`
                              : `${slot.spotsRemaining} of ${slot.capacity} spots available`}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </fieldset>

          <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={onBack}
              className="w-full sm:w-auto"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Service
            </Button>
            <Button type="submit" size="lg" className="w-full sm:w-auto">
              Continue to Details & Review
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
