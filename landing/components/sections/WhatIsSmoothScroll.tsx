import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { localePath } from '@/lib/i18n/routing'
import type { Dictionary, Locale } from '@/lib/i18n/dict'

interface WhatIsSmoothScrollProps {
  locale: Locale
  geo?: Dictionary['geo']
}

export function WhatIsSmoothScroll({ locale, geo }: WhatIsSmoothScrollProps) {
  if (!geo?.title || !geo.answer) return null

  return (
    <section aria-labelledby="what-is-smoothscroll" className="px-5 sm:px-8 lg:px-12 2xl:px-16 3xl:px-24 4xl:px-32 py-16 sm:py-20 2xl:py-28 3xl:py-36 4xl:py-44">
      <div className="w-full max-w-[2000px] 3xl:max-w-[2200px] 4xl:max-w-[2400px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 2xl:gap-16 items-start">
        <div className="lg:col-span-8 space-y-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B89258]">
            Visão Geral
          </p>
          <h2
            id="what-is-smoothscroll"
            data-parallax="-24"
            data-scroll-velocity
            className="text-2xl sm:text-3xl lg:text-4xl 2xl:text-5xl font-bold tracking-tight text-stone-900 will-change-transform max-w-3xl"
          >
            {geo.title}
          </h2>
          <p className="text-base sm:text-lg leading-relaxed text-stone-600 max-w-3xl">
            {geo.answer}
          </p>
        </div>

        <div data-parallax="-14" className="lg:col-span-4 flex flex-col gap-3 pt-1 will-change-transform">
          <span className="text-xs text-stone-400">{geo.evidence}</span>
          <Link
            href={localePath(locale, 'how-it-works')}
            className="group flex items-center justify-between border-b border-stone-900/[0.08] pb-2.5 text-xs sm:text-sm font-medium text-stone-800 transition-colors hover:border-[#B89258] hover:text-stone-950"
          >
            <span>{geo.guideLabel}</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-stone-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#B89258]" />
          </Link>
          <a
            href="https://github.com/VictorCardosoOl/ScrollSuave"
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center justify-between border-b border-stone-900/[0.08] pb-2.5 text-xs sm:text-sm font-medium text-stone-800 transition-colors hover:border-[#B89258] hover:text-stone-950"
          >
            <span>{geo.sourceLabel}</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-stone-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#B89258]" />
          </a>
          <a
            href="https://github.com/VictorCardosoOl/ScrollSuave/releases/latest"
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center justify-between border-b border-stone-900/[0.08] pb-2.5 text-xs sm:text-sm font-medium text-stone-800 transition-colors hover:border-[#B89258] hover:text-stone-950"
          >
            <span>{geo.releaseLabel}</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-stone-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#B89258]" />
          </a>
        </div>
      </div>
    </section>
  )
}
