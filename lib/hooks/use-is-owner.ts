"use client";

import { useCurrentAccount } from "@mysten/dapp-kit";

/** True when a wallet is connected and its address matches `owner`. UI gating only —
 *  the contract independently enforces `sender == owner`. */
export function useIsOwner(owner?: string | null): boolean {
  const account = useCurrentAccount();
  if (!account || !owner) return false;
  return account.address.toLowerCase() === owner.toLowerCase();
}
