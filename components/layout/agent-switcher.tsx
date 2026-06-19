"use client";

import { useRouter } from "next/navigation";
import { Check, ChevronDown, Settings2, Zap } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { buttonVariants } from "@/components/ui/button";
import { useActiveAgent } from "@/lib/agent-context";
import { shortId } from "@/lib/format";
import { cn } from "@/lib/utils";

export function AgentSwitcher() {
  const router = useRouter();
  const { agents, activeAgent, activeAgentId, setActiveAgentId } = useActiveAgent();

  if (agents.length === 0) return null;

  const label = activeAgent?.name || (activeAgent ? shortId(activeAgent.agentId) : "Select agent");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(buttonVariants({ variant: "outline", size: "sm" }), "gap-2")}
      >
        <span className="flex size-5 items-center justify-center rounded-md bg-gradient-to-br from-primary to-sky-400 text-primary-foreground">
          <Zap className="size-3" />
        </span>
        <span className="max-w-28 truncate">{label}</span>
        <ChevronDown className="size-3.5 opacity-70" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Active workspace agent</DropdownMenuLabel>
          {agents.map((a) => {
            const selected = a.agentId === activeAgentId;
            return (
              <DropdownMenuItem key={a.agentId} onClick={() => setActiveAgentId(a.agentId)}>
                <span className="flex size-5 items-center justify-center rounded-md bg-gradient-to-br from-primary to-sky-400 text-primary-foreground">
                  <Zap className="size-3" />
                </span>
                <span className="flex-1 truncate">{a.name || shortId(a.agentId)}</span>
                {selected && <Check className="size-4 text-primary" />}
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => activeAgentId && router.push(`/agents/${activeAgentId}`)}
          disabled={!activeAgentId}
        >
          <Settings2 className="size-4" />
          Manage this agent
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
