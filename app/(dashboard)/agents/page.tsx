"use client";

import Link from "next/link";
import { Bot, PlusCircle } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { AgentsTable } from "@/components/agents/agents-table";
import { EmptyState } from "@/components/common/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAgents, useSystemConfig } from "@/lib/hooks/queries";

export default function AgentsPage() {
  const agents = useAgents();
  const config = useSystemConfig();

  return (
    <div className="space-y-6">
      <PageHeader title="Agents" description="Registered agents and their on-chain reputation.">
        <Link href="/register" className={buttonVariants({ size: "sm" })}>
          <PlusCircle className="size-4" />
          Register agent
        </Link>
      </PageHeader>

      {agents.isLoading ? (
        <Skeleton className="h-64 rounded-xl" />
      ) : agents.data && agents.data.items.length > 0 ? (
        <AgentsTable items={agents.data.items} thresholds={config.data?.thresholds} />
      ) : (
        <EmptyState
          icon={Bot}
          title="No agents yet"
          description={agents.isError ? (agents.error as Error)?.message : "Register your first agent to get started."}
          action={
            <Link href="/register" className={buttonVariants({ size: "sm" })}>
              Register agent
            </Link>
          }
        />
      )}
    </div>
  );
}
