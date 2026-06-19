"use client";

import Link from "next/link";
import { useCurrentAccount } from "@mysten/dapp-kit";
import { useQueryClient } from "@tanstack/react-query";
import { Pause, Play, Settings2, Zap } from "lucide-react";
import { SponsoredTxButton } from "@/components/common/sponsored-tx-button";
import { DeleteAgentButton } from "@/components/agents/delete-agent-button";
import { AddressChip } from "@/components/common/address-chip";
import { CopyButton } from "@/components/common/copy-button";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import * as api from "@/lib/api/endpoints";
import { qk } from "@/lib/api/query-keys";
import { formatAmount, mistToSui, shortId } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Agent } from "@/types/api";

function Stat({ label, value, className }: { label: string; value: string; className?: string }) {
  return (
    <div className={cn("rounded-lg border bg-muted/30 px-3 py-2 text-center", className)}>
      <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-0.5 font-semibold tabular-nums">{value}</p>
    </div>
  );
}

export function AgentManageCard({ agent }: { agent: Agent }) {
  const account = useCurrentAccount();
  const queryClient = useQueryClient();
  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: qk.myAgents(account?.address ?? "") });
    queryClient.invalidateQueries({ queryKey: qk.agent(agent.agentId) });
  };

  return (
    <Card className="card-hover">
      <CardContent className="space-y-4">
        {/* header */}
        <div className="flex items-start justify-between gap-3">
          <Link href={`/agents/${agent.agentId}`} className="group flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-sky-400 text-primary-foreground shadow-md shadow-primary/25">
              <Zap className="size-5" />
            </span>
            <div>
              <p className="text-sm font-semibold group-hover:underline">
                {agent.name || <span className="font-mono">{shortId(agent.agentId)}</span>}
              </p>
              <span className="flex items-center gap-1.5 text-xs">
                <span
                  className={cn(
                    "size-1.5 rounded-full",
                    agent.active ? "bg-emerald-500" : "bg-muted-foreground",
                  )}
                />
                <span className={agent.active ? "text-emerald-500" : "text-muted-foreground"}>
                  {agent.active ? "Active" : "Paused"}
                </span>
              </span>
            </div>
          </Link>
          <CopyButton value={agent.agentId} className="mt-1" />
        </div>

        {/* stats */}
        <div className="grid grid-cols-3 gap-2 text-sm">
          <Stat label="Actions" value={formatAmount(agent.totalActions)} />
          <Stat
            label="Approved"
            value={formatAmount(agent.totalApproved)}
            className="border-emerald-500/20 bg-emerald-500/5 text-emerald-500"
          />
          <Stat
            label="Blocked"
            value={formatAmount(agent.totalBlocked)}
            className="border-red-500/20 bg-red-500/5 text-red-500"
          />
        </div>

        {/* wallet + limit */}
        <div className="space-y-1.5">
          <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
            Agent wallet &amp; limit
          </p>
          <div className="flex items-center justify-between gap-2 rounded-lg border bg-muted/30 px-3 py-2">
            <AddressChip value={agent.agentWallet} kind="address" />
            <span className="shrink-0 rounded-md bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
              Limit: {mistToSui(agent.spendLimit)} SUI
            </span>
          </div>
        </div>

        {/* actions */}
        <div className="flex gap-2">
          {agent.active ? (
            <SponsoredTxButton
              variant="outline"
              className="flex-1"
              build={() => api.buildDeactivate(agent.agentId, account!.address)}
              execute={api.executeManagement}
              successMessage="Agent paused"
              onSuccess={refresh}
            >
              <Pause className="size-4" />
              Pause
            </SponsoredTxButton>
          ) : (
            <SponsoredTxButton
              className="flex-1"
              build={() => api.buildActivate(agent.agentId, account!.address)}
              execute={api.executeManagement}
              successMessage="Agent resumed"
              onSuccess={refresh}
            >
              <Play className="size-4" />
              Resume
            </SponsoredTxButton>
          )}
          <Link
            href={`/agents/${agent.agentId}`}
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            <Settings2 className="size-4" />
            Manage
          </Link>
          <DeleteAgentButton agent={agent} />
        </div>
      </CardContent>
    </Card>
  );
}
