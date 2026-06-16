"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCurrentAccount } from "@mysten/dapp-kit";
import { useQueryClient } from "@tanstack/react-query";
import { SponsoredTxButton } from "@/components/common/sponsored-tx-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import * as api from "@/lib/api/endpoints";
import { qk } from "@/lib/api/query-keys";

export function RegisterAgentForm() {
  const account = useCurrentAccount();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [agentWallet, setAgentWallet] = useState("");
  const [spendLimit, setSpendLimit] = useState("1000000000");

  if (!account) return null;

  const valid = agentWallet.startsWith("0x") && agentWallet.length >= 10 && /^\d+$/.test(spendLimit);

  return (
    <div className="max-w-lg space-y-5">
      <div className="space-y-2">
        <Label htmlFor="agentWallet">Agent wallet</Label>
        <Input
          id="agentWallet"
          placeholder="0x… the agent's Sui address"
          value={agentWallet}
          onChange={(e) => setAgentWallet(e.target.value.trim())}
          className="font-mono text-xs"
        />
        <p className="text-xs text-muted-foreground">
          The wallet your agent signs with. You ({account.address.slice(0, 10)}…) become its owner.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="spendLimit">Spend limit (MIST)</Label>
        <Input
          id="spendLimit"
          inputMode="numeric"
          value={spendLimit}
          onChange={(e) => setSpendLimit(e.target.value.trim())}
          className="font-mono text-xs"
        />
        <p className="text-xs text-muted-foreground">
          Per-action value ceiling the firewall enforces. 1 SUI = 1,000,000,000 MIST.
        </p>
      </div>

      <SponsoredTxButton
        disabled={!valid}
        build={() =>
          api.buildRegister({ ownerAddress: account.address, agentWallet, spendLimit })
        }
        execute={api.executeManagement}
        successMessage="Agent registered"
        onSuccess={(res) => {
          queryClient.invalidateQueries({ queryKey: qk.agents });
          if (res.agentId) router.push(`/agents/${res.agentId}`);
        }}
      >
        Register agent
      </SponsoredTxButton>
    </div>
  );
}
