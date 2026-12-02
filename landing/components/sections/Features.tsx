'use client'

import { FadeUp } from '@/components/motion/FadeUp'
import { StaggerContainer, staggerItem } from '@/components/motion/StaggerContainer'
import { ErgonomicCard } from '@/components/motion/ErgonomicCard'
import { motion } from 'motion/react'
import { Zap, Monitor, AppWindow, Layers, Gamepad2, ShieldCheck, LucideIcon } from 'lucide-react'
import type { Dictionary } from '@/lib/i18n/dict'

const ICONS = [Zap, Monitor, AppWindow, Layers, Gamepad2, ShieldCheck]

interface FeaturesProps {
  dict: { features?: Dictionary['features'] }
}

function FeatureCard({
  item,
  index,
  Icon,
}: {
  item: { title?: string; description?: string }
  index: number
  Icon: LucideIcon
}) {
  return (
    <motion.div
      variants={staggerItem}
      data-feature-card={index}
      className={index === 0 ? 'md:col-span-7 md:row-span-2' : 'md:col-span-5'}
    >
      <ErgonomicCard className="feature-card h-full p-6 sm:p-7 hover:-translate-y-0.5">
        <div className="flex items-center gap-4 mb-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F3EFE8]/80 text-stone-800">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <h3 className="font-semibold text-lg text-stone-900">{item.title}</h3>
        </div>
        <p className="text-sm sm:text-base text-stone-600 leading-relaxed">{item.description}</p>
      </ErgonomicCard>
    </motion.div>
  )
}

export function Features({ dict }: FeaturesProps) {
  const f: { title?: string; items?: { title?: string; description?: string }[] } = dict?.features ?? { title: '', items: [] }
  const items = f.items ?? []

  return (
    <section id="recursos" className="scroll-mt-24 py-20 sm:py-28 2xl:py-32 3xl:py-40 4xl:py-48 px-5 sm:px-8 lg:px-12 2xl:px-16 3xl:px-24 4xl:px-32 w-full">
      <div className="w-full max-w-[2000px] 3xl:max-w-[2200px] 4xl:max-w-[2400px] mx-auto">
        <FadeUp>
          <div className="text-center mb-12 sm:mb-16">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-stone-400 mb-3">
              Recursos
            </p>
            <h2
              data-parallax="-28"
              data-scroll-velocity
              className="text-[clamp(1.85rem,4.5vw,3rem)] font-bold tracking-tight text-stone-900 will-change-transform"
            >
              {f.title}
            </h2>
          </div>
        </FadeUp>
        <StaggerContainer className="features-bento grid grid-cols-1 md:grid-cols-12 gap-5 lg:gap-6 w-full" data-features-bento>
          {items.slice(0, 3).map((item, index) => {
            const Icon = ICONS[index % ICONS.length]
            return <FeatureCard key={index} item={item} index={index} Icon={Icon} />
          })}
          <ul className="features-continuation md:col-span-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-2 pt-6 border-t border-stone-900/[0.08]" data-feature-continuation>
            {items.slice(3).map((item, offset) => {
              const index = offset + 3
              const Icon = ICONS[index % ICONS.length]
              return (
                <motion.li key={index} variants={staggerItem} data-feature-continuation-item className="feature-continuation-item py-4 px-2">
                  <Icon className="h-5 w-5 shrink-0 text-stone-700" aria-hidden="true" />
                  <div className="min-w-0">
                    <h3 className="font-semibold text-base text-stone-900">{item.title}</h3>
                    <p className="text-sm text-stone-600 leading-relaxed break-words">{item.description}</p>
                  </div>
                </motion.li>
              )
            })}
          </ul>
        </StaggerContainer>
      </div>
    </section>
  )
}
