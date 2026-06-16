"use client";

import { PageHeader } from "@/components/layout/page-header";
import { ConnectGate } from "@/components/common/connect-gate";
import { ProtectForm } from "@/components/playground/protect-form";
import { Card, CardContent } from "@/components/ui/card";

export default function PlaygroundPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Playground"
        description="Submit an action through the firewall as the connected agent and see the live verdict."
      />
      <Card>
        <CardContent>
          <ConnectGate description="Connect the agent's wallet to submit a protected action. The relayer sponsors gas.">
            <ProtectForm />
          </ConnectGate>
        </CardContent>
      </Card>
    </div>
  );
}
