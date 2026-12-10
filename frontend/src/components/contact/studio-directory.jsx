"use client";

import { useCallback } from "react";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { fetchLocations } from "@/lib/api";
import { useAsyncData } from "@/lib/use-async-data";
import LoadingState from "@/components/shared/loading-state";
import ErrorState from "@/components/shared/error-state";
import EmptyState from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function StudioDirectory() {
  const fetcher = useCallback((signal) => fetchLocations({ signal }), []);
  const { loading, error, data: locations, reload } = useAsyncData(
    fetcher,
    [],
    []
  );

  if (loading) {
    return <LoadingState cards={3} label="Loading studio contact directory" />;
  }

  if (error) {
    return (
      <ErrorState
        title="Studio directory unavailable"
        message={error}
        onRetry={reload}
      />
    );
  }

  if (locations.length === 0) {
    return (
      <EmptyState
        title="No studios listed"
        description="Use our general enquiry email and phone line above to reach the FitCore team."
      />
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-3">
      {locations.map((loc) => (
        <Card key={loc.id} className="shadow-sm">
          <CardHeader className="space-y-2 pb-3">
            <Badge variant="outline" className="w-fit">
              {loc.city} · Sample Studio
            </Badge>
            <CardTitle className="font-heading text-lg font-bold">
              {loc.name}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-sm text-muted-foreground">
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <span>
                {loc.addressLine}, {loc.city} {loc.postalCode}
              </span>
            </div>
            <div className="flex items-start gap-2">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <span>{loc.openingHours}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <span>{loc.phone}</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <span className="truncate">{loc.email}</span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
