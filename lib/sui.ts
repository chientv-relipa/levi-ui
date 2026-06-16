// Sui network config + block-explorer link helpers.

export type SuiNetwork = "testnet" | "mainnet" | "devnet" | "localnet";

export const SUI_NETWORK: SuiNetwork =
  (process.env.NEXT_PUBLIC_SUI_NETWORK as SuiNetwork) || "testnet";

/** Public relayer URL an agent's code should call (used in the integration directive). */
export const RELAYER_PUBLIC_URL =
  process.env.NEXT_PUBLIC_RELAYER_PUBLIC_URL || "http://localhost:8386";

export const FULLNODE_URL: Record<Exclude<SuiNetwork, "localnet">, string> = {
  testnet: "https://fullnode.testnet.sui.io:443",
  mainnet: "https://fullnode.mainnet.sui.io:443",
  devnet: "https://fullnode.devnet.sui.io:443",
};

const EXPLORER_BASE = "https://suiscan.xyz";

export function explorerTxUrl(digest: string): string {
  return `${EXPLORER_BASE}/${SUI_NETWORK}/tx/${digest}`;
}

export function explorerObjectUrl(objectId: string): string {
  return `${EXPLORER_BASE}/${SUI_NETWORK}/object/${objectId}`;
}

export function explorerAddressUrl(address: string): string {
  return `${EXPLORER_BASE}/${SUI_NETWORK}/account/${address}`;
}
