import type { Decision } from "@/types/api";

/** Shorten a 0x address/object id to 0x1234…abcd. */
export function shortId(id: string | undefined | null, lead = 6, tail = 4): string {
  if (!id) return "—";
  if (id.length <= lead + tail + 2) return id;
  return `${id.slice(0, lead)}…${id.slice(-tail)}`;
}

/** Format a u64-as-string (or number) with thousands separators. */
export function formatAmount(v: string | number | bigint | undefined | null): string {
  if (v === undefined || v === null || v === "") return "0";
  try {
    return BigInt(v).toLocaleString("en-US");
  } catch {
    return String(v);
  }
}

const MIST_PER_SUI = 1_000_000_000n;

/** Parse a decimal SUI string into a MIST (u64) string. Returns null if invalid. */
export function suiToMist(sui: string): string | null {
  const m = sui.trim().match(/^(\d+)(?:\.(\d{1,9}))?$/);
  if (!m) return null;
  const whole = BigInt(m[1]);
  const frac = BigInt((m[2] ?? "").padEnd(9, "0"));
  return (whole * MIST_PER_SUI + frac).toString();
}

/** Format a MIST (u64 string) as a human SUI amount. */
export function mistToSui(mist: string | number | bigint, maxFractionDigits = 4): string {
  let v: bigint;
  try {
    v = BigInt(mist);
  } catch {
    return "0";
  }
  const whole = v / MIST_PER_SUI;
  const frac = v % MIST_PER_SUI;
  if (frac === 0n) return whole.toLocaleString("en-US");
  const fracStr = frac.toString().padStart(9, "0").slice(0, maxFractionDigits).replace(/0+$/, "");
  return `${whole.toLocaleString("en-US")}${fracStr ? "." + fracStr : ""}`;
}

/** Format an epoch-ms (u64 string) as a local date-time. */
export function formatDate(ms: string | number | undefined | null): string {
  const n = Number(ms);
  if (!n) return "—";
  try {
    return new Date(n).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
  } catch {
    return String(ms);
  }
}

/** Threat/raw score is on a 0..100000 scale; render as a percentage. */
export const SCORE_SCALE = 100_000;

export function scorePercent(score: number): number {
  return Math.max(0, Math.min(100, (score / SCORE_SCALE) * 100));
}

export function formatScore(score: number): string {
  return `${scorePercent(score).toFixed(1)}%`;
}

/** Map a decision to a semantic tone used across badges/charts. */
export type Tone = "success" | "warning" | "danger" | "muted" | "info";

/** Map a threat score to a risk tier label + tone (mirrors the on-chain thresholds). */
export function riskTier(
  score: number,
  escalate = 40_000,
  block = 70_000,
): { label: string; tone: Tone } {
  if (score >= block) return { label: "Tier 3", tone: "danger" };
  if (score >= escalate) return { label: "Tier 2", tone: "warning" };
  return { label: "Tier 1", tone: "success" };
}

export const DECISION_TONE: Record<Decision, Tone> = {
  Approved: "success",
  Escalated: "warning",
  Blocked: "danger",
  Rejected: "danger",
  Pending: "muted",
};

export const SEVERITY_TONE: Record<string, Tone> = {
  CRITICAL: "danger",
  HIGH: "warning",
  MEDIUM: "info",
  LOW: "success",
};

export const DECISION_HEX: Record<Decision, string> = {
  Approved: "#22c55e",
  Escalated: "#f59e0b",
  Blocked: "#ef4444",
  Rejected: "#b91c1c",
  Pending: "#94a3b8",
};

export function toneClasses(tone: Tone): string {
  switch (tone) {
    case "success":
      return "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30";
    case "warning":
      return "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30";
    case "danger":
      return "bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30";
    case "info":
      return "bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30";
    default:
      return "bg-muted text-muted-foreground border-border";
  }
}
