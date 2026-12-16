import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock, Layers } from "lucide-react";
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
import { buildBookingHref, CATEGORY_LABELS } from "@/lib/constants";

export default function ProgramCard({ program, priority = false }) {
  const categoryLabel = CATEGORY_LABELS[program.category] || program.category;
  const sessionLabels = [];
  if (program.supportsGroup) sessionLabels.push("Group Class");
  if (program.supportsOneOnOne) sessionLabels.push("1-on-1");

  return (
    <Card className="flex h-full flex-col overflow-hidden pt-0 shadow-sm transition-shadow hover:shadow-md">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
        <Image
          src={program.imageUrl || "/images/programs/strength.jpg"}
          alt={`${program.name} — ${categoryLabel} studio session`}
          fill
          priority={priority}
          fetchPriority={priority ? "high" : undefined}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
          className="object-cover"
        />
      </div>

      <CardHeader className="space-y-2 pb-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant="secondary">{categoryLabel}</Badge>
          <span className="text-xs font-medium text-muted-foreground">
            {program.difficultyLevel}
          </span>
        </div>
        <CardTitle className="font-heading text-lg font-bold leading-snug">
          {program.name}
        </CardTitle>
        <CardDescription className="line-clamp-3 text-sm leading-relaxed">
          {program.description || program.shortDescription}
        </CardDescription>
      </CardHeader>

      <CardContent className="mt-auto space-y-2 pt-2 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <span>{program.durationMinutes} minutes per session</span>
        </div>
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <span>Formats: {sessionLabels.join(" · ") || "Studio Session"}</span>
        </div>
      </CardContent>

      <CardFooter className="border-t border-border pt-4">
        <Button asChild className="w-full">
          <Link href={buildBookingHref({ program: program.id })}>
            Book Program
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
