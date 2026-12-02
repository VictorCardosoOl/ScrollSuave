'use client'

import { useState } from 'react'
import { FadeUp } from '@/components/motion/FadeUp'
import { StaggerContainer, staggerItem } from '@/components/motion/StaggerContainer'
import { motion } from 'motion/react'
import { Mouse, Gamepad2, ShieldCheck } from 'lucide-react'
import type { Dictionary } from '@/lib/i18n/dict'

const ICONS = [Mouse, Gamepad2, ShieldCheck]

interface PainPointsProps {
  dict: { painPoints?: Dictionary['painPoints'] }
}

export function PainPoints({ dict }: PainPointsProps) {
  const p = dict?.painPoints ?? { title: '', points: [] }
  const [activeIndex, setActiveIndex] = useState(0)

  return (
    <section className="py-20 sm:py-28 2xl:py-32 3xl:py-40 4xl:py-48 px-5 sm:px-8 lg:px-12 2xl:px-16 3xl:px-24 4xl:px-32 w-full" data-pain-points>
      <div className="w-full max-w-[2000px] 3xl:max-w-[2200px] 4xl:max-w-[2400px] mx-auto">
        <FadeUp>
          <div className="text-center mb-14 sm:mb-16">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-stone-400 mb-3">
              O Problema
            </p>
            <h2
              data-parallax="-28"
              data-scroll-velocity
              className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-stone-900 will-change-transform"
            >
              {p.title}
            </h2>
          </div>
        </FadeUp>
        <div data-pain-points-accordion>
          <StaggerContainer className="flex flex-col md:flex-row gap-4 w-full">
            {(p.points ?? []).map((point, idx) => {
              const Icon = ICONS[idx % ICONS.length]
              const isActive = activeIndex === idx
              const panelId = `pain-point-panel-${idx}`
              const buttonId = `pain-point-button-${idx}`
              return (
                <motion.div
                  key={idx}
                  variants={staggerItem}
                  className={`min-w-0 flex flex-col rounded-[28px] backdrop-blur-md text-left transition-all duration-300 md:min-h-72 ${
                    isActive
                      ? 'md:flex-[3] bg-white/80 shadow-[0_24px_60px_-28px_rgba(36,30,26,0.12)]'
                      : 'md:flex-1 bg-white/45 hover:bg-white/65'
                  }`}
                  data-pain-point={idx}
                >
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isActive}
                    aria-controls={panelId}
                    onClick={() => setActiveIndex(idx)}
                    className="flex w-full items-center gap-4 p-6 sm:p-7 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset md:h-full md:flex-col md:items-start"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F3EFE8]/80">
                      <Icon className={`h-5 w-5 transition-colors ${isActive ? 'text-[#B89258]' : 'text-stone-700'}`} aria-hidden="true" />
                    </span>
                    <span className="font-semibold text-stone-900 text-base sm:text-lg">{point.title}</span>
                  </button>
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    hidden={!isActive}
                    className="px-6 pb-6 pt-0"
                  >
                    <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
                      {point.description}
                    </p>
                  </div>
                </motion.div>
              )
            })}
          </StaggerContainer>
        </div>
      </div>
    </section>
  )
}
