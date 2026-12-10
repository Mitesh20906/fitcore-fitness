import { CalendarX2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function EmptyState({
  icon: Icon = CalendarX2,
  title = "Nothing found",
  description = "No matching items are available right now.",
  actionLabel,
  onAction,
  className,
}) {
  return (
    <Card className={cn("border-dashed", className)}>
      <CardContent className="flex flex-col items-center justify-center px-6 py-10 text-center">
        <div
          aria-hidden="true"
          className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-muted text-muted-foreground"
        >
          <Icon className="h-5 w-5" />
        </div>
        <h3 className="font-heading text-base font-semibold text-foreground">
          {title}
        </h3>
        <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
          {description}
        </p>
        {actionLabel && onAction ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onAction}
            className="mt-4"
          >
            {actionLabel}
          </Button>
        ) : null}
      </CardContent>
    </Card>
  );
}
