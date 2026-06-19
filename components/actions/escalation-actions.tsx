"use client";

import { useCurrentAccount } from "@mysten/dapp-kit";
import { useQueryClient } from "@tanstack/react-query";
import { SponsoredTxButton } from "@/components/common/sponsored-tx-button";
import * as api from "@/lib/api/endpoints";
import { qk } from "@/lib/api/query-keys";
import { useIsOwner } from "@/lib/hooks/use-is-owner";

export function EscalationActions({
  actionId,
  owner,
}: {
  actionId: string;
  owner?: string | null;
}) {
  const account = useCurrentAccount();
  const isOwner = useIsOwner(owner);
  const queryClient = useQueryClient();

  if (!account) {
    return <p className="text-sm text-muted-foreground">Connect the owner wallet to resolve this escalation.</p>;
  }
  if (!isOwner) {
    return <p className="text-sm text-muted-foreground">Only the agent owner can approve or reject this action.</p>;
  }

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: qk.action(actionId) });
    queryClient.invalidateQueries({ queryKey: qk.stats });
    queryClient.invalidateQueries({ queryKey: qk.approvals });
    queryClient.invalidateQueries({ queryKey: ["actions"] });
  };

  return (
    <div className="flex gap-2">
      <SponsoredTxButton
        className="flex-1"
        build={() => api.buildApprove(actionId, account.address)}
        execute={(s) => api.resolveAction(actionId, s)}
        successMessage="Action approved"
        onSuccess={refresh}
      >
        Approve
      </SponsoredTxButton>
      <SponsoredTxButton
        variant="destructive"
        className="flex-1"
        build={() => api.buildReject(actionId, account.address)}
        execute={(s) => api.resolveAction(actionId, s)}
        successMessage="Action rejected"
        onSuccess={refresh}
      >
        Reject
      </SponsoredTxButton>
    </div>
  );
}
