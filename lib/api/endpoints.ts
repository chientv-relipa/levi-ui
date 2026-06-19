import { apiDelete, apiGet, apiPost, qs } from "./client";
import type {
  ActionRecord,
  ActionsList,
  Agent,
  AgentsList,
  Approvals,
  PoliciesResponse,
  Policy,
  LibraryRule,
  CreatePolicyInput,
  BuildSubmitResult,
  BuiltTx,
  CheckRegistration,
  ManagementExecuteResult,
  Reasoning,
  ResolveResult,
  Stats,
  SubmitResult,
  SystemConfig,
} from "@/types/api";

// ---- reads ----

export const getSystemConfig = () => apiGet<SystemConfig>("system/config");
export const getStats = () => apiGet<Stats>("stats");
export const getApprovals = () => apiGet<Approvals>("approvals");
export const getPolicies = (agent?: string) =>
  apiGet<PoliciesResponse>(`policies${qs({ agent })}`);
export const setPolicyActive = (id: string, active: boolean, agent?: string) =>
  apiPost<{ id: string; active: boolean }>(`policies/${id}${qs({ agent })}`, { active });
export const createPolicy = (b: CreatePolicyInput, agent?: string) =>
  apiPost<Policy>(`policies${qs({ agent })}`, b);
export const deletePolicy = (id: string, agent?: string) =>
  apiDelete<{ id: string; deleted: boolean }>(`policies/${id}${qs({ agent })}`);
export const getRuleLibrary = () => apiGet<{ rules: LibraryRule[] }>("policies/library");
export const listAgents = () => apiGet<AgentsList>("agents");
export const getAgent = (id: string) => apiGet<Agent>(`agents/${id}`);
export const myAgents = (owner: string) => apiGet<AgentsList>(`agents${qs({ owner })}`);
export const checkRegistration = (agentAddress: string) =>
  apiGet<CheckRegistration>(`agents/check-registration${qs({ agentAddress })}`);

export const listActions = (params: {
  agentId?: string;
  decision?: string;
  limit?: number;
  offset?: number;
}) => apiGet<ActionsList>(`actions${qs(params)}`);

export const getAction = (id: string) => apiGet<ActionRecord>(`actions/${id}`);
export const getReasoning = (hash: string) =>
  apiGet<Reasoning>(`reasoning/${hash.replace(/^0x/, "")}`);

// ---- agent management: build → sign → execute ----

export const buildRegister = (b: {
  ownerAddress: string;
  agentWallet: string;
  spendLimit: string;
}) => apiPost<BuiltTx>("agents/build-register", b);

export const buildActivate = (id: string, ownerAddress: string) =>
  apiPost<BuiltTx>(`agents/${id}/build-activate`, { ownerAddress });

export const buildDeactivate = (id: string, ownerAddress: string) =>
  apiPost<BuiltTx>(`agents/${id}/build-deactivate`, { ownerAddress });

export const buildUpdateTarget = (
  id: string,
  b: { ownerAddress: string; target: string; allowed: boolean },
) => apiPost<BuiltTx>(`agents/${id}/build-update-target`, b);

export const executeManagement = (b: { transaction: string; signature: string }) =>
  apiPost<ManagementExecuteResult>("agents/execute", b);

export const setAgentName = (id: string, name: string) =>
  apiPost<{ agentId: string; name: string }>(`agents/${id}/name`, { name });

export const archiveAgent = (id: string, archived: boolean) =>
  apiPost<{ agentId: string; archived: boolean }>(`agents/${id}/archive`, { archived });

// ---- escalation: build → sign → resolve ----

export const buildApprove = (id: string, ownerAddress: string) =>
  apiPost<BuiltTx>(`actions/${id}/build-approve`, { ownerAddress });

export const buildReject = (id: string, ownerAddress: string) =>
  apiPost<BuiltTx>(`actions/${id}/build-reject`, { ownerAddress });

export const resolveAction = (id: string, b: { transaction: string; signature: string }) =>
  apiPost<ResolveResult>(`actions/${id}/resolve`, b);

// ---- action submit (playground): build → sign → submit ----

export const buildSubmit = (b: {
  agentWallet: string;
  targetProgram: string;
  value: string;
  encryptedPayload: string;
  commitmentHash: string;
  actionId?: string;
  gasBudget?: number;
}) => apiPost<BuildSubmitResult>("actions/build-submit", b);

export const submitAction = (b: { transaction: string; signature: string }) =>
  apiPost<SubmitResult>("actions/submit", b);
