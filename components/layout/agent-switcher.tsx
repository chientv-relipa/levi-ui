"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCurrentAccount } from "@mysten/dapp-kit";
import { ChevronDown, Zap } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { buttonVariants } from "@/components/ui/button";
import { useMyAgents } from "@/lib/hooks/queries";
import { shortId } from "@/lib/format";
import { cn } from "@/lib/utils";

export function AgentSwitcher() {
  const account = useCurrentAccount();
  const pathname = usePathname();
  const router = useRouter();
  const { data } = useMyAgents(account?.address);
  const agents = data?.items ?? [];

  if (!account || agents.length === 0) return null;

  const currentId = pathname.match(/^\/agents\/([^/]+)/)?.[1];
  const selected = agents.find((a) => a.agentId === currentId) ?? agents[0];
  const label = selected.name || shortId(selected.agentId);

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
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Your agents</DropdownMenuLabel>
        {agents.map((a) => (
          <DropdownMenuItem key={a.agentId} onClick={() => router.push(`/agents/${a.agentId}`)}>
            <span className="flex size-5 items-center justify-center rounded-md bg-gradient-to-br from-primary to-sky-400 text-primary-foreground">
              <Zap className="size-3" />
            </span>
            <span className="truncate">{a.name || shortId(a.agentId)}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
