"use client";

import { ConnectButton, useCurrentAccount } from "@mysten/dapp-kit";
import { Wallet } from "lucide-react";
import { EmptyState } from "./empty-state";

/** Renders children only when a wallet is connected; otherwise prompts to connect. */
export function ConnectGate({
  children,
  title = "Connect your Sui wallet",
  description = "Owner actions are signed in your wallet. The relayer sponsors gas — you pay nothing.",
}: {
  children: React.ReactNode;
  title?: string;
  description?: string;
}) {
  const account = useCurrentAccount();
  if (!account) {
    return (
      <EmptyState
        icon={Wallet}
        title={title}
        description={description}
        action={<ConnectButton />}
      />
    );
  }
  return <>{children}</>;
}
