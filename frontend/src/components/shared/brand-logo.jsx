import Link from "next/link";
import { Dumbbell } from "lucide-react";
import { cn } from "@/lib/utils";

export default function BrandLogo({ href = "/", showTagline = false, className }) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className
      )}
    >
      <span
        aria-hidden="true"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm"
      >
        <Dumbbell className="h-5 w-5" />
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-heading text-lg font-bold tracking-tight text-foreground">
          FitCore <span className="text-primary">Fitness</span>
        </span>
        {showTagline ? (
          <span className="mt-1 text-xs font-medium text-muted-foreground">
            Train Strong. Live Better.
          </span>
        ) : null}
      </span>
    </Link>
  );
}
