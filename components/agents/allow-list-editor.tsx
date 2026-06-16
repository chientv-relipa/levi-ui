"use client";

import { useState } from "react";
import { useCurrentAccount } from "@mysten/dapp-kit";
import { useQueryClient } from "@tanstack/react-query";
import { SponsoredTxButton } from "@/components/common/sponsored-tx-button";
import { AddressChip } from "@/components/common/address-chip";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import * as api from "@/lib/api/endpoints";
import { qk } from "@/lib/api/query-keys";
import { useIsOwner } from "@/lib/hooks/use-is-owner";
import type { Agent } from "@/types/api";

export function AllowListEditor({ agent }: { agent: Agent }) {
  const account = useCurrentAccount();
  const isOwner = useIsOwner(agent.owner);
  const queryClient = useQueryClient();
  const [target, setTarget] = useState("");

  const refresh = () => queryClient.invalidateQueries({ queryKey: qk.agent(agent.agentId) });
  const canEdit = isOwner && !!account;

  return (
    <div className="space-y-3">
      {agent.allowedTargets.length === 0 ? (
        <p className="text-sm text-muted-foreground">No targets configured yet.</p>
      ) : (
        <ul className="space-y-2">
          {agent.allowedTargets.map((t) => (
            <li
              key={t.packageId}
              className="flex items-center justify-between gap-2 rounded-md border px-3 py-2"
            >
              <AddressChip value={t.packageId} kind="address" />
              <div className="flex items-center gap-2">
                <Badge
                  variant="outline"
                  className={
                    t.allowed
                      ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                      : "text-muted-foreground"
                  }
                >
                  {t.allowed ? "Allowed" : "Blocked"}
                </Badge>
                {canEdit && (
                  <SponsoredTxButton
                    size="sm"
                    variant="outline"
                    build={() =>
                      api.buildUpdateTarget(agent.agentId, {
                        ownerAddress: account.address,
                        target: t.packageId,
                        allowed: !t.allowed,
                      })
                    }
                    execute={api.executeManagement}
                    successMessage="Allow-list updated"
                    onSuccess={refresh}
                  >
                    {t.allowed ? "Disallow" : "Allow"}
                  </SponsoredTxButton>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {canEdit && (
        <div className="flex gap-2">
          <Input
            placeholder="0x… package address"
            value={target}
            onChange={(e) => setTarget(e.target.value.trim())}
            className="font-mono text-xs"
          />
          <SponsoredTxButton
            size="sm"
            disabled={!target.startsWith("0x")}
            build={() =>
              api.buildUpdateTarget(agent.agentId, {
                ownerAddress: account.address,
                target,
                allowed: true,
              })
            }
            execute={api.executeManagement}
            successMessage="Target added"
            onSuccess={() => {
              setTarget("");
              refresh();
            }}
          >
            Add
          </SponsoredTxButton>
        </div>
      )}
    </div>
  );
}
