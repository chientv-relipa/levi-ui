import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { RequireWallet } from "@/components/auth/require-wallet";
import { AgentProvider } from "@/lib/agent-context";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AgentProvider>
      <RequireWallet>
        <div className="flex min-h-screen">
          <Sidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <Topbar />
            <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 p-5 md:p-8">{children}</main>
          </div>
        </div>
      </RequireWallet>
    </AgentProvider>
  );
}
