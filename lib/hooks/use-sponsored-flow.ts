"use client";

import { useState } from "react";
import { useSignTransaction } from "@mysten/dapp-kit";
import { Transaction } from "@mysten/sui/transactions";
import { fromBase64 } from "@mysten/sui/utils";
import { SUI_NETWORK } from "@/lib/sui";

/**
 * The relayer's build → sign → execute pattern for sponsored transactions:
 *  1. a `build-*` endpoint returns base64 tx bytes (sender = user, gas = relayer)
 *  2. the connected wallet signs those exact bytes
 *  3. we hand the wallet-returned bytes + signature back to an execute endpoint,
 *     which co-signs gas and broadcasts.
 *
 * We post the wallet-returned `bytes` (not the original) so the relayer validates and
 * broadcasts exactly what was signed; sponsor `gasData` is preserved by the wallet.
 */
export function useSponsoredFlow() {
  const { mutateAsync: signTransaction } = useSignTransaction();
  const [pending, setPending] = useState(false);

  async function run<R>(
    builtTransactionB64: string,
    execute: (signed: { transaction: string; signature: string }) => Promise<R>,
  ): Promise<R> {
    setPending(true);
    try {
      const tx = Transaction.from(fromBase64(builtTransactionB64));
      const { bytes, signature } = await signTransaction({
        transaction: tx,
        chain: `sui:${SUI_NETWORK}`,
      });
      return await execute({ transaction: bytes, signature });
    } finally {
      setPending(false);
    }
  }

  return { run, pending };
}
