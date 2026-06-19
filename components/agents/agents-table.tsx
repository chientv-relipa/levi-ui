import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ScoreBar } from "@/components/common/score-bar";
import { AddressChip } from "@/components/common/address-chip";
import { formatAmount, mistToSui, shortId } from "@/lib/format";
import type { Agent } from "@/types/api";

export function AgentsTable({
  items,
  thresholds,
}: {
  items: Agent[];
  thresholds?: { escalate: number; block: number };
}) {
  return (
    <div className="rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Agent</TableHead>
            <TableHead>Owner</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="w-44">Reputation</TableHead>
            <TableHead className="text-right">Strikes</TableHead>
            <TableHead className="text-right">Actions</TableHead>
            <TableHead className="text-right">Spend limit</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((a) => (
            <TableRow key={a.agentId}>
              <TableCell>
                <Link href={`/agents/${a.agentId}`} className="hover:underline">
                  {a.name ? (
                    <span className="flex flex-col">
                      <span className="text-sm font-medium">{a.name}</span>
                      <span className="font-mono text-xs text-muted-foreground">
                        {shortId(a.agentId)}
                      </span>
                    </span>
                  ) : (
                    <span className="font-mono text-xs">{shortId(a.agentId)}</span>
                  )}
                </Link>
              </TableCell>
              <TableCell>
                <AddressChip value={a.owner} kind="address" />
              </TableCell>
              <TableCell>
                <Badge
                  variant="outline"
                  className={
                    a.active
                      ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                      : "text-muted-foreground"
                  }
                >
                  {a.active ? "Active" : "Inactive"}
                </Badge>
              </TableCell>
              <TableCell>
                <ScoreBar
                  score={a.threatScore}
                  escalate={thresholds?.escalate}
                  block={thresholds?.block}
                />
              </TableCell>
              <TableCell className="text-right font-mono text-xs tabular-nums">
                {a.strikes}
              </TableCell>
              <TableCell className="text-right font-mono text-xs tabular-nums">
                {formatAmount(a.totalActions)}
              </TableCell>
              <TableCell className="text-right font-mono text-xs tabular-nums">
                {mistToSui(a.spendLimit)} SUI
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
