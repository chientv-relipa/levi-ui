"use client";

import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Clock,
  Coins,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { LeviWordmark } from "@/components/brand/levi-logo";
import { StatCard } from "@/components/dashboard/stat-card";
import { RiskTrendChart } from "@/components/dashboard/risk-trend-chart";
import { TrustedWallets } from "@/components/dashboard/trusted-wallets";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ActionsTable } from "@/components/actions/actions-table";
import { DecisionBadge } from "@/components/common/decision-badge";
import { AddressChip } from "@/components/common/address-chip";
import { EmptyState } from "@/components/common/empty-state";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useActions, useAgents, useStats, useSystemConfig } from "@/lib/hooks/queries";
import { formatScore, mistToSui, toneClasses } from "@/lib/format";
import { siteConfig } from "@/config/site";

export default function OverviewPage() {
  const stats = useStats();
  const agents = useAgents();
  const config = useSystemConfig();
  const recent = useActions({ limit: 100 });

  const actionItems = recent.data?.items ?? [];
  const maxThreat = agents.data?.items.reduce((m, a) => Math.max(m, a.threatScore), 0) ?? 0;
  const totalStrikes = agents.data?.items.reduce((s, a) => s + a.strikes, 0) ?? 0;
  const escalate = config.data?.thresholds.escalate ?? 40_000;
  const block = config.data?.thresholds.block ?? 70_000;
  const threatTone = maxThreat >= block ? "danger" : maxThreat >= escalate ? "warning" : "success";
  const threatLabel = maxThreat >= block ? "High" : maxThreat >= escalate ? "Elevated" : "Normal";
  const pending = stats.data?.byDecision.Escalated ?? 0;
  const incidents = actionItems
    .filter((a) => a.decision === "Blocked" || a.decision === "Escalated")
    .slice(0, 6);

  return (
    <div className="space-y-6">
      {/* hero */}
      <div className="relative overflow-hidden rounded-2xl border bg-gradient-to-br from-primary/15 via-card to-accent/25 p-6 md:p-8">
        <div className="bg-grid absolute inset-0 opacity-40" />
        <div className="relative flex flex-col gap-3">
          <LeviWordmark size="lg" tagline className="mb-1" />
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            <ShieldCheck className="size-3.5" /> Live firewall
          </span>
          <h1 className="max-w-2xl text-3xl font-semibold tracking-tight">
            Every agent action, <span className="text-gradient">scored before it lands</span>.
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground">{siteConfig.description}</p>
        </div>
      </div>

      {/* stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {stats.isLoading ? (
          Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-[120px] rounded-xl" />)
        ) : stats.isError ? (
          <div className="col-span-full">
            <EmptyState
              icon={ShieldAlert}
              title="Can't reach the relayer"
              description={(stats.error as Error)?.message}
            />
          </div>
        ) : (
          <>
            <StatCard
              label="Threat score"
              value={formatScore(maxThreat)}
              icon={ShieldCheck}
              iconClassName={toneClasses(threatTone)}
              badge={<Badge variant="outline" className={toneClasses(threatTone)}>{threatLabel}</Badge>}
            />
            <StatCard
              label="Total traces"
              value={stats.data!.totalActions}
              icon={Activity}
              iconClassName="bg-sky-500/15 text-sky-400"
              badge={<Badge variant="outline" className={toneClasses("info")}>Active monitoring</Badge>}
            />
            <StatCard
              label="Total fund saved"
              value={`${mistToSui(stats.data!.fundSavedMist)} SUI`}
              icon={Coins}
              iconClassName="bg-emerald-500/15 text-emerald-400"
              badge={<Badge variant="outline" className={toneClasses("success")}>Blocked + rejected</Badge>}
            />
            <StatCard
              label="Pending checks"
              value={pending}
              icon={Clock}
              iconClassName="bg-amber-500/15 text-amber-400"
              badge={
                <Badge variant="outline" className={toneClasses(pending > 0 ? "warning" : "muted")}>
                  {pending > 0 ? "Needs review" : "All clear"}
                </Badge>
              }
            />
            <StatCard
              label="Agent strikes"
              value={totalStrikes}
              icon={AlertTriangle}
              iconClassName="bg-red-500/15 text-red-400"
              badge={
                <Badge variant="outline" className={toneClasses("danger")}>
                  {totalStrikes > 0 ? `${totalStrikes} total` : "System protected"}
                </Badge>
              }
            />
          </>
        )}
      </div>

      {/* activity / whitelists */}
      <Tabs defaultValue="activity" className="space-y-4">
        <TabsList>
          <TabsTrigger value="activity">Recent Activity</TabsTrigger>
          <TabsTrigger value="whitelists">Whitelists</TabsTrigger>
        </TabsList>

        <TabsContent value="activity">
          <div className="grid gap-6 lg:grid-cols-3">
        <Card className="card-hover lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Recent activity</CardTitle>
              <p className="text-sm text-muted-foreground">What your agents have been doing.</p>
            </div>
            <Link href="/activity" className="text-xs text-primary hover:underline">
              View all →
            </Link>
          </CardHeader>
          <CardContent>
            {recent.isLoading ? (
              <Skeleton className="h-64" />
            ) : actionItems.length > 0 ? (
              <ActionsTable items={actionItems.slice(0, 8)} />
            ) : (
              <EmptyState icon={Activity} title="No recent activity" description="Actions will appear here once your agents submit them." />
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="card-hover">
            <CardHeader>
              <CardTitle className="text-base">Risk trend</CardTitle>
              <p className="text-sm text-muted-foreground">Avg threat score · last 7 days</p>
            </CardHeader>
            <CardContent>
              {recent.isLoading ? <Skeleton className="h-[200px]" /> : <RiskTrendChart actions={actionItems} />}
            </CardContent>
          </Card>

          <Card className="card-hover">
            <CardHeader>
              <CardTitle className="text-base">Incident highlights</CardTitle>
            </CardHeader>
            <CardContent>
              {incidents.length > 0 ? (
                <ul className="space-y-2">
                  {incidents.map((a) => (
                    <li key={a.actionId}>
                      <Link
                        href={`/actions/${a.actionId}`}
                        className="flex items-center justify-between gap-2 rounded-md border px-3 py-2 hover:bg-muted/50"
                      >
                        <AddressChip value={a.targetProgram} kind="address" link={false} />
                        <DecisionBadge decision={a.decision} />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="py-6 text-center text-sm text-muted-foreground">No incident highlights</p>
              )}
            </CardContent>
          </Card>
        </div>
          </div>
        </TabsContent>

        <TabsContent value="whitelists">
          <TrustedWallets agents={agents.data?.items ?? []} />
        </TabsContent>
      </Tabs>

      {/* quick links */}
      <div className="flex flex-wrap gap-2">
        <Link href="/activity" className={buttonVariants({ variant: "outline", size: "sm" })}>
          <ShieldAlert className="size-4" />
          View activity
        </Link>
        <Link href="/my-agents" className={buttonVariants({ variant: "outline", size: "sm" })}>
          Manage agents
          <ArrowRight className="size-4" />
        </Link>
      </div>
    </div>
  );
}
