"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { TxLink } from "./explorer-link";
import { useSponsoredFlow } from "@/lib/hooks/use-sponsored-flow";

type Variant = React.ComponentProps<typeof Button>["variant"];
type Size = React.ComponentProps<typeof Button>["size"];

/**
 * Runs the full build → sign → execute flow with toasts. `build` calls a relayer
 * `build-*` endpoint; `execute` calls the matching submit/resolve/execute endpoint.
 */
export function SponsoredTxButton<R extends { digest: string }>({
  build,
  execute,
  onSuccess,
  successMessage = "Transaction confirmed",
  children,
  variant,
  size,
  disabled,
  className,
}: {
  build: () => Promise<{ transaction: string }>;
  execute: (signed: { transaction: string; signature: string }) => Promise<R>;
  onSuccess?: (res: R) => void;
  successMessage?: string;
  children: React.ReactNode;
  variant?: Variant;
  size?: Size;
  disabled?: boolean;
  className?: string;
}) {
  const { run } = useSponsoredFlow();
  const [busy, setBusy] = useState(false);

  async function onClick() {
    setBusy(true);
    try {
      const built = await build();
      const res = await run(built.transaction, execute);
      toast.success(successMessage, {
        description: res.digest ? <TxLink digest={res.digest} /> : undefined,
      });
      onSuccess?.(res);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      toast.error("Transaction failed", { description: msg });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button onClick={onClick} disabled={disabled || busy} variant={variant} size={size} className={className}>
      {busy && <Loader2 className="size-4 animate-spin" />}
      {children}
    </Button>
  );
}
