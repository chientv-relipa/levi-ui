"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAutoConnectWallet, useCurrentAccount } from "@mysten/dapp-kit";
import { Loader2 } from "lucide-react";

/**
 * Guards the dashboard: an unconnected visitor is sent to /welcome. We wait for the wallet
 * auto-connect attempt to settle first, so a returning (connected) user reloading the app
 * isn't bounced out before their session is restored.
 */
export function RequireWallet({ children }: { children: React.ReactNode }) {
  const account = useCurrentAccount();
  const autoConnect = useAutoConnectWallet(); // "disabled" | "idle" | "attempting" | "attempted"
  const router = useRouter();
  const settled = autoConnect === "attempted" || autoConnect === "disabled";

  useEffect(() => {
    if (settled && !account) router.replace("/welcome");
  }, [settled, account, router]);

  if (!account) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }
  return <>{children}</>;
}
