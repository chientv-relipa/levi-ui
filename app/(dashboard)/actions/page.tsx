"use client";

import { useState } from "react";
import { ShieldAlert } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { ActionsTable } from "@/components/actions/actions-table";
import { EmptyState } from "@/components/common/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useActions } from "@/lib/hooks/queries";

const DECISIONS = ["Approved", "Escalated", "Blocked", "Rejected", "Pending"] as const;
const PAGE = 25;

export default function ActionsPage() {
  const [decision, setDecision] = useState<string>("all");
  const [offset, setOffset] = useState(0);

  const { data, isLoading, isError, error } = useActions({
    decision: decision === "all" ? undefined : decision,
    limit: PAGE,
    offset,
  });

  return (
    <div className="space-y-6">
      <PageHeader title="Actions" description="Every action the firewall has scored, newest first.">
        <Select
          value={decision}
          onValueChange={(v) => {
            setDecision(v ?? "all");
            setOffset(0);
          }}
        >
          <SelectTrigger size="sm" className="w-40">
            <SelectValue placeholder="Decision" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All decisions</SelectItem>
            {DECISIONS.map((d) => (
              <SelectItem key={d} value={d}>
                {d}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </PageHeader>

      {isLoading ? (
        <Skeleton className="h-64 rounded-xl" />
      ) : data && data.items.length > 0 ? (
        <>
          <ActionsTable items={data.items} />
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>
              {offset + 1}–{offset + data.items.length} of {data.total}
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={offset === 0}
                onClick={() => setOffset(Math.max(0, offset - PAGE))}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={offset + PAGE >= data.total}
                onClick={() => setOffset(offset + PAGE)}
              >
                Next
              </Button>
            </div>
          </div>
        </>
      ) : (
        <EmptyState
          icon={ShieldAlert}
          title="No actions"
          description={isError ? (error as Error)?.message : "Nothing matches this filter yet."}
        />
      )}
    </div>
  );
}
