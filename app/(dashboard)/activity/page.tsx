"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, Database, Download, Search, XCircle } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { DecisionBadge } from "@/components/common/decision-badge";
import { ScoreBar } from "@/components/common/score-bar";
import { AddressChip } from "@/components/common/address-chip";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { useActions, useStats } from "@/lib/hooks/queries";
import { formatAmount, formatDate, shortId } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ActionRecord } from "@/types/api";

const FILTERS = ["All", "Approved", "Blocked", "Escalated"] as const;

function exportLogs(items: ActionRecord[]) {
  const rows = items.map((a) => ({
    eventId: a.onchainActionId,
    actionObject: a.actionId,
    agent: a.agentId,
    target: a.targetProgram,
    value: a.value,
    verdict: a.decision,
    riskScore: a.rawScore,
    createdAt: a.createdAt,
  }));
  const blob = new Blob([JSON.stringify(rows, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `levi-activity-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

export default function ActivityPage() {
  const stats = useStats();
  const actions = useActions({ limit: 200 });
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [q, setQ] = useState("");

  const items = actions.data?.items ?? [];
  const query = q.trim().toLowerCase();
  const filtered = items.filter((a) => {
    if (filter !== "All" && a.decision !== filter) return false;
    if (!query) return true;
    return (
      a.actionId.toLowerCase().includes(query) ||
      a.agentId.toLowerCase().includes(query) ||
      a.targetProgram.toLowerCase().includes(query) ||
      a.decision.toLowerCase().includes(query) ||
      a.onchainActionId.includes(query)
    );
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Activity"
        description="Complete audit trail of every agent action and the firewall's decision."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.isLoading ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-[104px] rounded-xl" />)
        ) : (
          <>
            <StatCard label="Total events" value={stats.data?.totalActions ?? 0} icon={Database} iconClassName="bg-sky-500/15 text-sky-400" hint="Real-time" />
            <StatCard label="Approved" value={stats.data?.byDecision.Approved ?? 0} icon={CheckCircle2} iconClassName="bg-emerald-500/15 text-emerald-400" />
            <StatCard label="Blocked" value={stats.data?.byDecision.Blocked ?? 0} icon={XCircle} iconClassName="bg-red-500/15 text-red-400" />
            <StatCard label="Escalated" value={stats.data?.byDecision.Escalated ?? 0} icon={Clock} iconClassName="bg-amber-500/15 text-amber-400" />
          </>
        )}
      </div>

      {/* toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border bg-card/80 p-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search actions…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="pl-8"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {FILTERS.map((f) => (
            <Button key={f} size="sm" variant={filter === f ? "default" : "outline"} onClick={() => setFilter(f)}>
              {f}
            </Button>
          ))}
        </div>
        <Button variant="outline" size="sm" onClick={() => exportLogs(filtered)} disabled={filtered.length === 0}>
          <Download className="size-4" />
          Export logs
        </Button>
      </div>

      {/* table */}
      <div className="rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Event ID</TableHead>
              <TableHead>Time</TableHead>
              <TableHead>Action</TableHead>
              <TableHead>Verdict</TableHead>
              <TableHead className="w-44">Risk score</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {actions.isLoading ? (
              <TableRow>
                <TableCell colSpan={5}>
                  <Skeleton className="h-40" />
                </TableCell>
              </TableRow>
            ) : filtered.length > 0 ? (
              filtered.map((a) => (
                <TableRow key={a.actionId}>
                  <TableCell>
                    <Link href={`/actions/${a.actionId}`} className="font-mono text-xs hover:underline">
                      #{a.onchainActionId} · {shortId(a.actionId, 4, 4)}
                    </Link>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">{formatDate(a.createdAt)}</TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-0.5">
                      <AddressChip value={a.targetProgram} kind="address" />
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {formatAmount(a.value)} MIST
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <DecisionBadge decision={a.decision} />
                  </TableCell>
                  <TableCell>
                    <ScoreBar score={a.rawScore} />
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className={cn("py-16 text-center text-sm text-muted-foreground")}>
                  No activities found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
