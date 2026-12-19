'use client'

import { DownloadCTA } from '@/components/DownloadCTA'
import type { Dictionary } from '@/lib/i18n/dict'

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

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
    <section className="relative w-full overflow-hidden bg-[#F4F3F0] text-center text-[#0B0B0C]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`${BASE_PATH}/assets/images/aura-mesh-wash.jpg`}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-90 select-none"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-white/55"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-24"
        style={{
          background:
            'linear-gradient(180deg, #F4F3F0 0%, rgba(244,243,240,0) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24"
        style={{
          background:
            'linear-gradient(0deg, #F4F3F0 0%, rgba(244,243,240,0) 100%)',
        }}
      />
      <div className="relative z-10 mx-auto w-full max-w-cinema px-4 py-20 sm:px-6 sm:py-28 lg:px-8 xl:px-10 2xl:px-14 2xl:py-36 3xl:px-20 3xl:py-44 4xl:px-24">
        <div data-final-cta className="mx-auto max-w-3xl space-y-6 2xl:max-w-4xl">
          <div className="inline-flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2 w-2 rounded-full bg-[#E85D43]" />
            <span className="h-2 w-2 rounded-full bg-[#D96B96]" />
            <span className="h-2 w-2 rounded-full bg-[#8A7AE8]" />
          </div>
          <h2 className="mx-auto max-w-3xl text-3xl font-semibold tracking-[-0.04em] text-[#0B0B0C] sm:text-4xl lg:text-5xl 2xl:text-6xl">
            {f.title}
          </h2>
          <p className="mx-auto max-w-xl text-base text-[#0B0B0C]/75 sm:text-lg 2xl:text-xl">
            {f.subtitle}
          </p>
          <div className="pt-2">
            <DownloadCTA
              label={f.cta ?? 'Baixar para Windows'}
              variant="brand"
              size="xl"
              className="w-full sm:w-auto"
            />
          </div>
          <p className="text-xs text-[#0B0B0C]/60 sm:text-sm">{f.ctaSub}</p>
        </div>
      </div>
    </section>
  )
}
