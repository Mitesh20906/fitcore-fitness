import { CheckCircle2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { cn } from "@/lib/utils";

export default function SuccessState({
  title = "Completed successfully",
  message,
  action,
  className,
}) {
  return (
    <Alert variant="success" role="status" className={cn("p-4", className)}>
      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <AlertTitle>{title}</AlertTitle>
          {message ? <AlertDescription>{message}</AlertDescription> : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
    </Alert>
  );
}
