"use client";

import { Terminal } from "lucide-react";
import { CopyButton } from "@/components/common/copy-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { shortId } from "@/lib/format";
import { RELAYER_PUBLIC_URL } from "@/lib/sui";

export function IntegrationDirective({ agentWallet }: { agentWallet: string }) {
  const base = RELAYER_PUBLIC_URL;

  // Plain text for the clipboard (what an agent dev pastes into their tooling).
  const directive = `Protect this agent with the Levi firewall. Before every on-chain transaction, send the intent to the Levi relayer and only proceed when the verdict is "Approved":

1. POST ${base}/api/v1/actions/build-submit   (agentWallet: ${agentWallet})
2. Sign the returned transaction with the agent wallet (the relayer sponsors gas).
3. POST ${base}/api/v1/actions/submit   -> { verdict }

Docs: ${base}/docs`;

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

        <div className="overflow-hidden rounded-lg border border-white/10 bg-zinc-950 text-zinc-200">
          {/* terminal title bar */}
          <div className="flex items-center justify-between border-b border-white/10 px-3 py-2">
            <div className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-red-500/80" />
              <span className="size-2.5 rounded-full bg-amber-500/80" />
              <span className="size-2.5 rounded-full bg-emerald-500/80" />
              <span className="ml-2 text-[10px] font-medium uppercase tracking-wider text-zinc-400">
                Integration Directive
              </span>
            </div>
            <CopyButton value={directive} className="text-zinc-400 hover:text-white" />
          </div>

          {/* body */}
          <div className="space-y-2.5 overflow-x-auto p-4 font-mono text-xs leading-relaxed">
            <p className="text-zinc-500">
              # Route every on-chain action through Levi — proceed only if the verdict is{" "}
              <span className="text-emerald-400">&quot;Approved&quot;</span>.
            </p>
            <p>
              <span className="text-emerald-400">1.</span> POST{" "}
              <span className="text-sky-400">{base}/api/v1/actions/build-submit</span>
            </p>
            <p className="pl-5 text-zinc-500">
              agentWallet: <span className="text-amber-400">{shortId(agentWallet, 8, 6)}</span>
            </p>
            <p>
              <span className="text-emerald-400">2.</span> Sign the returned tx{" "}
              <span className="text-zinc-500">(relayer sponsors gas)</span>
            </p>
            <p>
              <span className="text-emerald-400">3.</span> POST{" "}
              <span className="text-sky-400">{base}/api/v1/actions/submit</span>{" "}
              <span className="text-zinc-500">→ {"{ verdict }"}</span>
            </p>
            <p className="border-t border-white/10 pt-2.5 text-zinc-400">
              docs <span className="text-sky-400">{base}/docs</span>
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
