'use client'

import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

const ITEMS_ROW_1 = [
  '120 Hz Interpolação',
  'Zero Telemetria',
  'Perfis por Aplicativo',
  'Modo Jogo Automático',
  'Motor Nativo em Rust',
]

const ITEMS_ROW_2 = [
  'Curvas Quintic & Cubic',
  'Windows 10 & 11',
  'Código Aberto',
  'Inércia Calibrada',
  'Precisão de Estúdio',
]

function TickerRow({ items, italic }: { items: string[]; italic?: boolean }) {
  const repeated = [...items, ...items]
  return (
    <div className="flex w-max items-center gap-6 whitespace-nowrap">
      {repeated.map((label, idx) => (
        <span key={`${label}-${idx}`} className="inline-flex items-center gap-6">
          <span
            className={
              italic
                ? 'font-serif italic text-[clamp(1.65rem,3.4vw,3rem)] tracking-tight text-stone-900/[0.15]'
                : 'font-sans text-xs sm:text-sm font-semibold uppercase tracking-[0.22em] text-stone-900/[0.22]'
            }
          >
            {label}
          </span>
          <span className="text-[#C9A15D]/60 text-lg" aria-hidden="true">
            ·
          </span>
        </span>
      ))}
    </div>
  )
}

export function KineticTickerBand() {
  const sectionRef = useRef<HTMLDivElement>(null)
  const row1Ref = useRef<HTMLDivElement>(null)
  const row2Ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    gsap.registerPlugin(ScrollTrigger)

    const ctx = gsap.context(() => {
      if (row1Ref.current) {
        gsap.fromTo(
          row1Ref.current,
          { xPercent: 0 },
          {
            xPercent: -18,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.6,
            },
          }
        )
      }
      if (row2Ref.current) {
        gsap.fromTo(
          row2Ref.current,
          { xPercent: -14 },
          {
            xPercent: 4,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.6,
            },
          }
        )
      }
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <div
      ref={sectionRef}
      aria-hidden="true"
      className="pointer-events-none select-none overflow-hidden py-8 sm:py-12 space-y-2"
    >
      <div ref={row1Ref} className="will-change-transform">
        <TickerRow items={ITEMS_ROW_1} italic />
      </div>
      <div ref={row2Ref} className="will-change-transform">
        <TickerRow items={ITEMS_ROW_2} />
      </div>
    </div>
  )
}
