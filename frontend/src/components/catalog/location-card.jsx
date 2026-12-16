import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock, Mail, MapPin, Phone, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { buildBookingHref } from "@/lib/constants";

export default function LocationCard({ location, priority = false }) {
  return (
    <Card className="flex h-full flex-col overflow-hidden pt-0 shadow-sm transition-shadow hover:shadow-md">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
        <Image
          src={location.imageUrl || "/images/locations/downtown-flagship.jpg"}
          alt={`${location.name} interior in ${location.city}`}
          fill
          priority={priority}
          fetchPriority={priority ? "high" : undefined}
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover"
        />
      </div>

      <CardHeader className="space-y-2 pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant="outline">{location.city} · Sample Studio</Badge>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
            <Users className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            {location.activeTrainersCount ?? 0} Coaches
          </span>
        </div>
        <CardTitle className="font-heading text-lg font-bold leading-snug">
          {location.name}
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-3 text-sm text-muted-foreground">
        <div className="flex items-start gap-2">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <span>
            {location.addressLine}, {location.city} {location.postalCode}
          </span>
        </div>
        <div className="flex items-start gap-2">
          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <span>{location.openingHours}</span>
        </div>
        <div className="flex items-center gap-2">
          <Phone className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <span>{location.phone}</span>
        </div>
        <div className="flex items-center gap-2">
          <Mail className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <span className="truncate">{location.email}</span>
        </div>

        {Array.isArray(location.amenities) && location.amenities.length > 0 ? (
          <div className="flex flex-wrap gap-1.5 pt-2">
            {location.amenities.map((amenity) => (
              <Badge key={amenity} variant="secondary" className="text-xs font-normal">
                {amenity}
              </Badge>
            ))}
          </div>
        ) : null}
      </CardContent>

      <CardFooter className="mt-auto border-t border-border pt-4">
        <Button asChild className="w-full">
          <Link href={buildBookingHref({ location: location.id })}>
            Book at This Studio
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
