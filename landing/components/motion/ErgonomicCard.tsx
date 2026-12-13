'use client'

import { type PointerEvent, type ReactNode, useRef } from 'react'
import { cn } from '@/lib/utils'

interface ErgonomicCardProps {
  children: ReactNode
  className?: string
  as?: 'div' | 'article' | 'section'
}

/**
 * Architectural pure-white sheet with zero-re-render cursor-tracking
 * coral-rose-violet chromatic aura sheen.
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
        'group/ergo relative overflow-hidden rounded-lg border border-black/10 bg-white/95 shadow-[0_1px_0_rgba(11,11,12,0.04)] transition-all duration-300 hover:border-black/20 hover:bg-white',
        className
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/ergo:opacity-100"
        style={{
          background:
            'radial-gradient(340px circle at var(--mx, 50%) var(--my, 50%), rgba(232,93,67,0.09), rgba(217,107,150,0.05) 42%, transparent 72%)',
        }}
      />
      <div className="relative z-10">{children}</div>
    </Tag>
  )
}
