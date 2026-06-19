"use client";

// Workspace model: the dashboard operates in the context of ONE active agent at a time.
// The top-bar AgentSwitcher sets it; the Policy Center (and anything else that opts in) reads
// it via useActiveAgent() so configuration applies to the selected agent only. The choice is
// persisted in localStorage and defaults to the first agent the connected wallet owns.

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { useCurrentAccount } from "@mysten/dapp-kit";
import { useMyAgents } from "@/lib/hooks/queries";
import type { Agent } from "@/types/api";

interface ActiveAgentValue {
  /** The selected agent's id, or undefined when the wallet owns none / isn't connected. */
  activeAgentId?: string;
  activeAgent?: Agent;
  agents: Agent[];
  isLoading: boolean;
  setActiveAgentId: (id: string) => void;
}

const STORAGE_KEY = "levi.activeAgent";
const ActiveAgentContext = createContext<ActiveAgentValue | null>(null);

export function AgentProvider({ children }: { children: React.ReactNode }) {
  const account = useCurrentAccount();
  const { data, isLoading } = useMyAgents(account?.address);
  const agents = useMemo(() => data?.items ?? [], [data]);

  // Lazy init from localStorage (client-only component, runs after hydration).
  const [stored, setStored] = useState<string | undefined>(() =>
    typeof window === "undefined" ? undefined : localStorage.getItem(STORAGE_KEY) ?? undefined,
  );

  // Effective selection: the stored agent if it's still owned, else the first owned agent.
  // Derived (not effect-set) so there's no render loop and no stale flash.
  const activeAgent = useMemo(
    () => agents.find((a) => a.agentId === stored) ?? agents[0],
    [agents, stored],
  );

  const setActiveAgentId = useCallback((id: string) => {
    setStored(id);
    if (typeof window !== "undefined") localStorage.setItem(STORAGE_KEY, id);
  }, []);

  const value = useMemo<ActiveAgentValue>(
    () => ({
      activeAgentId: activeAgent?.agentId,
      activeAgent,
      agents,
      isLoading,
      setActiveAgentId,
    }),
    [activeAgent, agents, isLoading, setActiveAgentId],
  );

  return <ActiveAgentContext.Provider value={value}>{children}</ActiveAgentContext.Provider>;
}

export function useActiveAgent(): ActiveAgentValue {
  const ctx = useContext(ActiveAgentContext);
  if (!ctx) throw new Error("useActiveAgent must be used within <AgentProvider>");
  return ctx;
}
