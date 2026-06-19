"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { DecisionBadge } from "@/components/common/decision-badge";
import { ScoreBar } from "@/components/common/score-bar";
import { AddressChip } from "@/components/common/address-chip";
import { TxLink } from "@/components/common/explorer-link";
import { ReasoningPanel } from "@/components/actions/reasoning-panel";
import { EscalationActions } from "@/components/actions/escalation-actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAction, useAgent, useSystemConfig } from "@/lib/hooks/queries";
import { formatAmount } from "@/lib/format";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b py-2.5 last:border-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm">{children}</span>
    </div>
  );
}

export default function ActionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const action = useAction(id);
  const config = useSystemConfig();
  const agent = useAgent(action.data?.agentId ?? "");

  return (
    <div className="space-y-6">
      <PageHeader title="Action detail" description="Verdict, score, and the analyst's reasoning.">
        <Link href="/activity" className={buttonVariants({ variant: "outline", size: "sm" })}>
          <ArrowLeft className="size-4" />
          Back
        </Link>
      </PageHeader>

      {action.isLoading ? (
        <Skeleton className="h-80 rounded-xl" />
      ) : !action.data ? (
        <p className="text-sm text-muted-foreground">
          {(action.error as Error)?.message ?? "Action not found."}
        </p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">
                Action #{action.data.onchainActionId}
              </CardTitle>
              <DecisionBadge decision={action.data.decision} />
            </CardHeader>
            <CardContent>
              <Row label="Threat score">
                <div className="w-56">
                  <ScoreBar
                    score={action.data.rawScore}
                    escalate={config.data?.thresholds.escalate}
                    block={config.data?.thresholds.block}
                  />
                </div>
              </Row>
              <Row label="Analyzer">
                <span className="font-mono text-xs">{action.data.analyzer}</span>
              </Row>
              <Row label="Agent">
                <Link href={`/agents/${action.data.agentId}`}>
                  <AddressChip value={action.data.agentId} link={false} />
                </Link>
              </Row>
              <Row label="Target program">
                <AddressChip value={action.data.targetProgram} kind="address" />
              </Row>
              <Row label="Value">
                <span className="font-mono text-xs">{formatAmount(action.data.value)}</span>
              </Row>
              <Row label="Action object">
                <AddressChip value={action.data.actionId} />
              </Row>
              {action.data.verdictDigest && (
                <Row label="Verdict tx">
                  <TxLink digest={action.data.verdictDigest} />
                </Row>
              )}
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Reasoning</CardTitle>
              </CardHeader>
              <CardContent>
                <ReasoningPanel inline={action.data.reasoning} hash={action.data.reasoningHash} />
              </CardContent>
            </Card>

            {action.data.decision === "Escalated" && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Resolve escalation</CardTitle>
                </CardHeader>
                <CardContent>
                  <EscalationActions actionId={action.data.actionId} owner={agent.data?.owner} />
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
