'use client'

import { useEffect, useRef } from 'react'
import { scrollState } from '@/lib/scrollState'

const CHAPTERS = [
  { href: '#hero', label: 'Início', threshold: 0.0 },
  { href: '#demo', label: 'Demonstração', threshold: 0.18 },
  { href: '#laboratorio', label: 'Laboratório', threshold: 0.34 },
  { href: '#recursos', label: 'Recursos', threshold: 0.52 },
  { href: '#install', label: 'Instalar', threshold: 0.78 },
]

export function ScrollProgressRail() {
  const fillRef = useRef<HTMLDivElement>(null)
  const dotRefs = useRef<Array<HTMLSpanElement | null>>([])

  useEffect(() => {
    let rafId = 0

    const update = () => {
      rafId = window.requestAnimationFrame(update)
      const p = scrollState.active
        ? scrollState.progress
        : Math.max(
            0,
            Math.min(
              1,
              window.scrollY /
                Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
            )
          )

      if (fillRef.current) {
        fillRef.current.style.transform = `scaleY(${Math.max(0.06, p)})`
      }

      let activeIdx = 0
      for (let i = 0; i < CHAPTERS.length; i++) {
        if (p >= CHAPTERS[i].threshold - 0.05) activeIdx = i
      }

      dotRefs.current.forEach((dot, idx) => {
        if (!dot) return
        const isActive = idx === activeIdx
        dot.style.transform = isActive ? 'scale(1.4)' : 'scale(1)'
        dot.style.backgroundColor = isActive ? '#E85D43' : '#D4D2CC'
      })
    }

    rafId = window.requestAnimationFrame(update)
    return () => window.cancelAnimationFrame(rafId)
  }, [])

  return (
    <aside
      aria-label="Navegação rápida por seções"
      className="fixed right-5 top-1/2 -translate-y-1/2 z-40 hidden xl:flex flex-col items-center gap-4 rounded-md border border-black/10 bg-[#F4F3F0]/90 px-2.5 py-4 backdrop-blur-md shadow-[0_8px_24px_-12px_rgba(11,11,12,0.12)]"
    >
      <div className="relative w-[3px] h-20 rounded-full bg-black/15 overflow-hidden">
        <div
          ref={fillRef}
          className="absolute inset-x-0 top-0 h-full origin-top rounded-full will-change-transform"
          style={{
            transform: 'scaleY(0.06)',
            backgroundImage: 'linear-gradient(180deg, #E85D43 0%, #D96B96 52%, #8A7AE8 100%)',
          }}
        />
      </div>

      <nav className="flex flex-col items-center gap-2.5">
        {CHAPTERS.map((ch, idx) => (
          <a
            key={ch.href}
            href={ch.href}
            aria-label={ch.label}
            className="group relative flex h-4 w-4 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span
              ref={(el) => {
                dotRefs.current[idx] = el
              }}
              className="h-1.5 w-1.5 rounded-full bg-stone-300 transition-transform duration-200 group-hover:scale-150"
            />
            <span className="pointer-events-none absolute right-7 whitespace-nowrap rounded-full border border-stone-200/80 bg-white/95 px-2.5 py-1 text-[11px] font-medium text-stone-800 opacity-0 shadow-sm transition-all duration-150 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0">
              {ch.label}
            </span>
          </a>
        ))}
      </nav>
    </aside>
  )
}
