import { useId } from 'react'

interface BrandIconProps {
  className?: string
  size?: number
}

export function BrandIcon({ className, size = 32 }: BrandIconProps) {
  const uid = useId().replace(/:/g, '')
  const bgId = `ss-bg-${uid}`
  const rimId = `ss-rim-${uid}`
  const goldId = `ss-gold-${uid}`
  const trailId = `ss-trail-${uid}`

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 128 128"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={bgId} x1="12" y1="8" x2="116" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2B231E" />
          <stop offset="100%" stopColor="#17120F" />
        </linearGradient>
        <linearGradient id={rimId} x1="16" y1="12" x2="112" y2="116" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E2BF7D" stopOpacity="0.52" />
          <stop offset="50%" stopColor="#C9A15D" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#E2BF7D" stopOpacity="0.38" />
        </linearGradient>
        <linearGradient id={goldId} x1="64" y1="38" x2="64" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E8C684" />
          <stop offset="100%" stopColor="#B58A45" />
        </linearGradient>
        <linearGradient id={trailId} x1="64" y1="22" x2="64" y2="106" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E8C684" stopOpacity="0.08" />
          <stop offset="50%" stopColor="#E8C684" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#E8C684" stopOpacity="0.08" />
        </linearGradient>
      </defs>

      <rect x="4" y="4" width="120" height="120" rx="34" fill={`url(#${bgId})`} />
      <rect x="5" y="5" width="118" height="118" rx="33" stroke={`url(#${rimId})`} strokeWidth="1.5" />

      <path d="M 35 44 C 31 58, 31 70, 35 84" stroke={`url(#${trailId})`} strokeWidth="2" strokeLinecap="round" />
      <path d="M 93 44 C 97 58, 97 70, 93 84" stroke={`url(#${trailId})`} strokeWidth="2" strokeLinecap="round" />

      <path
        d="M 64 26 C 47.5 26 40 37.5 40 54 L 40 73 C 40 89.5 50 101 64 101 C 78 101 88 89.5 88 73 L 88 54 C 88 37.5 80.5 26 64 26 Z"
        stroke="#FAF8F4"
        strokeWidth="4.5"
        strokeLinejoin="round"
      />

      <line x1="64" y1="27.5" x2="64" y2="38" stroke="#FAF8F4" strokeOpacity="0.35" strokeWidth="2" strokeLinecap="round" />

      <rect x="59.5" y="39" width="9" height="22" rx="4.5" fill={`url(#${goldId})`} />
      <line x1="61.5" y1="45" x2="66.5" y2="45" stroke="#241E1A" strokeOpacity="0.35" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="61.5" y1="50" x2="66.5" y2="50" stroke="#241E1A" strokeOpacity="0.35" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="61.5" y1="55" x2="66.5" y2="55" stroke="#241E1A" strokeOpacity="0.35" strokeWidth="1.4" strokeLinecap="round" />

      <path d="M 57 74 C 61 78.5, 67 78.5, 71 74" stroke="#E0BC7A" strokeWidth="2.6" strokeLinecap="round" opacity="0.85" />
    </svg>
  )
}
