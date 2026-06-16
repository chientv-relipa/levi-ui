import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { DECISION_TONE, toneClasses } from "@/lib/format";
import type { Decision } from "@/types/api";

export function DecisionBadge({ decision, className }: { decision: Decision; className?: string }) {
  return (
    <Badge
      variant="outline"
      className={cn("font-medium", toneClasses(DECISION_TONE[decision] ?? "muted"), className)}
    >
      {decision}
    </Badge>
  );
}
