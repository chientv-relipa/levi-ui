"use client";

import { useQuery } from "@tanstack/react-query";
import * as api from "@/lib/api/endpoints";
import { qk } from "@/lib/api/query-keys";

export const useSystemConfig = () =>
  useQuery({ queryKey: qk.systemConfig, queryFn: api.getSystemConfig, staleTime: 60_000 });

export const useStats = () =>
  useQuery({ queryKey: qk.stats, queryFn: api.getStats, refetchInterval: 15_000 });

export const useApprovals = () =>
  useQuery({ queryKey: qk.approvals, queryFn: api.getApprovals, refetchInterval: 10_000 });

export const usePolicies = (agent?: string) =>
  useQuery({
    queryKey: [...qk.policies, agent ?? null],
    queryFn: () => api.getPolicies(agent),
    staleTime: 30_000,
  });

export const useRuleLibrary = () =>
  useQuery({ queryKey: ["rule-library"], queryFn: api.getRuleLibrary, staleTime: 300_000 });

export const useAgents = () =>
  useQuery({ queryKey: qk.agents, queryFn: api.listAgents, refetchInterval: 15_000 });

export const useAgent = (id: string) =>
  useQuery({ queryKey: qk.agent(id), queryFn: () => api.getAgent(id), enabled: !!id });

export const useMyAgents = (owner?: string) =>
  useQuery({
    queryKey: qk.myAgents(owner || ""),
    queryFn: () => api.myAgents(owner!),
    enabled: !!owner,
    refetchInterval: 15_000,
  });

export const useActions = (params: {
  agentId?: string;
  decision?: string;
  limit?: number;
  offset?: number;
}) =>
  useQuery({
    queryKey: qk.actions(params),
    queryFn: () => api.listActions(params),
    refetchInterval: 15_000,
  });

export const useAction = (id: string) =>
  useQuery({ queryKey: qk.action(id), queryFn: () => api.getAction(id), enabled: !!id });

export const useReasoning = (hash?: string | null) =>
  useQuery({
    queryKey: qk.reasoning(hash || ""),
    queryFn: () => api.getReasoning(hash!),
    enabled: !!hash && hash !== "0x" && !/^0x0+$/.test(hash),
  });
