"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LeviLogo } from "@/components/brand/levi-logo";
import { AgentSwitcher } from "@/components/layout/agent-switcher";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { WalletMenu } from "@/components/layout/wallet-menu";
import { navItems, siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

export function Topbar() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 px-5 backdrop-blur">
      <Link href="/" className="flex items-center gap-2 md:hidden">
        <LeviLogo className="size-6" />
        <span className="font-semibold">{siteConfig.name}</span>
      </Link>

      {/* compact nav on small screens */}
      <nav className="hidden items-center gap-1 max-md:flex">
        {navItems.slice(0, 3).map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-md px-2 py-1 text-xs",
                active ? "bg-muted font-medium" : "text-muted-foreground",
              )}
            >
              {item.title}
            </Link>
          );
        })}
      </nav>

      <div className="flex-1" />
      <AgentSwitcher />
      <ThemeToggle />
      <WalletMenu />
    </header>
  );
}
