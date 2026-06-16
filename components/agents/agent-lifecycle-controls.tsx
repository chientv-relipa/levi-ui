"use client";

import { useCurrentAccount } from "@mysten/dapp-kit";
import { useQueryClient } from "@tanstack/react-query";
import { SponsoredTxButton } from "@/components/common/sponsored-tx-button";
import * as api from "@/lib/api/endpoints";
import { qk } from "@/lib/api/query-keys";
import { useIsOwner } from "@/lib/hooks/use-is-owner";
import type { Agent } from "@/types/api";

export function AgentLifecycleControls({ agent }: { agent: Agent }) {
  const account = useCurrentAccount();
  const isOwner = useIsOwner(agent.owner);
  const queryClient = useQueryClient();

  if (!account || !isOwner) return null;

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: qk.agent(agent.agentId) });
    queryClient.invalidateQueries({ queryKey: qk.agents });
  };

  return agent.active ? (
    <SponsoredTxButton
      variant="outline"
      size="sm"
      build={() => api.buildDeactivate(agent.agentId, account.address)}
      execute={api.executeManagement}
      successMessage="Agent deactivated"
      onSuccess={refresh}
    >
      Deactivate
    </SponsoredTxButton>
  ) : (
    <SponsoredTxButton
      size="sm"
      build={() => api.buildActivate(agent.agentId, account.address)}
      execute={api.executeManagement}
      successMessage="Agent activated"
      onSuccess={refresh}
    >
      Activate
    </SponsoredTxButton>
  );
}
