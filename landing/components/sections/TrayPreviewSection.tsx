'use client'

import { FadeUp } from '@/components/motion/FadeUp'
import { TrayPreview } from '@/components/TrayPreview'
import { useLanguage } from '@/lib/i18n/provider'
import type { Dictionary } from '@/lib/i18n/dict'

interface TrayPreviewSectionProps {
  dict: { trayPreview?: Dictionary['trayPreview'] }
}

export function TrayPreviewSection({ dict }: TrayPreviewSectionProps) {
  const t = dict?.trayPreview ?? { title: '', subtitle: '' }
  const { locale } = useLanguage()

  return (
    <section className="bg-[#F3EFE8]/35 backdrop-blur-[2px] px-5 sm:px-8 lg:px-12 2xl:px-16 3xl:px-24 4xl:px-32 py-20 sm:py-28 2xl:py-32 3xl:py-40 4xl:py-48 w-full">
      <div className="w-full max-w-[2000px] 3xl:max-w-[2200px] 4xl:max-w-[2400px] mx-auto">
        <div className="grid items-center gap-12 2xl:gap-16 lg:grid-cols-2">
          <FadeUp className="min-w-0 max-w-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-stone-400 mb-3">
              Bandeja do Sistema
            </p>
            <h2 className="mb-4 text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-stone-900">
              {t.title}
            </h2>
            <p className="break-words text-base sm:text-lg text-stone-600 leading-relaxed">
              {t.subtitle}
            </p>
          </FadeUp>
          <FadeUp delay={0.15}>
            <div className="mx-auto max-w-sm lg:mx-0 lg:ml-auto">
              <TrayPreview locale={locale} />
            </div>
          </FadeUp>
        </div>
      </div>
    </section>
  )
}
