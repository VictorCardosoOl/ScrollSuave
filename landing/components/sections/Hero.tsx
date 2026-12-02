'use client'

import Link from 'next/link'
import { DownloadCTA } from '@/components/DownloadCTA'
import { LogoWall } from '@/components/LogoWall'
import { type Dictionary, type Locale } from '@/lib/i18n/dict'

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

interface HeroProps {
  locale: Locale
  dict: { hero?: Dictionary['hero'] }
}

export function Hero({ dict }: HeroProps) {
  const h = dict?.hero ?? { eyebrow: '', title: '', titleAccent: '', subtitle: '', cta: 'Baixar para Windows', trustLine: '', seeHow: '' }

  return (
    <section id="hero" data-hero-layout="editorial-split" className="relative min-h-[100dvh] w-full px-5 sm:px-8 lg:px-12 2xl:px-16 3xl:px-24 4xl:px-32 overflow-hidden">
      <div className="flex min-h-[100dvh] items-center overflow-hidden pt-24 sm:pt-28 pb-16 sm:pb-20 2xl:pt-36 2xl:pb-28 3xl:pt-44 3xl:pb-36 4xl:pt-52 4xl:pb-44">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(65%_50%_at_50%_20%,rgba(200,162,104,0.14)_0%,transparent_70%)]"
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 600"
          className="pointer-events-none absolute left-1/2 top-16 -translate-x-1/2 w-[1100px] max-w-none opacity-45"
        >
          <path
            d="M 80 460 C 260 120, 940 120, 1120 460"
            fill="none"
            stroke="#E5DFD3"
            strokeWidth="1.25"
          />
          <path
            d="M 180 500 C 340 200, 860 200, 1020 500"
            fill="none"
            stroke="#ECE7DC"
            strokeWidth="1"
          />
        </svg>
        {/* keeps the copy legible over the ambient glow and lands the section on the page background */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(90%_60%_at_50%_42%,hsl(var(--background)/0.72)_0%,hsl(var(--background)/0.35)_55%,hsl(var(--background)/0)_100%)]" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-background/70 via-transparent to-background" />
        <div className="relative z-10 w-full max-w-[2000px] 3xl:max-w-[2200px] 4xl:max-w-[2400px] mx-auto px-1 sm:px-2">
          <div data-hero-copy className="mx-auto flex w-full min-w-0 max-w-4xl flex-col items-center gap-5 sm:gap-6 text-center">
            <p data-hero-eyebrow className="inline-flex items-center gap-2 rounded-full bg-stone-900/[0.04] px-4 py-1.5 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.18em] text-stone-600 backdrop-blur-sm transition-colors duration-150">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#C8A268]" />
              Motor 120 Hz · Código Aberto
            </p>

            <h1
              data-parallax="-42"
              data-scroll-velocity
              className="w-full max-w-4xl text-balance text-[clamp(2.35rem,6.5vw,5.5rem)] font-bold leading-[1.03] tracking-tight text-stone-900 will-change-transform"
            >
              {h.title}{' '}
              <span className="font-serif font-normal italic text-stone-900">{h.titleAccent}</span>
            </h1>

            <p
              data-parallax="-20"
              className="max-w-[38rem] text-pretty text-base sm:text-lg leading-relaxed text-stone-600 px-2 sm:px-0 will-change-transform"
            >
              {h.subtitle}
            </p>

            <div className="mt-2 flex w-full max-w-sm sm:max-w-none flex-col items-stretch sm:items-center justify-center gap-3 sm:flex-row">
              <div data-hero-cta className="w-full sm:w-auto">
                <DownloadCTA
                  label={h.cta ?? 'Baixar para Windows'}
                  variant="brand"
                  size="xl"
                  className="w-full sm:w-auto text-base min-h-[48px]"
                />
              </div>
              <Link
                href="#demo"
                className="inline-flex h-12 min-h-[48px] items-center justify-center rounded-full bg-white/60 px-7 text-sm sm:text-base font-medium text-stone-800 ring-1 ring-stone-900/[0.08] shadow-[0_6px_20px_-10px_rgba(36,30,26,0.12)] backdrop-blur-md transition-all duration-200 hover:bg-white/85 hover:-translate-y-[1px] w-full sm:w-auto"
              >
                {h.seeHow}
              </Link>
            </div>

            <div className="inline-flex items-center gap-2 text-xs text-stone-500 pt-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`${BASE_PATH}/assets/brand-icons/windows11.svg`}
                alt="Windows"
                width={14}
                height={14}
                className="h-3.5 w-3.5 object-contain opacity-85"
              />
              <span>Desenvolvido exclusivamente para Windows 10 e 11 (64-bit) · Gratuito e sem telemetria</span>
            </div>
          </div>

          <div className="mt-16 sm:mt-20 w-full">
            <p className="mb-3 text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-stone-400">
              Compatível com seus aplicativos favoritos no Windows
            </p>
            <LogoWall />
          </div>
        </div>
      </div>
    </section>
  )
}
