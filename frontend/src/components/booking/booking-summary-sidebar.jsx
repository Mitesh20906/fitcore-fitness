"use client";

import {
  Calendar,
  Clock,
  Dumbbell,
  MapPin,
  User,
  Users,
} from "lucide-react";
import { formatISTDateLabel } from "@/lib/booking-validation";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

function formatSessionTypeLabel(sessionType) {
  if (sessionType === "GROUP_CLASS") return "Group Class";
  if (sessionType === "ONE_ON_ONE") return "One-on-One Personal Training";
  return "Not selected";
}

export default function BookingSummarySidebar({
  program,
  location,
  sessionType,
  selectedDate,
  schedule,
  trainer,
  customer,
  currentStep,
}) {
  const effectiveTrainer = schedule?.trainer || trainer || null;

  return (
    <Card className="border-border bg-card shadow-sm lg:sticky lg:top-24">
      <CardHeader className="space-y-1.5 pb-4">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="font-heading text-lg font-semibold">
            Booking Summary
          </CardTitle>
          <Badge variant="outline">Step {currentStep} of 3</Badge>
        </div>
        <CardDescription>
          Live overview of your selected session details.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4 text-sm">
        <dl className="space-y-3">
          <div className="space-y-0.5">
            <dt className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <Dumbbell
                className="h-3.5 w-3.5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span>Program</span>
            </dt>
            <dd className="pl-5.5 font-medium text-foreground">
              {program ? program.name : "Not selected yet"}
              {program ? (
                <span className="block text-xs font-normal text-muted-foreground">
                  {program.durationMinutes} min · {program.difficultyLevel}
                </span>
              ) : null}
            </dd>
          </div>

          <div className="space-y-0.5">
            <dt className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <MapPin
                className="h-3.5 w-3.5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span>Studio Location</span>
            </dt>
            <dd className="pl-5.5 font-medium text-foreground">
              {location ? location.name : "Not selected yet"}
              {location ? (
                <span className="block text-xs font-normal text-muted-foreground">
                  {location.city}
                </span>
              ) : null}
            </dd>
          </div>

          <div className="space-y-0.5">
            <dt className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <Users
                className="h-3.5 w-3.5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span>Session Format</span>
            </dt>
            <dd className="pl-5.5 font-medium text-foreground">
              {formatSessionTypeLabel(sessionType)}
            </dd>
          </div>
        </dl>

        <Separator />

        <dl className="space-y-3">
          <div className="space-y-0.5">
            <dt className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <Calendar
                className="h-3.5 w-3.5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span>Date (IST)</span>
            </dt>
            <dd className="pl-5.5 font-medium text-foreground">
              {schedule?.sessionDate
                ? formatISTDateLabel(schedule.sessionDate)
                : selectedDate
                  ? formatISTDateLabel(selectedDate)
                  : "Not selected yet"}
            </dd>
          </div>

          <div className="space-y-0.5">
            <dt className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <Clock
                className="h-3.5 w-3.5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span>Time Slot</span>
            </dt>
            <dd className="pl-5.5 font-medium text-foreground">
              {schedule
                ? `${schedule.startTime} – ${schedule.endTime} IST`
                : "Not selected yet"}
              {schedule ? (
                <span className="block text-xs font-normal text-muted-foreground">
                  {schedule.spotsRemaining} of {schedule.capacity}{" "}
                  {schedule.spotsRemaining === 1 ? "spot" : "spots"} left
                </span>
              ) : null}
            </dd>
          </div>

          <div className="space-y-0.5">
            <dt className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <User
                className="h-3.5 w-3.5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span>Trainer</span>
            </dt>
            <dd className="pl-5.5 font-medium text-foreground">
              {effectiveTrainer
                ? effectiveTrainer.fullName
                : sessionType === "GROUP_CLASS"
                  ? "Assigned on slot selection"
                  : "Not selected yet"}
              {effectiveTrainer?.specialty ? (
                <span className="block text-xs font-normal text-muted-foreground">
                  {effectiveTrainer.specialty}
                </span>
              ) : null}
            </dd>
          </div>
        </dl>

        {customer?.customerName || customer?.customerEmail || customer?.customerPhone ? (
          <>
            <Separator />
            <div className="space-y-1.5 text-xs">
              <p className="font-heading text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Guest Details
              </p>
              {customer.customerName ? (
                <p className="truncate font-medium text-foreground">
                  {customer.customerName}
                </p>
              ) : null}
              {customer.customerEmail ? (
                <p className="truncate text-muted-foreground">
                  {customer.customerEmail}
                </p>
              ) : null}
              {customer.customerPhone ? (
                <p className="text-muted-foreground">{customer.customerPhone}</p>
              ) : null}
            </div>
          </>
        ) : null}
      </CardContent>
    </Card>
  );
}
