// Minimal line-icon set drawn to feel restrained and editorial.
import type { SVGProps } from 'react'

const base = {
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
}

export const ArrowLeft = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} {...p}>
    <path d="M19 12H5M11 18l-6-6 6-6" />
  </svg>
)
export const ArrowRight = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)
export const Shield = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} {...p}>
    <path d="M12 3l7 3v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" />
    <path d="M9 12l2 2 4-4" />
  </svg>
)
export const Trend = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} {...p}>
    <path d="M3 17l6-6 4 4 8-8" />
    <path d="M21 7v5h-5" />
  </svg>
)
export const Scale = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} {...p}>
    <path d="M12 3v18M7 21h10M12 3l-7 4 3 5a3 3 0 01-6 0M12 3l7 4-3 5a3 3 0 006 0" />
  </svg>
)
export const Crown = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} {...p}>
    <path d="M3 8l4 4 5-7 5 7 4-4-2 11H5L3 8z" />
  </svg>
)
export const Check = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} width={28} height={28} {...p}>
    <path d="M5 12l5 5L20 7" />
  </svg>
)
export const Phone = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} width={18} height={18} {...p}>
    <path d="M5 4h4l2 5-3 2a12 12 0 005 5l2-3 5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z" />
  </svg>
)
export const Mail = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} width={18} height={18} {...p}>
    <rect x="3" y="5" width="18" height="14" rx="1" />
    <path d="M3 7l9 6 9-6" />
  </svg>
)
export const Pin = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} width={18} height={18} {...p}>
    <path d="M12 21s7-5.5 7-11a7 7 0 10-14 0c0 5.5 7 11 7 11z" />
    <circle cx="12" cy="10" r="2.5" />
  </svg>
)

// ── Bespoke service / governance marks (hand-drawn, editorial line style) ──
export const Compass = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M15.5 8.5l-2 5-5 2 2-5 5-2z" />
    <circle cx="12" cy="12" r="0.6" fill="currentColor" stroke="none" />
  </svg>
)
export const Building = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} {...p}>
    <path d="M4 21V8l8-5 8 5v13" />
    <path d="M3 21h18" />
    <path d="M10 21v-4h4v4" />
    <path d="M8 11h.01M12 11h.01M16 11h.01M8 14h.01M16 14h.01" />
  </svg>
)
export const Bell = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} {...p}>
    <path d="M4 18h16" />
    <path d="M6 18a6 6 0 0112 0" />
    <path d="M12 6V4" />
    <circle cx="12" cy="3.3" r="0.8" />
  </svg>
)
export const Coins = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M8.5 13.5l2.5-3 2 2 3-3.5" />
    <path d="M16 9h-2.4M16 9v2.4" />
  </svg>
)
export const Gem = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} {...p}>
    <path d="M6 4h12l3 5-9 11L3 9l3-5z" />
    <path d="M3 9h18" />
    <path d="M9 4l3 16 3-16" />
  </svg>
)
export const Column = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} {...p}>
    <path d="M3 9l9-5 9 5" />
    <path d="M3 9h18" />
    <path d="M6 9v9M10 9v9M14 9v9M18 9v9" />
    <path d="M4 21h16" />
  </svg>
)
export const Spark = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} {...p}>
    <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z" />
  </svg>
)
export const Lock = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} {...p}>
    <rect x="5" y="11" width="14" height="9" rx="1.5" />
    <path d="M8 11V8a4 4 0 018 0v3" />
    <circle cx="12" cy="15.4" r="1" />
  </svg>
)

export const VALUE_ICONS = [Shield, Trend, Scale, Crown]
// One mark per service (Advisory · Management · Hospitality · Revenue · Experience · Legacy)
export const SERVICE_ICONS = [Compass, Building, Bell, Coins, Gem, Column]
// One mark per governance principle (Integrity · Excellence · Stewardship · Innovation · Confidentiality)
export const GOV_ICONS = [Shield, Crown, Scale, Spark, Lock]
