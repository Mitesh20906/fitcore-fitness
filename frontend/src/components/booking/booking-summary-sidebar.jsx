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
          <div className="flex items-start gap-2.5">
            <Dumbbell
              className="mt-0.5 h-4 w-4 shrink-0 text-primary"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <dt className="text-xs font-medium text-muted-foreground">
                Program
              </dt>
              <dd className="font-medium text-foreground">
                {program ? program.name : "Not selected yet"}
              </dd>
              {program ? (
                <p className="text-xs text-muted-foreground">
                  {program.durationMinutes} min · {program.difficultyLevel}
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <MapPin
              className="mt-0.5 h-4 w-4 shrink-0 text-primary"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <dt className="text-xs font-medium text-muted-foreground">
                Studio Location
              </dt>
              <dd className="font-medium text-foreground">
                {location ? location.name : "Not selected yet"}
              </dd>
              {location ? (
                <p className="text-xs text-muted-foreground">{location.city}</p>
              ) : null}
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Users
              className="mt-0.5 h-4 w-4 shrink-0 text-primary"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <dt className="text-xs font-medium text-muted-foreground">
                Session Format
              </dt>
              <dd className="font-medium text-foreground">
                {formatSessionTypeLabel(sessionType)}
              </dd>
            </div>
          </div>

          <Separator />

          <div className="flex items-start gap-2.5">
            <Calendar
              className="mt-0.5 h-4 w-4 shrink-0 text-primary"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <dt className="text-xs font-medium text-muted-foreground">
                Date (IST)
              </dt>
              <dd className="font-medium text-foreground">
                {schedule?.sessionDate
                  ? formatISTDateLabel(schedule.sessionDate)
                  : selectedDate
                    ? formatISTDateLabel(selectedDate)
                    : "Not selected yet"}
              </dd>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Clock
              className="mt-0.5 h-4 w-4 shrink-0 text-primary"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <dt className="text-xs font-medium text-muted-foreground">
                Time Slot
              </dt>
              <dd className="font-medium text-foreground">
                {schedule
                  ? `${schedule.startTime} – ${schedule.endTime} IST`
                  : "Not selected yet"}
              </dd>
              {schedule ? (
                <p className="text-xs text-muted-foreground">
                  {schedule.spotsRemaining} of {schedule.capacity}{" "}
                  {schedule.spotsRemaining === 1 ? "spot" : "spots"} left
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <User
              className="mt-0.5 h-4 w-4 shrink-0 text-primary"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <dt className="text-xs font-medium text-muted-foreground">
                Trainer
              </dt>
              <dd className="font-medium text-foreground">
                {effectiveTrainer
                  ? effectiveTrainer.fullName
                  : sessionType === "GROUP_CLASS"
                    ? "Assigned on slot selection"
                    : "Not selected yet"}
              </dd>
              {effectiveTrainer?.specialty ? (
                <p className="text-xs text-muted-foreground">
                  {effectiveTrainer.specialty}
                </p>
              ) : null}
            </div>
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
