// Request/response types mirroring the Levi relayer's HTTP API
// (levi-relayer/src/api/**, serialized via src/common/util/view.ts — u64s are strings).

export type Decision = "Approved" | "Escalated" | "Blocked" | "Rejected" | "Pending";

export interface SystemConfig {
  packageId: string;
  configId: string;
  registryId: string;
  relayerAddress: string;
  relayerEncryptionKey: string; // 0x-hex, 32 bytes
  thresholds: { escalate: number; block: number };
  maxStrikes: number;
  maintenance: boolean;
}

export interface Health {
  ok: boolean;
  relayer: string;
}

export interface AllowedTarget {
  target: string;
  allowed: boolean;
}

export interface Agent {
  agentId: string;
  name: string | null;
  agentWallet: string;
  owner: string;
  active: boolean;
  spendLimit: string; // u64
  threatScore: number; // 0..100000 EMA
  strikes: number;
  registeredAt: string; // u64
  actionCounter: string; // u64
  totalActions: string; // u64
  totalApproved: string; // u64
  totalBlocked: string; // u64
  totalEscalated: string; // u64
  allowedTargets: AllowedTarget[];
}

export interface AgentsList {
  total: number;
  items: Agent[];
}

export interface CheckRegistration {
  registered: boolean;
  agentAddress: string;
  agentId?: string;
  owner?: string;
  active?: boolean;
  spendLimit?: string;
  threatScore?: number;
  strikes?: number;
}

export interface EscalationLinks {
  approve: string;
  reject: string;
  review: string;
}

export interface ActionRecord {
  actionId: string;
  onchainActionId: string; // u64
  agentId: string;
  targetProgram: string;
  value: string; // u64
  status: number; // 1 pending, 2 approved, 3 escalated, 4 blocked, 5 rejected
  decision: Decision;
  rawScore: number; // 0..100000
  analyzer: string;
  reasoningHash: string; // 0x-hex
  verdictDigest: string | null;
  reasoning: string | null;
  createdAt: string;
  escalation: EscalationLinks | null;
}

export interface ActionsList {
  total: number;
  limit: number;
  offset: number;
  items: ActionRecord[];
}

export interface Verdict {
  actionId: string;
  agentId: string;
  decision: Decision;
  rawScore: number;
  status: number;
  analyzer: string;
  reasoning: string;
  reasoningHash: string;
  verdictDigest: string | null;
  skipped: boolean;
  escalation: EscalationLinks | null;
}

export interface Stats {
  totalActions: number;
  agents: number;
  fundSavedMist: string;
  byDecision: Record<Decision, number>;
}

export type Severity = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";

export interface ApprovalItem extends ActionRecord {
  severity: Severity;
}

export interface Approvals {
  pending: number;
  critical: number;
  approved: number;
  blocked: number;
  total: number;
  items: ApprovalItem[];
}

export type RuleAction = "block" | "escalate" | "flag";

export interface PolicyRule {
  name: string;
  detector: string;
  value: string;
  action: RuleAction;
}

export interface Policy {
  id: string;
  name: string;
  severity: Severity;
  category: string;
  active: boolean;
  custom: boolean;
  description: string;
  detectionLogic: string;
  scenarios: string[];
  rules: PolicyRule[];
  customization: string;
}

export interface PoliciesResponse {
  activePolicies: number;
  criticalActive: number;
  totalRules: number;
  triggeredToday: number;
  policies: Policy[];
}

export interface LibraryRule {
  id: string;
  name: string;
  severity: Severity;
  category: string;
  description: string;
  detectionLogic: string;
  scenarios: string[];
  rules: PolicyRule[];
}

export interface CreatePolicyInput {
  name: string;
  severity: Severity;
  description?: string;
  category?: string;
  rules?: PolicyRule[];
}

export interface Reasoning {
  hash: string;
  reasoning: string;
}

// ---- build → sign → execute ----

export interface BuiltTx {
  transaction: string; // base64 tx bytes (sender = user, gas = relayer)
  sender: string;
  gasOwner: string;
  agentId?: string;
  actionId?: string;
  action?: string;
  kind?: "approve" | "reject";
}

export interface BuildSubmitResult extends BuiltTx {
  agentId: string;
  actionId: string;
}

export interface SubmitResult {
  digest: string;
  actionId: string;
  verdict: Verdict;
}

export interface ResolveResult {
  digest: string;
  action: string;
  status: number;
  decision: Decision;
}

export interface ManagementExecuteResult {
  digest: string;
  agentId: string | null;
}
