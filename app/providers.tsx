"use client";

import { useState, type ReactNode } from "react";
import { ThemeProvider } from "next-themes";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SuiClientProvider, WalletProvider, createNetworkConfig } from "@mysten/dapp-kit";
import "@mysten/dapp-kit/dist/index.css";

import { FULLNODE_URL, SUI_NETWORK } from "@/lib/sui";
import { TooltipProvider } from "@/components/ui/tooltip";

const { networkConfig } = createNetworkConfig({
  testnet: { url: FULLNODE_URL.testnet, network: "testnet" },
  mainnet: { url: FULLNODE_URL.mainnet, network: "mainnet" },
  devnet: { url: FULLNODE_URL.devnet, network: "devnet" },
});

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 10_000, refetchOnWindowFocus: false, retry: 1 },
        },
      }),
  );

  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
      <QueryClientProvider client={queryClient}>
        <SuiClientProvider
          networks={networkConfig}
          defaultNetwork={(SUI_NETWORK in networkConfig ? SUI_NETWORK : "testnet") as "testnet"}
        >
          <WalletProvider autoConnect>
            <TooltipProvider>{children}</TooltipProvider>
          </WalletProvider>
        </SuiClientProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
