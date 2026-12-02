'use client'

import { type PointerEvent, type ReactNode, useRef } from 'react'
import { cn } from '@/lib/utils'

interface ErgonomicCardProps {
  children: ReactNode
  className?: string
  as?: 'div' | 'article' | 'section'
}

/**
 * Airy translucent frosted surface with zero-re-render cursor-tracking champagne sheen.
 */
export function ErgonomicCard({ children, className, as: Tag = 'div' }: ErgonomicCardProps) {
  const ref = useRef<HTMLDivElement>(null)

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`)
    el.style.setProperty('--my', `${e.clientY - rect.top}px`)
  }

  return (
    <Tag
      ref={ref as React.RefObject<HTMLDivElement>}
      onPointerMove={handlePointerMove}
      className={cn(
        'group/ergo relative overflow-hidden rounded-[28px] bg-white/55 backdrop-blur-xl ring-1 ring-stone-900/[0.04] shadow-[0_24px_60px_-32px_rgba(36,30,26,0.12)] transition-all duration-300 hover:bg-white/75 hover:shadow-[0_28px_70px_-30px_rgba(36,30,26,0.16)]',
        className
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/ergo:opacity-100"
        style={{
          background:
            'radial-gradient(320px circle at var(--mx, 50%) var(--my, 50%), rgba(200,162,104,0.12), transparent 70%)',
        }}
      />
      <div className="relative z-10">{children}</div>
    </Tag>
  )
}
