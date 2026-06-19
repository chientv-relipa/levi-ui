import { AlertTriangle, CircleCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { SEVERITY_TONE, toneClasses } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { PolicyRule, Severity } from "@/types/api";

const ACTION_TONE: Record<string, string> = {
  block: toneClasses("danger"),
  escalate: toneClasses("warning"),
  flag: toneClasses("info"),
};

const ACTION_BORDER: Record<string, string> = {
  block: "border-l-red-500",
  escalate: "border-l-amber-500",
  flag: "border-l-sky-500",
};

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
      {children}
    </p>
  );
}

export function PolicyDetail({
  severity,
  category,
  detectionLogic,
  scenarios,
  rules,
  customization,
}: {
  severity: Severity;
  category: string;
  detectionLogic: string;
  scenarios: string[];
  rules: PolicyRule[];
  customization?: string;
}) {
  return (
    <div className="space-y-6 px-4 pb-2">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="outline" className={toneClasses(SEVERITY_TONE[severity])}>
          {severity}
        </Badge>
        <Badge variant="outline" className="text-muted-foreground uppercase">
          {category}
        </Badge>
      </div>

      <section className="space-y-2">
        <SectionLabel>Detection logic</SectionLabel>
        <div className="rounded-xl border bg-muted/40 p-3.5 text-sm leading-relaxed">
          {detectionLogic}
        </div>
      </section>

      {scenarios.length > 0 && (
        <section className="space-y-2">
          <SectionLabel>Live threat scenarios</SectionLabel>
          {scenarios.map((s, i) => (
            <div
              key={i}
              className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-700 dark:text-amber-300"
            >
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <span className="italic leading-relaxed">{s}</span>
            </div>
          ))}
        </section>
      )}

      {rules.length > 0 && (
        <section className="space-y-2">
          <SectionLabel>Active protection rules</SectionLabel>
          {rules.map((r, i) => (
            <div
              key={i}
              className={cn(
                "rounded-xl border border-l-[3px] bg-card px-3.5 py-3 shadow-sm",
                ACTION_BORDER[r.action] ?? "border-l-primary",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-sm font-medium">
                  {r.name}
                  <span className="flex items-center gap-1 text-[11px] text-emerald-500">
                    <span className="size-1.5 rounded-full bg-emerald-500" />
                    Active
                  </span>
                </span>
                <Badge variant="outline" className={cn("uppercase", ACTION_TONE[r.action])}>
                  {r.action}
                </Badge>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
                <span className="text-muted-foreground">Trigger condition</span>
                <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-foreground">
                  {r.detector}
                </code>
                <span className="text-muted-foreground">→</span>
                <code className="rounded bg-amber-500/10 px-1.5 py-0.5 font-mono text-amber-600 dark:text-amber-400">
                  {r.value}
                </code>
              </div>
            </div>
          ))}
        </section>
      )}

      <section className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3.5">
        <p className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
          <CircleCheck className="size-3.5" /> Customization profile
        </p>
        <p className="text-sm text-muted-foreground">
          {customization ?? "Customizable rule — assign it to start enforcing on your agents."}
        </p>
      </section>
    </div>
  );
}
