import { LayoutDashboard, Bot, ShieldCheck, FileText, Activity, FlaskConical } from "lucide-react";

export const siteConfig = {
  name: "Levi",
  tagline: "Security firewall for autonomous on-chain agents",
  description:
    "Monitor and operate the Levi security firewall on Sui — agent reputation, action verdicts, escalations, and a full activity audit trail.",
};

export interface NavItem {
  title: string;
  href: string;
  icon: typeof LayoutDashboard;
  /** Requires a connected wallet (owner actions). */
  requiresWallet?: boolean;
}

export const navItems: NavItem[] = [
  { title: "Overview", href: "/", icon: LayoutDashboard },
  { title: "Approvals", href: "/approvals", icon: ShieldCheck },
  { title: "Policies", href: "/policies", icon: FileText },
  { title: "My Agents", href: "/my-agents", icon: Bot, requiresWallet: true },
  { title: "Playground", href: "/playground", icon: FlaskConical, requiresWallet: true },
  { title: "Activity", href: "/activity", icon: Activity },
];
