'use client'

import { DownloadCTA } from '@/components/DownloadCTA'
import { ErgonomicCard } from '@/components/motion/ErgonomicCard'
import type { Dictionary } from '@/lib/i18n/dict'

interface FinalCTAProps {
  dict: { finalCta?: Dictionary['finalCta'] }
}

export function FinalCTA({ dict }: FinalCTAProps) {
  const f = dict?.finalCta ?? {
    title: '',
    subtitle: '',
    cta: 'Baixar para Windows',
    ctaSub: '',
  }

  return (
    <section className="px-5 sm:px-8 lg:px-12 2xl:px-16 3xl:px-24 4xl:px-32 py-[clamp(4rem,7vw,6.5rem)] 2xl:py-32 3xl:py-40 4xl:py-48">
      <div className="w-full max-w-[2000px] 3xl:max-w-[2200px] 4xl:max-w-[2400px] mx-auto">
        <ErgonomicCard className="rounded-[36px] p-10 text-center text-stone-900 sm:px-14 sm:py-16 2xl:px-20 2xl:py-24 3xl:py-28">
          <div data-final-cta className="space-y-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 -top-10 h-40 bg-[radial-gradient(60%_100%_at_50%_0%,rgba(200,162,104,0.14)_0%,transparent_100%)]"
            />
            <h2 className="relative max-w-3xl mx-auto text-3xl sm:text-4xl lg:text-5xl 2xl:text-6xl font-bold tracking-tight text-stone-900">
              {f.title}
            </h2>
            <p className="relative text-base sm:text-lg text-stone-600 max-w-xl mx-auto">{f.subtitle}</p>
            <div className="relative pt-2">
              <DownloadCTA
                label={f.cta ?? 'Baixar para Windows'}
                variant="brand"
                size="xl"
                className="w-full sm:w-auto"
              />
            </div>
            <p className="relative text-xs sm:text-sm text-stone-500">{f.ctaSub}</p>
          </div>
        </ErgonomicCard>
      </div>
    </section>
  )
}
