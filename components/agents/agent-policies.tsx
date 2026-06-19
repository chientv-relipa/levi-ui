"use client";

import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/common/empty-state";
import * as api from "@/lib/api/endpoints";
import { qk } from "@/lib/api/query-keys";
import { usePolicies } from "@/lib/hooks/queries";
import { SEVERITY_TONE, toneClasses } from "@/lib/format";
import type { Policy } from "@/types/api";

/** The firewall policies that apply to one specific agent (workspace model). Toggling here
 *  enables/disables a guard for THIS agent only — the engine honors it per-agent at scoring. */
export function AgentPolicies({ agentId }: { agentId: string }) {
  const { data, isLoading } = usePolicies(agentId);
  const queryClient = useQueryClient();
  const policies = data?.policies ?? [];

  async function toggle(p: Policy, active: boolean) {
    try {
      await api.setPolicyActive(p.id, active, agentId);
      await queryClient.invalidateQueries({ queryKey: qk.policies });
      toast.success(active ? "Policy enabled for this agent" : "Policy disabled for this agent", {
        description: p.name,
      });
    } catch (e) {
      toast.error("Couldn't update policy", { description: e instanceof Error ? e.message : String(e) });
    }
  }

  if (isLoading) return <Skeleton className="h-40" />;
  if (policies.length === 0) return <EmptyState icon={FileText} title="No policies" />;

  return (
    <div className="space-y-2">
      {policies.map((p) => (
        <div
          key={p.id}
          className="flex items-center justify-between gap-3 rounded-lg border bg-card px-3 py-2.5"
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="truncate text-sm font-medium">{p.name}</span>
              <Badge variant="outline" className={toneClasses(SEVERITY_TONE[p.severity])}>
                {p.severity}
              </Badge>
              {p.custom && (
                <Badge variant="outline" className="text-muted-foreground uppercase">
                  Custom
                </Badge>
              )}
            </div>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">{p.rules.length} rules</p>
          </div>
          <Switch
            checked={p.active}
            onCheckedChange={(v) => toggle(p, v)}
            aria-label={`Toggle ${p.name} for this agent`}
          />
        </div>
      ))}
    </div>
  );
}
