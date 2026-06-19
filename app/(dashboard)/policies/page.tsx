"use client";

import { useState } from "react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { useCurrentAccount } from "@mysten/dapp-kit";
import { toast } from "sonner";
import {
  BookOpen,
  Bot,
  CheckCircle2,
  ChevronRight,
  FileText,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Zap,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { CreatePolicyDialog } from "@/components/policies/create-policy-dialog";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { EmptyState } from "@/components/common/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import * as api from "@/lib/api/endpoints";
import { qk } from "@/lib/api/query-keys";
import { usePolicies } from "@/lib/hooks/queries";
import { useActiveAgent } from "@/lib/agent-context";
import { ApiError } from "@/lib/api/client";
import { SEVERITY_TONE, toneClasses, shortId } from "@/lib/format";
import { cn } from "@/lib/utils";
import { PolicyDetail } from "@/components/policies/policy-detail";
import type { Policy } from "@/types/api";

export default function PoliciesPage() {
  const account = useCurrentAccount();
  const { activeAgent, activeAgentId, agents, isLoading: agentsLoading } = useActiveAgent();
  const { data, isLoading } = usePolicies(activeAgentId);
  const queryClient = useQueryClient();
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<Policy | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Policy | null>(null);

  const invalidate = () => queryClient.invalidateQueries({ queryKey: qk.policies });

  async function togglePolicy(p: Policy, active: boolean) {
    try {
      await api.setPolicyActive(p.id, active, activeAgentId);
      await invalidate();
      toast.success(active ? "Policy enabled" : "Policy disabled", {
        description: `${p.name} · ${agentLabel}`,
      });
    } catch (e) {
      toast.error("Couldn't update policy", { description: e instanceof Error ? e.message : String(e) });
    }
  }

  async function deletePolicy(p: Policy) {
    try {
      await api.deletePolicy(p.id, activeAgentId);
      await invalidate();
      toast.success("Policy removed", { description: `${p.name} · ${agentLabel}` });
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : e instanceof Error ? e.message : String(e);
      toast.error("Couldn't remove policy", { description: msg });
    }
  }

  const agentLabel = activeAgent?.name || (activeAgent ? shortId(activeAgent.agentId) : "");
  const policies = data?.policies ?? [];
  const filtered = policies.filter(
    (p) =>
      !q.trim() ||
      p.name.toLowerCase().includes(q.toLowerCase()) ||
      p.category.toLowerCase().includes(q.toLowerCase()) ||
      p.description.toLowerCase().includes(q.toLowerCase()),
  );

  // Workspace model: policies are configured per active agent. No agent → gate.
  if (!agentsLoading && agents.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader title="Policy Center" description="Protection rules enforced per agent." />
        <EmptyState
          icon={Bot}
          title={account ? "No agent yet" : "Connect your wallet"}
          description={
            account
              ? "Register an agent to configure the firewall policies that apply to it."
              : "Connect a wallet that owns an agent to manage its policies."
          }
          action={
            account ? (
              <Link href="/my-agents" className={buttonVariants({ size: "sm" })}>
                <Bot className="size-4" />
                Go to My Agents
              </Link>
            ) : undefined
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Policy Center"
        description="Protection rules the firewall enforces for the selected agent."
      />

      {/* Active-agent context: every toggle/create below applies to THIS agent only. */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border bg-muted/30 px-4 py-2.5 text-sm">
        <span className="flex size-6 items-center justify-center rounded-md bg-gradient-to-br from-primary to-sky-400 text-primary-foreground">
          <Zap className="size-3.5" />
        </span>
        <span className="text-muted-foreground">Configuring policies for</span>
        <span className="font-semibold">{agentLabel}</span>
        {activeAgentId && (
          <Link
            href={`/agents/${activeAgentId}`}
            className="ml-auto text-xs text-primary hover:underline"
          >
            Manage agent →
          </Link>
        )}
        <span className="w-full text-xs text-muted-foreground sm:w-auto sm:flex-none">
          Switch agents from the selector in the top bar.
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-[104px] rounded-xl" />)
        ) : (
          <>
            <StatCard label="Active policies" value={data?.activePolicies ?? 0} icon={CheckCircle2} iconClassName="bg-emerald-500/15 text-emerald-400" />
            <StatCard label="Critical active" value={data?.criticalActive ?? 0} icon={ShieldCheck} iconClassName="bg-red-500/15 text-red-400" />
            <StatCard label="Triggered today" value={data?.triggeredToday ?? 0} icon={Zap} iconClassName="bg-amber-500/15 text-amber-400" />
            <StatCard label="Total rules" value={data?.totalRules ?? 0} icon={FileText} iconClassName="bg-sky-500/15 text-sky-400" />
          </>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="flex items-center justify-between gap-3 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-600 p-5 text-left text-white shadow-lg shadow-emerald-500/25 transition hover:brightness-105"
        >
          <span className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-lg bg-white/20">
              <Plus className="size-5" />
            </span>
            <span>
              <span className="block font-semibold">Create New Policy</span>
              <span className="block text-sm text-white/80">Define a custom protection rule</span>
            </span>
          </span>
          <ChevronRight className="size-5 opacity-80" />
        </button>

        <Link
          href="/policies/library"
          className="flex items-center justify-between gap-3 rounded-xl border bg-card p-5 transition hover:border-primary/40 hover:bg-muted/40"
        >
          <span className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <BookOpen className="size-5" />
            </span>
            <span>
              <span className="block font-semibold">Rule Library</span>
              <span className="block text-sm text-muted-foreground">Browse reusable security rules</span>
            </span>
          </span>
          <ChevronRight className="size-5 text-muted-foreground" />
        </Link>
      </div>

      <div className="relative">
        <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Search policies…" value={q} onChange={(e) => setQ(e.target.value)} className="pl-8" />
      </div>

      {isLoading ? (
        <Skeleton className="h-64 rounded-xl" />
      ) : filtered.length > 0 ? (
        <div className="space-y-3">
          {filtered.map((p) => (
            <Card key={p.id} className={cn("card-hover", !p.active && "opacity-60")}>
              <CardContent className="flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => setSelected(p)}
                  className="min-w-0 flex-1 text-left"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{p.name}</span>
                    <Badge variant="outline" className={toneClasses(SEVERITY_TONE[p.severity])}>
                      {p.severity}
                    </Badge>
                    <Badge
                      variant="outline"
                      className={p.active ? toneClasses("success") : "text-muted-foreground"}
                    >
                      {p.active ? "Active" : "Disabled"}
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{p.description}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{p.rules.length} rules</p>
                </button>
                <div className="flex shrink-0 items-center gap-2">
                  <Badge variant="outline" className="hidden text-muted-foreground uppercase sm:inline-flex">
                    {p.category}
                  </Badge>
                  <Switch
                    checked={p.active}
                    onCheckedChange={(v) => togglePolicy(p, v)}
                    aria-label={`Toggle ${p.name}`}
                  />
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Remove ${p.name}`}
                    onClick={() => setPendingDelete(p)}
                    title="Remove policy"
                  >
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState icon={FileText} title="No policies found" />
      )}

      <CreatePolicyDialog open={createOpen} onOpenChange={setCreateOpen} agent={activeAgentId} />

      <ConfirmDialog
        open={!!pendingDelete}
        onOpenChange={(o) => !o && setPendingDelete(null)}
        title="Remove Policy"
        description={
          <>
            Are you sure you want to remove{" "}
            <span className="font-medium text-foreground">&ldquo;{pendingDelete?.name}&rdquo;</span>
            {agentLabel ? <> for <span className="font-medium text-foreground">{agentLabel}</span></> : null}?
            {pendingDelete?.custom
              ? " This deletes the custom policy."
              : " This disables the protection rule for this agent."}
          </>
        }
        confirmLabel="Remove Policy"
        destructive
        onConfirm={() => (pendingDelete ? deletePolicy(pendingDelete) : undefined)}
      />

      <Sheet open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <SheetContent className="overflow-y-auto sm:max-w-md">
          {selected && (
            <>
              <SheetHeader>
                <SheetTitle>{selected.name}</SheetTitle>
                <SheetDescription>{selected.description}</SheetDescription>
              </SheetHeader>
              <PolicyDetail
                severity={selected.severity}
                category={selected.category}
                detectionLogic={selected.detectionLogic}
                scenarios={selected.scenarios}
                rules={selected.rules}
                customization={selected.customization}
              />
              <SheetFooter>
                <SheetClose className={cn(buttonVariants({ variant: "outline" }), "w-full")}>
                  Close
                </SheetClose>
              </SheetFooter>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
