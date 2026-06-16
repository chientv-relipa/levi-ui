import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DecisionBadge } from "@/components/common/decision-badge";
import { ScoreBar } from "@/components/common/score-bar";
import { AddressChip } from "@/components/common/address-chip";
import { formatAmount, shortId } from "@/lib/format";
import type { ActionRecord } from "@/types/api";

export function ActionsTable({
  items,
  showAgent = true,
}: {
  items: ActionRecord[];
  showAgent?: boolean;
}) {
  return (
    <div className="rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Action</TableHead>
            {showAgent && <TableHead>Agent</TableHead>}
            <TableHead>Target</TableHead>
            <TableHead className="text-right">Value</TableHead>
            <TableHead className="w-44">Threat score</TableHead>
            <TableHead>Decision</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((a) => (
            <TableRow key={a.actionId}>
              <TableCell>
                <Link href={`/actions/${a.actionId}`} className="font-mono text-xs hover:underline">
                  #{a.onchainActionId} · {shortId(a.actionId, 4, 4)}
                </Link>
              </TableCell>
              {showAgent && (
                <TableCell>
                  <AddressChip value={a.agentId} />
                </TableCell>
              )}
              <TableCell>
                <AddressChip value={a.targetProgram} kind="address" />
              </TableCell>
              <TableCell className="text-right font-mono text-xs tabular-nums">
                {formatAmount(a.value)}
              </TableCell>
              <TableCell>
                <ScoreBar score={a.rawScore} />
              </TableCell>
              <TableCell>
                <DecisionBadge decision={a.decision} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
