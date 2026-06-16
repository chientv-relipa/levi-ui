"use client";

import { PageHeader } from "@/components/layout/page-header";
import { ConnectGate } from "@/components/common/connect-gate";
import { RegisterAgentForm } from "@/components/agents/register-agent-form";
import { Card, CardContent } from "@/components/ui/card";

export default function RegisterPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Register agent"
        description="Bring an agent under the firewall. You sign; the relayer sponsors gas."
      />
      <Card>
        <CardContent>
          <ConnectGate>
            <RegisterAgentForm />
          </ConnectGate>
        </CardContent>
      </Card>
    </div>
  );
}
