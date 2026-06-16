import Link from "next/link";
import { DecisionBadge } from "@/components/common/decision-badge";
import { ScoreBar } from "@/components/common/score-bar";
import { TxLink } from "@/components/common/explorer-link";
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
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Verdict</CardTitle>
        <DecisionBadge decision={v.decision} />
      </CardHeader>
      <CardContent className="space-y-4">
        <ScoreBar score={v.rawScore} escalate={thresholds?.escalate} block={thresholds?.block} />
        <p className="text-xs text-muted-foreground">
          Analyzer: <span className="font-mono">{v.analyzer}</span>
        </p>
        <p className="whitespace-pre-wrap text-sm leading-relaxed">{v.reasoning}</p>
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
