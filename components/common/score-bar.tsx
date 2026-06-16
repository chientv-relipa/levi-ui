import { cn } from "@/lib/utils";
import { scorePercent, formatScore } from "@/lib/format";

/** A 0..100000 score rendered as a bar, colored by the escalate/block thresholds,
 *  with subtle tick marks where those thresholds sit. */
export function ScoreBar({
  score,
  escalate = 40_000,
  block = 70_000,
  showValue = true,
  className,
}: {
  score: number;
  escalate?: number;
  block?: number;
  showValue?: boolean;
  className?: string;
}) {
  const pct = scorePercent(score);
  const fill =
    score >= block ? "bg-red-500" : score >= escalate ? "bg-amber-500" : "bg-emerald-500";

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="relative h-2 w-full min-w-24 overflow-hidden rounded-full bg-muted">
        <div className={cn("h-full rounded-full transition-all", fill)} style={{ width: `${pct}%` }} />
        <span
          className="absolute top-0 h-full w-px bg-amber-500/50"
          style={{ left: `${scorePercent(escalate)}%` }}
        />
        <span
          className="absolute top-0 h-full w-px bg-red-500/50"
          style={{ left: `${scorePercent(block)}%` }}
        />
      </div>
      {showValue && (
        <span className="w-12 shrink-0 text-right font-mono text-xs tabular-nums text-muted-foreground">
          {formatScore(score)}
        </span>
      )}
    </div>
  );
}
