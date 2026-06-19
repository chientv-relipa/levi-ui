"use client";

import { useState } from "react";
import { useCurrentAccount } from "@mysten/dapp-kit";
import { Ed25519Keypair } from "@mysten/sui/keypairs/ed25519";
import { useQueryClient } from "@tanstack/react-query";
import { Bot, Loader2, Sparkles, Wallet } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import * as api from "@/lib/api/endpoints";
import { qk } from "@/lib/api/query-keys";
import { useSponsoredFlow } from "@/lib/hooks/use-sponsored-flow";
import { suiToMist } from "@/lib/format";

const NAME_MAX = 40;

export function DeployAgentDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const account = useCurrentAccount();
  const queryClient = useQueryClient();
  const { run } = useSponsoredFlow();

  const [name, setName] = useState("");
  const [agentWallet, setAgentWallet] = useState("");
  const [limit, setLimit] = useState("");
  const [busy, setBusy] = useState(false);

  const mist = suiToMist(limit);
  const valid = !!account && agentWallet.startsWith("0x") && agentWallet.length >= 10 && mist !== null;

  function reset() {
    setName("");
    setAgentWallet("");
    setLimit("");
  }

  async function onSubmit() {
    if (!account || !mist) return;
    setBusy(true);
    try {
      const built = await api.buildRegister({
        ownerAddress: account.address,
        agentWallet,
        spendLimit: mist,
      });
      const res = await run(built.transaction, api.executeManagement);
      if (res.agentId && name.trim()) {
        await api.setAgentName(res.agentId, name.trim()).catch(() => {});
      }
      toast.success("Agent registered", { description: name.trim() || res.agentId || undefined });
      queryClient.invalidateQueries({ queryKey: qk.myAgents(account.address) });
      queryClient.invalidateQueries({ queryKey: qk.agents });
      reset();
      onOpenChange(false);
    } catch (e) {
      toast.error("Registration failed", { description: e instanceof Error ? e.message : String(e) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-sky-400 text-primary-foreground shadow-md shadow-primary/25">
              <Bot className="size-5" />
            </span>
            <div>
              <DialogTitle>Deploy New Agent</DialogTitle>
              <DialogDescription>Configure your agent security guard in seconds.</DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4 py-1">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="agent-name">Agent name</Label>
              <span className="text-xs text-muted-foreground">
                {name.length}/{NAME_MAX}
              </span>
            </div>
            <Input
              id="agent-name"
              placeholder="e.g. Trading Bot Alpha"
              maxLength={NAME_MAX}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="agent-wallet">Agent wallet address</Label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => account && setAgentWallet(account.address)}
                  disabled={!account}
                  className="flex items-center gap-1 text-xs text-primary hover:underline disabled:opacity-50"
                >
                  <Wallet className="size-3" />
                  Use my address
                </button>
                <button
                  type="button"
                  onClick={() => setAgentWallet(Ed25519Keypair.generate().getPublicKey().toSuiAddress())}
                  className="flex items-center gap-1 text-xs text-muted-foreground hover:underline"
                >
                  <Sparkles className="size-3" />
                  Generate test address
                </button>
              </div>
            </div>
            <div className="relative">
              <Wallet className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="agent-wallet"
                placeholder="0x… the agent's Sui address"
                value={agentWallet}
                onChange={(e) => setAgentWallet(e.target.value.trim())}
                className="pl-8 font-mono text-xs"
              />
            </div>
            <p className="text-xs text-muted-foreground">
              To test in the <span className="font-medium">Playground</span>, use{" "}
              <span className="font-medium">your connected address</span> — only that wallet can sign
              the agent&apos;s actions.
            </p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="agent-limit">Daily spend limit (SUI)</Label>
            <Input
              id="agent-limit"
              inputMode="decimal"
              placeholder="e.g. 10.0"
              value={limit}
              onChange={(e) => setLimit(e.target.value.trim())}
              className="font-mono text-xs"
            />
            <p className="text-xs text-muted-foreground">
              Limit for high-risk operations requiring manual approval.
            </p>
          </div>
        </div>

        <div className="flex justify-end">
          <Button onClick={onSubmit} disabled={!valid || busy}>
            {busy && <Loader2 className="size-4 animate-spin" />}
            Sign &amp; Register Agent
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
