"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

const SHIELD =
  "M24 3.5 L39.5 8.6 Q41.8 9.35 41.8 11.8 V23 C41.8 33.4 34.4 41.7 24 44.5 C13.6 41.7 6.2 33.4 6.2 23 V11.8 Q6.2 9.35 8.5 8.6 Z";

/**
 * Levi brand mark — a shield carrying a geometric "L", filled with the emerald→cyan brand
 * gradient with a glass sheen, a bright top highlight, a soft bottom shade for depth, and a
 * subtly embossed letter. Self-contained SVG; size via `className` (e.g. `size-8`). Gradient
 * ids are scoped per instance so multiple marks can render safely on the same page.
 */
export function LeviLogo({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const grad = `lg-grad-${uid}`;
  const sheen = `lg-sheen-${uid}`;
  const shade = `lg-shade-${uid}`;
  const lfill = `lg-l-${uid}`;

  return (
    <svg viewBox="0 0 48 48" role="img" aria-label="Levi" className={cn("shrink-0", className)} fill="none">
      <defs>
        <linearGradient id={grad} x1="8" y1="5" x2="40" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#34d399" />
          <stop offset="0.5" stopColor="#10b981" />
          <stop offset="1" stopColor="#06b6d4" />
        </linearGradient>
        <linearGradient id={sheen} x1="24" y1="4" x2="24" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={shade} x1="24" y1="28" x2="24" y2="45" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#053b3b" stopOpacity="0" />
          <stop offset="1" stopColor="#053b3b" stopOpacity="0.22" />
        </linearGradient>
        <linearGradient id={lfill} x1="24" y1="12" x2="24" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e9fff8" />
        </linearGradient>
      </defs>

      {/* body → glass sheen (top) → depth shade (bottom) */}
      <path d={SHIELD} fill={`url(#${grad})`} />
      <path d={SHIELD} fill={`url(#${sheen})`} />
      <path d={SHIELD} fill={`url(#${shade})`} />
      {/* crisp bright inner edge */}
      <path d={SHIELD} stroke="#ffffff" strokeOpacity="0.45" strokeWidth="1.1" />

      {/* embossed "L": faint dark drop under a white-ish letter */}
      <g transform="translate(0 0.7)" fill="#053b3b" fillOpacity="0.22">
        <rect x="17.5" y="13" width="5" height="17.5" rx="2.2" />
        <rect x="17.5" y="25.5" width="13" height="5" rx="2.2" />
      </g>
      <g fill={`url(#${lfill})`}>
        <rect x="17.5" y="13" width="5" height="17.5" rx="2.2" />
        <rect x="17.5" y="25.5" width="13" height="5" rx="2.2" />
      </g>
    </svg>
  );
}

const SIZES = {
  sm: { mark: "size-7", name: "text-lg", tag: "text-[9px]", gap: "gap-2" },
  md: { mark: "size-9", name: "text-2xl", tag: "text-[10px]", gap: "gap-2.5" },
  lg: { mark: "size-12", name: "text-4xl", tag: "text-xs", gap: "gap-3" },
} as const;

/**
 * Horizontal Levi lockup — the shield mark + the "Levi" wordmark (brand gradient text), with an
 * optional "FIREWALL" tagline. Built for landing/marketing headers. Uses the site font so it
 * stays crisp at any size and adapts to light/dark.
 */
export function LeviWordmark({
  size = "md",
  tagline = false,
  className,
}: {
  size?: keyof typeof SIZES;
  tagline?: boolean;
  className?: string;
}) {
  const s = SIZES[size];
  return (
    <span className={cn("inline-flex items-center", s.gap, className)}>
      <LeviLogo className={cn(s.mark, "drop-shadow-[0_2px_8px_rgba(16,185,129,0.35)]")} />
      <span className="flex flex-col leading-none">
        <span className={cn("font-bold tracking-tight text-gradient", s.name)}>Levi</span>
        {tagline && (
          <span className={cn("mt-1 font-medium uppercase tracking-[0.22em] text-muted-foreground", s.tag)}>
            Firewall
          </span>
        )}
      </span>
    </span>
  );
}
