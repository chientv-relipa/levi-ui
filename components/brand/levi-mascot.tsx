"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

/**
 * Levi mascot — a friendly flat shield character (brand emerald→cyan) waving hello. A 2D,
 * theme-agnostic illustration used as the hero figure on the welcome screen.
 */
export function LeviMascot({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const body = `m-body-${uid}`;
  const sheen = `m-sheen-${uid}`;
  const shield =
    "M110 26 L168 44 Q176 46.5 176 55 V120 C176 160 150 188 110 200 C70 188 44 160 44 120 V55 Q44 46.5 52 44 Z";

  return (
    <svg viewBox="0 0 224 250" role="img" aria-label="Levi mascot" className={cn("shrink-0", className)} fill="none">
      <defs>
        <linearGradient id={body} x1="44" y1="26" x2="176" y2="200" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#34d399" />
          <stop offset="0.5" stopColor="#10b981" />
          <stop offset="1" stopColor="#06b6d4" />
        </linearGradient>
        <linearGradient id={sheen} x1="110" y1="26" x2="110" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.32" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* ground shadow */}
      <ellipse cx="112" cy="236" rx="62" ry="9" fill="#053b3b" fillOpacity="0.12" />

      {/* legs + feet */}
      <g stroke="#0d9488" strokeWidth="15" strokeLinecap="round">
        <path d="M95 190 L90 220" />
        <path d="M129 190 L134 220" />
      </g>
      <ellipse cx="86" cy="224" rx="13" ry="8" fill="#0b7d72" />
      <ellipse cx="138" cy="224" rx="13" ry="8" fill="#0b7d72" />

      {/* arms — left relaxed, right waving up */}
      <g stroke="#0d9488" strokeWidth="15" strokeLinecap="round" fill="none">
        <path d="M52 104 Q34 116 28 132" />
        <path d="M170 80 Q192 66 198 44" />
      </g>
      <circle cx="26" cy="134" r="9" fill="#0b7d72" />
      <circle cx="200" cy="42" r="9" fill="#0b7d72" />

      {/* shield body + sheen + bright rim */}
      <path d={shield} fill={`url(#${body})`} />
      <path d={shield} fill={`url(#${sheen})`} />
      <path d={shield} stroke="#ffffff" strokeOpacity="0.4" strokeWidth="2" />

      {/* face: eyes */}
      <g>
        <circle cx="90" cy="96" r="18" fill="#ffffff" />
        <circle cx="134" cy="96" r="18" fill="#ffffff" />
        <circle cx="93" cy="100" r="9" fill="#06302e" />
        <circle cx="137" cy="100" r="9" fill="#06302e" />
        <circle cx="89.5" cy="96.5" r="3.2" fill="#ffffff" />
        <circle cx="133.5" cy="96.5" r="3.2" fill="#ffffff" />
      </g>
      {/* cheeks */}
      <circle cx="72" cy="120" r="7" fill="#ffffff" fillOpacity="0.18" />
      <circle cx="152" cy="120" r="7" fill="#ffffff" fillOpacity="0.18" />
      {/* smile */}
      <path d="M97 122 Q112 137 127 122" stroke="#06302e" strokeWidth="4.5" strokeLinecap="round" fill="none" />
    </svg>
  );
}
