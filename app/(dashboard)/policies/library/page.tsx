"use client";

import { useState } from "react";
import Link from "next/link";
import { useCurrentAccount } from "@mysten/dapp-kit";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowLeft, BookOpen, ChevronRight, Loader2, Search } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { PolicyDetail } from "@/components/policies/policy-detail";
import { EmptyState } from "@/components/common/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { useRuleLibrary } from "@/lib/hooks/queries";
import { useActiveAgent } from "@/lib/agent-context";
import { SEVERITY_TONE, toneClasses, shortId } from "@/lib/format";
import type { LibraryRule } from "@/types/api";

export default function RuleLibraryPage() {
  const { data, isLoading } = useRuleLibrary();
  const account = useCurrentAccount();
  const { activeAgent, activeAgentId } = useActiveAgent();
  const queryClient = useQueryClient();
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<LibraryRule | null>(null);
  const [assigning, setAssigning] = useState(false);

  const agentLabel = activeAgent?.name || (activeAgent ? shortId(activeAgent.agentId) : "");
  const canAssign = !!activeAgentId;

  const rules = data?.rules ?? [];
  const filtered = rules.filter(
    (r) =>
      !q.trim() ||
      r.name.toLowerCase().includes(q.toLowerCase()) ||
      r.category.toLowerCase().includes(q.toLowerCase()) ||
      r.description.toLowerCase().includes(q.toLowerCase()),
  );

  async function assign(r: LibraryRule) {
    if (!canAssign || !activeAgentId) {
      toast.error("No agent to assign to", {
        description: account ? "Register an agent first." : "Connect your wallet first.",
      });
      return;
    }
    setAssigning(true);
    try {
      await api.createPolicy(
        {
          name: r.name,
          severity: r.severity,
          description: r.description,
          category: r.category,
          rules: r.rules,
        },
        activeAgentId,
      );
      await queryClient.invalidateQueries({ queryKey: qk.policies });
      toast.success(`Assigned to ${agentLabel}`, {
        description: `${r.name} added to this agent's policies`,
      });
      setSelected(null);
    } catch (e) {
      toast.error("Couldn't assign", { description: e instanceof Error ? e.message : String(e) });
    } finally {
      setAssigning(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Rule Library"
        description="Browse and use pre-built security rules for your AI agents."
      >
        <Link href="/policies" className={buttonVariants({ variant: "outline", size: "sm" })}>
          <ArrowLeft className="size-4" />
          Back to Policy Center
        </Link>
      </PageHeader>

      <div className="relative">
        <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Search rules…" value={q} onChange={(e) => setQ(e.target.value)} className="pl-8" />
      </div>

      {isLoading ? (
        <Skeleton className="h-64 rounded-xl" />
      ) : filtered.length > 0 ? (
        <div className="space-y-3">
          {filtered.map((r) => (
            <button key={r.id} type="button" onClick={() => setSelected(r)} className="w-full text-left">
              <Card className="card-hover">
                <CardContent className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{r.name}</span>
                      <Badge variant="outline" className={toneClasses(SEVERITY_TONE[r.severity])}>
                        {r.severity}
                      </Badge>
                      <Badge variant="outline" className="text-muted-foreground uppercase">
                        {r.category}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{r.description}</p>
                    <p className="mt-1 text-xs text-muted-foreground">Customizable</p>
                  </div>
                  <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
                </CardContent>
              </Card>
            </button>
          ))}
        </div>
      ) : (
        <EmptyState icon={BookOpen} title="No rules found" />
      )}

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
              />
              {canAssign ? (
                <p className="px-4 text-xs text-muted-foreground">
                  Assigning to <span className="font-medium text-foreground">{agentLabel}</span> —
                  the active workspace agent (switch in the top bar).
                </p>
              ) : (
                <p className="px-4 text-xs text-amber-600 dark:text-amber-400">
                  {account
                    ? "You don't own any agent yet — register one to assign rules."
                    : "Connect a wallet that owns an agent to assign rules."}
                </p>
              )}
              <SheetFooter className="flex-row gap-2">
                <Button
                  className="flex-1"
                  onClick={() => assign(selected)}
                  disabled={assigning || !canAssign}
                >
                  {assigning && <Loader2 className="size-4 animate-spin" />}
                  {canAssign ? `Assign to ${agentLabel}` : "Assign to Agent"}
                </Button>
                <SheetClose className={buttonVariants({ variant: "outline" })}>Close</SheetClose>
              </SheetFooter>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
