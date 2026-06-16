import { LayoutDashboard, Bot, Boxes, ShieldAlert, FlaskConical } from "lucide-react";

export const siteConfig = {
  name: "Levi",
  tagline: "Security firewall for autonomous on-chain agents",
  description:
    "Monitor and operate the Levi security firewall on Sui — agent reputation, action verdicts, escalations, and a live protect playground.",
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
  { title: "Agents", href: "/agents", icon: Boxes },
  { title: "My Agents", href: "/my-agents", icon: Bot, requiresWallet: true },
  { title: "Actions", href: "/actions", icon: ShieldAlert },
  { title: "Playground", href: "/playground", icon: FlaskConical, requiresWallet: true },
];
