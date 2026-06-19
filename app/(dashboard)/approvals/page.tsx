"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, ShieldAlert, ShieldCheck, XCircle } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { DecisionBadge } from "@/components/common/decision-badge";
import { ScoreBar } from "@/components/common/score-bar";
import { AddressChip } from "@/components/common/address-chip";
import { ReasoningPanel } from "@/components/actions/reasoning-panel";
import { EscalationActions } from "@/components/actions/escalation-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useApprovals, useAgent, useSystemConfig } from "@/lib/hooks/queries";
import { formatAmount, SEVERITY_TONE, shortId, toneClasses } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ApprovalItem, Severity } from "@/types/api";

const FILTERS: Array<"ALL" | Severity> = ["ALL", "CRITICAL", "HIGH", "MEDIUM"];

function DetailPanel({ item }: { item: ApprovalItem }) {
  const config = useSystemConfig();
  const agent = useAgent(item.agentId);
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className={toneClasses(SEVERITY_TONE[item.severity])}>
            {item.severity}
          </Badge>
          <DecisionBadge decision={item.decision} />
        </div>
        <span className="font-mono text-xs text-muted-foreground">#{item.onchainActionId}</span>
      </div>

      <ScoreBar
        score={item.rawScore}
        escalate={config.data?.thresholds.escalate}
        block={config.data?.thresholds.block}
      />

      <div className="space-y-2 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Agent</span>
          <Link href={`/agents/${item.agentId}`}>
            <AddressChip value={item.agentId} link={false} />
          </Link>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Target</span>
          <AddressChip value={item.targetProgram} kind="address" />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Value</span>
          <span className="font-mono text-xs">{formatAmount(item.value)}</span>
        </div>
      </div>

      <div className="rounded-lg border bg-muted/30 p-3">
        <p className="mb-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
          Why it was escalated
        </p>
        <ReasoningPanel inline={item.reasoning} hash={item.reasoningHash} />
      </div>

      <EscalationActions actionId={item.actionId} owner={agent.data?.owner} />
    </div>
  );
}

export default function ApprovalsPage() {
  const approvals = useApprovals();
  const [filter, setFilter] = useState<"ALL" | Severity>("ALL");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const items = approvals.data?.items ?? [];
  const filtered = filter === "ALL" ? items : items.filter((i) => i.severity === filter);
  const selected = items.find((i) => i.actionId === selectedId) ?? null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Security Approvals"
        description="Human-in-the-loop verification for high-risk agent decisions."
      >
        <Badge variant="outline" className={cn("gap-1.5", toneClasses("success"))}>
          <span className="size-1.5 animate-pulse rounded-full bg-emerald-500" />
          Live monitoring
        </Badge>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {approvals.isLoading ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-[104px] rounded-xl" />)
        ) : (
          <>
            <StatCard label="Pending" value={approvals.data?.pending ?? 0} icon={Clock} iconClassName="bg-amber-500/15 text-amber-400" />
            <StatCard label="Critical" value={approvals.data?.critical ?? 0} icon={ShieldAlert} iconClassName="bg-red-500/15 text-red-400" />
            <StatCard label="Approved" value={approvals.data?.approved ?? 0} icon={CheckCircle2} iconClassName="bg-emerald-500/15 text-emerald-400" />
            <StatCard label="Blocked" value={approvals.data?.blocked ?? 0} icon={XCircle} iconClassName="bg-red-500/15 text-red-400" />
          </>
        )}
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        {/* review queue */}
        <Card className="card-hover">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Review queue</CardTitle>
            <Badge variant="outline" className="text-muted-foreground">
              {filtered.length} request{filtered.length === 1 ? "" : "s"}
            </Badge>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {FILTERS.map((f) => (
                <Button
                  key={f}
                  size="xs"
                  variant={filter === f ? "default" : "outline"}
                  onClick={() => setFilter(f)}
                >
                  {f}
                </Button>
              ))}
            </div>

            {approvals.isLoading ? (
              <Skeleton className="h-48" />
            ) : filtered.length > 0 ? (
              <ul className="space-y-2">
                {filtered.map((item) => (
                  <li key={item.actionId}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(item.actionId)}
                      className={cn(
                        "block w-full rounded-lg border px-3 py-2.5 text-left transition-colors hover:bg-muted/50",
                        selectedId === item.actionId
                          ? "border-primary/40 bg-primary/5"
                          : "border-border",
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Badge
                          variant="outline"
                          className={cn("text-[10px]", toneClasses(SEVERITY_TONE[item.severity]))}
                        >
                          {item.severity}
                        </Badge>
                        <span className="font-mono text-[11px] text-muted-foreground">
                          #{item.onchainActionId}
                        </span>
                      </div>
                      <div className="mt-1.5 truncate font-mono text-xs text-muted-foreground">
                        → {shortId(item.targetProgram, 10, 6)}
                      </div>
                      <ScoreBar score={item.rawScore} className="mt-2" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed py-12 text-center">
                <ShieldCheck className="size-8 text-emerald-500/60" />
                <p className="font-medium">Queue empty</p>
                <p className="text-sm text-muted-foreground">All security requests have been processed.</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* detail / verification */}
        <Card className="card-hover">
          <CardHeader>
            <CardTitle className="text-base">Verification</CardTitle>
          </CardHeader>
          <CardContent>
            {selected ? (
              <DetailPanel item={selected} />
            ) : (
              <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
                <span className="flex size-14 items-center justify-center rounded-2xl bg-muted">
                  <ShieldCheck className="size-7 text-muted-foreground" />
                </span>
                <p className="font-medium">Awaiting selection</p>
                <p className="max-w-xs text-sm text-muted-foreground">
                  Select a request from the queue to start human-in-the-loop verification.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
