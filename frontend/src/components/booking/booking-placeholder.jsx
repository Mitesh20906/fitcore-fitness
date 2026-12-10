"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, CalendarClock, CheckCircle2 } from "lucide-react";
import { fetchLocations, fetchPrograms, fetchTrainers } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function BookingPlaceholder() {
  const searchParams = useSearchParams();
  const programId = searchParams.get("program") || "";
  const locationId = searchParams.get("location") || "";
  const trainerId = searchParams.get("trainer") || "";

  const [contextNames, setContextNames] = useState({
    programName: "",
    locationName: "",
    trainerName: "",
  });

  useEffect(() => {
    if (!programId && !locationId && !trainerId) return;
    const controller = new AbortController();

    Promise.all([
      programId ? fetchPrograms({}, { signal: controller.signal }).catch(() => []) : Promise.resolve([]),
      locationId ? fetchLocations({ signal: controller.signal }).catch(() => []) : Promise.resolve([]),
      trainerId ? fetchTrainers({}, { signal: controller.signal }).catch(() => []) : Promise.resolve([]),
    ]).then(([programs, locations, trainers]) => {
      if (controller.signal.aborted) return;
      const prog = programs.find((p) => p.id === programId);
      const loc = locations.find((l) => l.id === locationId);
      const tr = trainers.find((t) => t.id === trainerId);
      setContextNames({
        programName: prog?.name || "",
        locationName: loc?.name || "",
        trainerName: tr?.fullName || "",
      });
    });

    return () => controller.abort();
  }, [programId, locationId, trainerId]);

  const hasSelection = Boolean(programId || locationId || trainerId);

  return (
    <Card className="mx-auto max-w-2xl shadow-md">
      <CardHeader className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>Phase 5 Milestone</Badge>
          <Badge variant="outline">Preview Placeholder</Badge>
        </div>
        <div className="flex items-center gap-3">
          <div
            aria-hidden="true"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground"
          >
            <CalendarClock className="h-5 w-5" />
          </div>
          <div>
            <CardTitle className="font-heading text-2xl font-bold">
              Online Booking Opens in Phase 5
            </CardTitle>
            <CardDescription className="mt-1">
              Our interactive 3-step session booking wizard is scheduled for the next milestone.
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-5 text-sm text-muted-foreground">
        <p className="leading-relaxed">
          In Phase 5, you will be able to select a fitness program, studio location, session format, live date/time slot in IST, and confirm your reservation with instant booking reference generation.
        </p>

        {hasSelection ? (
          <div className="rounded-lg border border-border bg-muted/60 p-4">
            <p className="font-heading text-sm font-semibold text-foreground">
              Preserved Selection Context
            </p>
            <ul className="mt-2 space-y-1.5 text-sm">
              {programId ? (
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span>
                    Program:{" "}
                    <strong className="text-foreground">
                      {contextNames.programName || "Selected program"}
                    </strong>
                  </span>
                </li>
              ) : null}
              {locationId ? (
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span>
                    Studio:{" "}
                    <strong className="text-foreground">
                      {contextNames.locationName || "Selected studio"}
                    </strong>
                  </span>
                </li>
              ) : null}
              {trainerId ? (
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span>
                    Coach:{" "}
                    <strong className="text-foreground">
                      {contextNames.trainerName || "Selected coach"}
                    </strong>
                  </span>
                </li>
              ) : null}
            </ul>
          </div>
        ) : null}
      </CardContent>

      <CardFooter className="flex flex-wrap gap-3 border-t border-border pt-5">
        <Button asChild variant="outline">
          <Link href="/programs">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Browse Programs
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/locations">Explore Studios</Link>
        </Button>
        <Button asChild>
          <Link href="/contact">Contact Studio Desk</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
