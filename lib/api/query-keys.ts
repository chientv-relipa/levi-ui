export const qk = {
  systemConfig: ["system-config"] as const,
  stats: ["stats"] as const,
  approvals: ["approvals"] as const,
  policies: ["policies"] as const,
  agents: ["agents"] as const,
  myAgents: (owner: string) => ["my-agents", owner] as const,
  agent: (id: string) => ["agent", id] as const,
  actions: (params: Record<string, unknown>) => ["actions", params] as const,
  action: (id: string) => ["action", id] as const,
  reasoning: (hash: string) => ["reasoning", hash] as const,
};
