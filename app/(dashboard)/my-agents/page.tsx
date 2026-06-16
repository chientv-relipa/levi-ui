"use client";

import { useState } from "react";
import { useCurrentAccount } from "@mysten/dapp-kit";
import { Bot, PlusCircle } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { ConnectGate } from "@/components/common/connect-gate";
import { AgentManageCard } from "@/components/agents/agent-manage-card";
import { DeployAgentDialog } from "@/components/agents/deploy-agent-dialog";
import { EmptyState } from "@/components/common/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMyAgents } from "@/lib/hooks/queries";

function MyAgentsList({ onAdd }: { onAdd: () => void }) {
  const account = useCurrentAccount();
  const { data, isLoading, isError, error } = useMyAgents(account?.address);

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        {Array.from({ length: 2 }).map((_, i) => (
          <Skeleton key={i} className="h-72 rounded-xl" />
        ))}
      </div>
    );
  }

  if (data && data.items.length > 0) {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        {data.items.map((a) => (
          <AgentManageCard key={a.agentId} agent={a} />
        ))}
      </div>
    );
  }

  return (
    <EmptyState
      icon={Bot}
      title="No agents yet"
      description={isError ? (error as Error)?.message : "Deploy your first agent to bring it under the firewall."}
      action={
        <Button size="sm" onClick={onAdd}>
          <PlusCircle className="size-4" />
          Add Agent
        </Button>
      }
    />
  );
}

export default function MyAgentsPage() {
  const [deployOpen, setDeployOpen] = useState(false);

  return (
    <div className="space-y-6">
      <PageHeader title="My Agents" description="Manage the agents your wallet owns.">
        <Button size="sm" onClick={() => setDeployOpen(true)}>
          <PlusCircle className="size-4" />
          Add Agent
        </Button>
      </PageHeader>
      <ConnectGate description="Connect your wallet to see and manage the agents you own.">
        <MyAgentsList onAdd={() => setDeployOpen(true)} />
      </ConnectGate>
      <DeployAgentDialog open={deployOpen} onOpenChange={setDeployOpen} />
    </div>
  );
}
