import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { AddressChip } from "@/components/common/address-chip";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Agent } from "@/types/api";

/** Aggregated, read-only view of trusted targets across all agents.
 *  (On Sui the allow-list is per-agent; add/remove happens on an agent's page.) */
export function TrustedWallets({ agents }: { agents: Agent[] }) {
  const counts = new Map<string, number>();
  for (const a of agents) {
    for (const t of a.allowedTargets) {
      if (t.allowed) counts.set(t.packageId, (counts.get(t.packageId) ?? 0) + 1);
    }
  }
  const items = [...counts.entries()];

  return (
    <Card className="card-hover">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-base">Trusted Wallets</CardTitle>
          <p className="text-sm text-muted-foreground">
            Addresses your agents can interact with without restrictions.
          </p>
        </div>
        <Link href="/my-agents" className={buttonVariants({ size: "sm" })}>
          <PlusCircle className="size-4" />
          Add Address
        </Link>
      </CardHeader>
      <CardContent>
        {items.length > 0 ? (
          <ul className="space-y-2">
            {items.map(([target, count]) => (
              <li
                key={target}
                className="flex items-center justify-between gap-2 rounded-md border px-3 py-2"
              >
                <AddressChip value={target} kind="address" />
                <Badge variant="outline" className="text-muted-foreground">
                  trusted by {count} agent{count === 1 ? "" : "s"}
                </Badge>
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded-lg border border-dashed py-10 text-center text-sm text-muted-foreground">
            No whitelisted addresses yet.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
