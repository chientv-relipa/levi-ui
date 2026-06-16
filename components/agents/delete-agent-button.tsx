"use client";

import { useState } from "react";
import { useCurrentAccount } from "@mysten/dapp-kit";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import * as api from "@/lib/api/endpoints";
import { qk } from "@/lib/api/query-keys";
import { useSponsoredFlow } from "@/lib/hooks/use-sponsored-flow";
import type { Agent } from "@/types/api";

export function DeleteAgentButton({
  agent,
  mode = "icon",
  onSuccess,
}: {
  agent: Agent;
  mode?: "icon" | "button";
  onSuccess?: () => void;
}) {
  const account = useCurrentAccount();
  const queryClient = useQueryClient();
  const { run } = useSponsoredFlow();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onDelete() {
    if (!account) return;
    setBusy(true);
    try {
      // Deactivate on-chain first (owner-signed, sponsored) if still active.
      if (agent.active) {
        const built = await api.buildDeactivate(agent.agentId, account.address);
        await run(built.transaction, api.executeManagement);
      }
      // Hide it from the dashboard (off-chain soft delete).
      await api.archiveAgent(agent.agentId, true);
      toast.success("Agent removed");
      queryClient.invalidateQueries({ queryKey: qk.myAgents(account.address) });
      queryClient.invalidateQueries({ queryKey: qk.agents });
      setOpen(false);
      onSuccess?.();
    } catch (e) {
      toast.error("Couldn't remove agent", { description: e instanceof Error ? e.message : String(e) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {mode === "button" ? (
        <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
          <Trash2 className="size-4 text-destructive" />
          Delete
        </Button>
      ) : (
        <Button variant="outline" size="icon" aria-label="Delete agent" onClick={() => setOpen(true)}>
          <Trash2 className="size-4 text-destructive" />
        </Button>
      )}

      <Dialog open={open} onOpenChange={(o) => !busy && setOpen(o)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Remove this agent?</DialogTitle>
            <DialogDescription>
              This deactivates the agent on-chain and hides it from your dashboard. The agent still
              exists on Sui (it can&apos;t be deleted) but won&apos;t appear here anymore.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)} disabled={busy}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={onDelete} disabled={busy}>
              {busy && <Loader2 className="size-4 animate-spin" />}
              Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
