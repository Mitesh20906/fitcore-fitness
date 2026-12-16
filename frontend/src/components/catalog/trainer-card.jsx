import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Award, Briefcase, MapPin } from "lucide-react";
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
import { buildBookingHref } from "@/lib/constants";

export default function TrainerCard({ trainer, priority = false }) {
  const hasPortraitPhoto = trainer.slug === "aarav-mehta";

  return (
    <Card className="flex h-full flex-col overflow-hidden pt-0 shadow-sm transition-shadow hover:shadow-md">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
        <Image
          src={trainer.imageUrl || "/images/trainers/aarav-mehta.jpg"}
          alt={
            hasPortraitPhoto
              ? `${trainer.fullName} — ${trainer.specialty} coach portrait`
              : `${trainer.fullName} — ${trainer.specialty} illustrative coach profile card`
          }
          fill
          priority={priority}
          fetchPriority={priority ? "high" : undefined}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover object-top"
        />
      </div>

      <CardHeader className="space-y-1.5 pb-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant="secondary">{trainer.specialty}</Badge>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
            <Briefcase className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            {trainer.experienceYears} yrs exp
          </span>
        </div>
        <CardTitle className="font-heading text-lg font-bold">
          {trainer.fullName}
        </CardTitle>
        <CardDescription className="text-sm leading-relaxed">
          {trainer.bio}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-2 pt-2 text-xs text-muted-foreground">
        <div className="flex items-start gap-2">
          <Award className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <span>{trainer.certifications}</span>
        </div>
        {trainer.location ? (
          <div className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <span>{trainer.location.name}</span>
          </div>
        ) : null}
      </CardContent>

      <CardFooter className="mt-auto border-t border-border pt-4">
        <Button asChild variant="outline" className="w-full">
          <Link
            href={buildBookingHref({
              trainer: trainer.id,
              location: trainer.location?.id,
            })}
          >
            Book with {trainer.fullName.split(" ")[0]}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
