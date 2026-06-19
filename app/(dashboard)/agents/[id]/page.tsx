"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Activity,
  ArrowRight,
  BadgeCheck,
  ChevronRight,
  Settings2,
  ShieldAlert,
  ShieldCheck,
  TriangleAlert,
  Zap,
} from "lucide-react";
import { StatCard } from "@/components/dashboard/stat-card";
import { ScoreBar } from "@/components/common/score-bar";
import { AddressChip } from "@/components/common/address-chip";
import { ActionsTable } from "@/components/actions/actions-table";
import { AgentLifecycleControls } from "@/components/agents/agent-lifecycle-controls";
import { DeleteAgentButton } from "@/components/agents/delete-agent-button";
import { AllowListEditor } from "@/components/agents/allow-list-editor";
import { AgentPolicies } from "@/components/agents/agent-policies";
import { IntegrationDirective } from "@/components/agents/integration-directive";
import { EmptyState } from "@/components/common/empty-state";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useActions, useAgent, useSystemConfig } from "@/lib/hooks/queries";
import { formatAmount, formatDate, mistToSui, riskTier, shortId, toneClasses } from "@/lib/format";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b py-2.5 last:border-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm">{children}</span>
    </div>
  );
}

export default function AgentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const agent = useAgent(id);
  const config = useSystemConfig();
  const actions = useActions({ agentId: id, limit: 10 });

  if (agent.isLoading) return <Skeleton className="h-96 rounded-xl" />;
  if (!agent.data) {
    return <EmptyState title="Agent not found" description={(agent.error as Error)?.message} />;
  }

  const a = agent.data;
  const escalate = config.data?.thresholds.escalate;
  const block = config.data?.thresholds.block;
  const tier = riskTier(a.threatScore, escalate, block);

  return (
    <div className="space-y-6">
      {/* breadcrumb */}
      <nav className="flex items-center gap-1 text-sm text-muted-foreground">
        <Link href="/my-agents" className="hover:text-foreground">
          My Agents
        </Link>
        <ChevronRight className="size-3.5" />
        <span className="font-mono text-foreground">{a.name || shortId(a.agentId)}</span>
      </nav>

      {/* header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-center gap-4">
          <span className="flex size-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-sky-400 text-primary-foreground shadow-md shadow-primary/25">
            <Zap className="size-6" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight">{a.name || "Agent Details"}</h1>
              <Badge
                variant="outline"
                className={
                  a.active
                    ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                    : "text-muted-foreground"
                }
              >
                {a.active ? "Active" : "Paused"}
              </Badge>
              <Badge variant="outline" className={toneClasses("info")}>
                <BadgeCheck className="size-3.5" /> Verified
              </Badge>
            </div>
            <AddressChip value={a.agentId} className="mt-1" />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <a href="#allow-list" className={buttonVariants({ variant: "outline", size: "sm" })}>
            <Settings2 className="size-4" />
            Configure
          </a>
          <AgentLifecycleControls agent={a} />
          <DeleteAgentButton agent={a} mode="button" onSuccess={() => router.push("/my-agents")} />
        </div>
      </div>

      {/* stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total actions"
          value={formatAmount(a.totalActions)}
          icon={Activity}
          iconClassName="bg-sky-500/15 text-sky-400"
        />
        <StatCard
          label="Approved"
          value={formatAmount(a.totalApproved)}
          icon={ShieldCheck}
          iconClassName="bg-emerald-500/15 text-emerald-400"
        />
        <StatCard
          label="Blocked"
          value={formatAmount(a.totalBlocked)}
          icon={ShieldAlert}
          iconClassName="bg-red-500/15 text-red-400"
        />
        <StatCard
          label="Escalated"
          value={formatAmount(a.totalEscalated)}
          icon={TriangleAlert}
          iconClassName="bg-amber-500/15 text-amber-400"
        />
      </div>

      {/* integration directive + quick links */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <IntegrationDirective agentWallet={a.agentWallet} />
        </div>
        <Card className="card-hover">
          <CardHeader>
            <CardTitle className="text-base">Quick links</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            <Link
              href="/activity"
              className="flex items-center justify-between rounded-md px-2 py-2 text-sm hover:bg-muted"
            >
              View activity logs <ArrowRight className="size-4 text-muted-foreground" />
            </Link>
            <a
              href="#allow-list"
              className="flex items-center justify-between rounded-md px-2 py-2 text-sm hover:bg-muted"
            >
              Manage allow-list <ArrowRight className="size-4 text-muted-foreground" />
            </a>
            <Link
              href="/activity"
              className="flex items-center justify-between rounded-md px-2 py-2 text-sm hover:bg-muted"
            >
              Security incidents <ArrowRight className="size-4 text-muted-foreground" />
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* identity & technical configuration */}
      <Card className="card-hover">
        <CardHeader className="flex flex-row items-center gap-2">
          <Zap className="size-4 text-primary" />
          <CardTitle className="text-base">Identity &amp; Technical Configuration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                Agent address
              </p>
              <div className="rounded-lg border bg-muted/30 px-3 py-2">
                <AddressChip value={a.agentWallet} kind="address" />
              </div>
            </div>
            <div className="space-y-1.5">
              <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                Owner public key
              </p>
              <div className="rounded-lg border bg-muted/30 px-3 py-2">
                <AddressChip value={a.owner} kind="address" />
              </div>
            </div>
          </div>

          <div>
            <Row label="Spend limit">
              <span className="font-mono text-xs">{mistToSui(a.spendLimit)} SUI</span>
            </Row>
            <Row label="Registered at">
              <span className="font-mono text-xs">{formatDate(a.registeredAt)}</span>
            </Row>
            <Row label="Risk level">
              <span className="flex items-center gap-2">
                <Badge variant="outline" className={toneClasses(tier.tone)}>
                  {tier.label}
                </Badge>
                <span className="w-40">
                  <ScoreBar score={a.threatScore} escalate={escalate} block={block} />
                </span>
              </span>
            </Row>
            <Row label="Strikes">
              <span className="font-mono text-xs">
                {a.strikes}
                {config.data ? ` / ${config.data.maxStrikes}` : ""}
              </span>
            </Row>
          </div>
        </CardContent>
      </Card>

      {/* per-agent firewall policies */}
      <Card className="card-hover">
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-primary" />
            <CardTitle className="text-base">Firewall policies</CardTitle>
          </div>
          <Link
            href="/policies"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Policy Center <ArrowRight className="size-4" />
          </Link>
        </CardHeader>
        <CardContent>
          <p className="mb-3 text-xs text-muted-foreground">
            These guards apply to this agent only. Toggle to enable/disable enforcement for its
            actions.
          </p>
          <AgentPolicies agentId={a.agentId} />
        </CardContent>
      </Card>

      {/* allow-list */}
      <Card id="allow-list" className="card-hover scroll-mt-20">
        <CardHeader>
          <CardTitle className="text-base">Allow-list</CardTitle>
        </CardHeader>
        <CardContent>
          <AllowListEditor agent={a} />
        </CardContent>
      </Card>

      {/* recent actions */}
      <Card className="card-hover">
        <CardHeader>
          <CardTitle className="text-base">Recent actions</CardTitle>
        </CardHeader>
        <CardContent>
          {actions.isLoading ? (
            <Skeleton className="h-48" />
          ) : actions.data && actions.data.items.length > 0 ? (
            <ActionsTable items={actions.data.items} showAgent={false} />
          ) : (
            <EmptyState title="No actions yet" />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
