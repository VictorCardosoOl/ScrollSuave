interface BrandIconProps {
  className?: string
  size?: number
}

export function BrandIcon({ className, size = 28 }: BrandIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 28 28"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
      className={className ? `text-[#0B0B0C] ${className}` : 'text-[#0B0B0C]'}
    >
      <rect x="3" y="7" width="6" height="14" rx="3" fill="currentColor" />
      <circle cx="18" cy="14" r="7" fill="currentColor" />
    </svg>
  )
}
