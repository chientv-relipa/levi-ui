"use client";

import { Terminal } from "lucide-react";
import { CopyButton } from "@/components/common/copy-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RELAYER_PUBLIC_URL } from "@/lib/sui";

export function IntegrationDirective({ agentWallet }: { agentWallet: string }) {
  const directive = `Protect this agent with the Levi firewall. Before every on-chain transaction, send the intent to the Levi relayer and only proceed when the verdict is "Approved":

1. POST ${RELAYER_PUBLIC_URL}/api/v1/actions/build-submit   (agentWallet: ${agentWallet})
2. Sign the returned transaction with the agent wallet (the relayer sponsors gas).
3. POST ${RELAYER_PUBLIC_URL}/api/v1/actions/submit   -> { verdict }

Docs: ${RELAYER_PUBLIC_URL}/docs`;

  return (
    <Card className="card-hover">
      <CardHeader className="flex flex-row items-center gap-2">
        <Terminal className="size-4 text-primary" />
        <CardTitle className="text-base">Agent Integration Directive</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">
          Paste this into your AI agent so it routes every action through the Levi security firewall.
        </p>
        <div className="relative rounded-lg border bg-muted/40 p-4">
          <div className="absolute top-3 right-3">
            <CopyButton value={directive} />
          </div>
          <pre className="overflow-x-auto pr-8 font-mono text-xs leading-relaxed whitespace-pre-wrap">
            {directive}
          </pre>
        </div>
      </CardContent>
    </Card>
  );
}
