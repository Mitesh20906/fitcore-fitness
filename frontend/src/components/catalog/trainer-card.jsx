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

function getInitials(fullName) {
  if (!fullName) return "FC";
  const parts = fullName.trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

export default function TrainerCard({ trainer }) {
  const initials = getInitials(trainer.fullName);

  return (
    <Card className="flex h-full flex-col overflow-hidden pt-0 shadow-sm transition-shadow hover:shadow-md">
      {/* Uniform Studio Avatar Header (portrait files preserved under public/images/trainers) */}
      <div className="flex items-center gap-4 border-b border-border bg-muted/50 px-6 py-5">
        <div
          aria-hidden="true"
          className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary/10 font-heading text-xl font-bold text-primary ring-2 ring-primary/25"
        >
          {initials}
        </div>
        <div className="min-w-0 space-y-1.5">
          <Badge variant="secondary" className="max-w-full truncate">
            {trainer.specialty}
          </Badge>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1 font-medium">
              <Briefcase className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              {trainer.experienceYears} yrs exp
            </span>
            <span>Illustrative coach</span>
          </div>
        </div>
      </div>

      <CardHeader className="space-y-1.5 pb-2 pt-5">
        <CardTitle className="font-heading text-lg font-bold">
          {trainer.fullName}
        </CardTitle>
        <CardDescription className="line-clamp-3 text-sm leading-relaxed">
          {trainer.bio}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-2 pt-1 text-xs text-muted-foreground">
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
