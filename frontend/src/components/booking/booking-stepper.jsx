"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = [
  { number: 1, shortLabel: "Service", title: "Select Service" },
  { number: 2, shortLabel: "Schedule", title: "Date, Time & Trainer" },
  { number: 3, shortLabel: "Review", title: "Details & Review" },
];

export default function BookingStepper({ currentStep, onStepSelect }) {
  return (
    <nav aria-label="Booking progress" className="w-full">
      <ol className="grid grid-cols-3 gap-2 sm:gap-4">
        {STEPS.map((step) => {
          const isCurrent = step.number === currentStep;
          const isCompleted = step.number < currentStep;
          const canJumpBack = isCompleted && typeof onStepSelect === "function";

          const content = (
            <div
              className={cn(
                "flex h-full flex-col gap-1.5 rounded-xl border p-3 text-left transition-colors sm:p-4",
                isCurrent &&
                  "border-primary bg-primary/10 text-foreground ring-1 ring-primary/30",
                isCompleted &&
                  "border-success-border bg-success-surface/60 text-foreground hover:bg-success-surface",
                !isCurrent &&
                  !isCompleted &&
                  "border-border bg-card text-muted-foreground",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={cn(
                    "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                    isCurrent && "bg-primary text-primary-foreground",
                    isCompleted && "bg-success text-white",
                    !isCurrent &&
                      !isCompleted &&
                      "bg-muted text-muted-foreground",
                  )}
                >
                  {isCompleted ? (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    step.number
                  )}
                </span>
                <span className="hidden text-[11px] font-medium uppercase tracking-wide text-muted-foreground sm:inline">
                  {isCompleted
                    ? "Completed"
                    : isCurrent
                      ? "Current"
                      : "Upcoming"}
                </span>
              </div>

              <div className="min-w-0">
                <p className="font-heading text-xs font-semibold text-foreground sm:hidden">
                  {step.shortLabel}
                </p>
                <p className="hidden font-heading text-sm font-semibold text-foreground sm:block">
                  {step.title}
                </p>
                <span className="sr-only">
                  {isCompleted
                    ? "(completed)"
                    : isCurrent
                      ? "(current step)"
                      : "(upcoming)"}
                </span>
              </div>
            </div>
          );

          return (
            <li
              key={step.number}
              aria-current={isCurrent ? "step" : undefined}
              className="min-w-0"
            >
              {canJumpBack ? (
                <button
                  type="button"
                  onClick={() => onStepSelect(step.number)}
                  className="block h-full w-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  {content}
                </button>
              ) : (
                content
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
