"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ConnectModal, useCurrentAccount } from "@mysten/dapp-kit";
import {
  Activity,
  FileText,
  Loader2,
  ScrollText,
  ShieldAlert,
  Wallet,
} from "lucide-react";
import { LeviLogo, LeviWordmark } from "@/components/brand/levi-logo";
import { LeviMascot } from "@/components/brand/levi-mascot";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

const FEATURES = [
  { icon: Activity, label: "Real-time Monitoring", tone: "text-emerald-500" },
  { icon: FileText, label: "Policy Protection", tone: "text-cyan-500" },
  { icon: ShieldAlert, label: "Threat Detection", tone: "text-sky-500" },
  { icon: ScrollText, label: "Activity Logs", tone: "text-teal-500" },
];

export default function WelcomePage() {
  const account = useCurrentAccount();
  const router = useRouter();

  // Once a wallet connects, enter the main dashboard.
  useEffect(() => {
    if (account) router.replace("/");
  }, [account, router]);

  if (account) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </main>
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-background">
      {/* low-poly textured background + ambient glows */}
      <div
        className="pointer-events-none absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url(/welcome-bg.svg)" }}
      />
      <div className="pointer-events-none absolute -left-40 -top-40 size-[32rem] rounded-full bg-emerald-500/15 blur-[120px]" />
      <div className="pointer-events-none absolute top-1/2 right-0 size-[40rem] -translate-y-1/2 translate-x-1/4 rounded-full bg-cyan-500/20 blur-[130px]" />

      {/* top-left brand */}
      <header className="relative z-10 flex items-center justify-between px-6 py-5 md:px-10">
        <LeviWordmark size="sm" />
        <a
          href="https://sui.io"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-muted-foreground hover:text-foreground"
        >
          Built on Sui
        </a>
      </header>

      <div className="relative z-10 flex min-h-[calc(100vh-5.5rem)] items-center justify-center gap-8 px-4 pb-12 lg:gap-16">
        {/* welcome card — centered */}
        <div className="w-full max-w-xl rounded-3xl border bg-card/80 p-8 shadow-2xl shadow-emerald-500/10 backdrop-blur sm:p-12">
          <div className="flex flex-col items-center text-center">
            <div className="relative">
              <div className="absolute inset-0 -z-10 rounded-full bg-gradient-to-br from-emerald-400/40 to-cyan-500/40 blur-2xl" />
              <LeviLogo className="size-24 drop-shadow-[0_8px_28px_rgba(16,185,129,0.5)]" />
            </div>
            <h1 className="mt-6 text-4xl font-bold tracking-tight">
              Welcome to <span className="text-gradient">Levi</span>
            </h1>
            <p className="mt-2 text-base text-muted-foreground">{siteConfig.tagline}</p>
          </div>

          <p className="mx-auto mt-7 max-w-md text-center text-sm leading-relaxed text-muted-foreground">
            Connect your wallet to access the firewall dashboard and protect your AI agents.
          </p>

          <div className="mt-8 grid grid-cols-2 gap-3.5">
            {FEATURES.map((f) => (
              <div
                key={f.label}
                className="flex items-center gap-3 rounded-xl border bg-muted/30 px-4 py-3.5 transition-colors hover:bg-muted/60"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-background/70">
                  <f.icon className={cn("size-4.5", f.tone)} />
                </span>
                <span className="text-sm font-medium">{f.label}</span>
              </div>
            ))}
          </div>

          <div className="mt-9">
            <ConnectModal
              trigger={
                <Button
                  size="lg"
                  className="h-12 w-full bg-gradient-to-r from-emerald-500 to-cyan-600 text-base text-white shadow-lg shadow-emerald-500/25 hover:brightness-105"
                >
                  <Wallet className="size-5" />
                  Connect Wallet
                </Button>
              }
            />
          </div>

          <div className="mt-6 flex items-center justify-center gap-6 text-xs text-muted-foreground">
            <Link href="/" className="hover:text-foreground">
              Learn more
            </Link>
            <a
              href="https://docs.sui.io"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground"
            >
              Documentation
            </a>
            <a href="mailto:support@levi.app" className="hover:text-foreground">
              Support
            </a>
          </div>
        </div>

        {/* mascot — hero figure on the right (large screens) */}
        <LeviMascot className="hidden h-[26rem] w-auto drop-shadow-[0_24px_60px_rgba(6,182,212,0.35)] lg:block xl:h-[30rem]" />
      </div>
    </main>
  );
}
