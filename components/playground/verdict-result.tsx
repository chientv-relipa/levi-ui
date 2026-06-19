import Link from "next/link";
import { DecisionBadge } from "@/components/common/decision-badge";
import { ScoreBar } from "@/components/common/score-bar";
import { TxLink } from "@/components/common/explorer-link";
import { ReasoningPanel } from "@/components/actions/reasoning-panel";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { SubmitResult } from "@/types/api";

export function VerdictResult({
  result,
  thresholds,
}: {
  result: SubmitResult;
  thresholds?: { escalate: number; block: number };
}) {
  const v = result.verdict;
  return (
    <Card className="card-hover">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Verdict</CardTitle>
        <DecisionBadge decision={v.decision} />
      </CardHeader>
      <CardContent className="space-y-4">
        <ScoreBar score={v.rawScore} escalate={thresholds?.escalate} block={thresholds?.block} />
        <p className="text-xs text-muted-foreground">
          Analyzer: <span className="font-mono">{v.analyzer}</span>
        </p>
        <div className="rounded-lg border bg-muted/30 p-3">
          <p className="mb-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
            Reasoning
          </p>
          <ReasoningPanel inline={v.reasoning} hash={v.reasoningHash} />
        </div>
        <div className="flex items-center gap-4 text-xs">
          <TxLink digest={result.digest} />
          <Link href={`/actions/${result.actionId}`} className="hover:underline">
            View action →
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
