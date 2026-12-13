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
  const h = dict?.hero ?? {
    eyebrow: '',
    title: '',
    titleAccent: '',
    subtitle: '',
    cta: 'Baixar para Windows',
    trustLine: '',
    seeHow: '',
  }

  return (
    <section
      id="hero"
      data-hero-layout="editorial-split"
      className="relative min-h-[100dvh] w-full overflow-hidden bg-[#F4F3F0] px-5 sm:px-8 lg:px-12 2xl:px-16"
    >
      {/* Bespoke Finely-Grained Chromatic Aura Backdrop */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`${BASE_PATH}/assets/images/aura-mesh-wash.jpg`}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-95 select-none"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(244,243,240,0.45) 0%, rgba(244,243,240,0.22) 48%, #F4F3F0 100%)',
        }}
      />

      <div className="relative z-10 flex min-h-[100dvh] flex-col justify-center pb-16 pt-28 sm:pb-20 sm:pt-32 2xl:pb-28 2xl:pt-40 3xl:pb-36 3xl:pt-48 4xl:pb-44 4xl:pt-56">
        <div className="mx-auto w-full max-w-cinema 2xl:px-6 3xl:px-12 4xl:px-20">
          <div
            data-hero-copy
            className="mx-auto flex w-full min-w-0 max-w-4xl flex-col items-center gap-6 text-center"
          >
            <div
              data-hero-eyebrow
              className="inline-flex items-center gap-3 border-b border-black/15 pb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0B0B0C]/75"
            >
              <span aria-hidden="true" className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#E85D43]" />
                <span className="h-2 w-2 rounded-full bg-[#D96B96]" />
                <span className="h-2 w-2 rounded-full bg-[#8A7AE8]" />
              </span>
              <span>Motor 120 Hz · Código Aberto</span>
            </div>

            <h1
              data-parallax="-42"
              data-scroll-velocity
              className="w-full max-w-4xl text-balance text-[clamp(2.5rem,6.6vw,5.4rem)] font-semibold leading-[1.04] tracking-[-0.04em] text-[#0B0B0C] will-change-transform"
            >
              {h.title}{' '}
              <span className="italic font-normal text-[#0B0B0C]">{h.titleAccent}</span>
            </h1>

            <p
              data-parallax="-20"
              className="max-w-[38rem] px-2 text-pretty text-base leading-relaxed text-[#0B0B0C]/75 sm:px-0 sm:text-lg will-change-transform"
            >
              {h.subtitle}
            </p>

            <div className="mt-2 flex w-full max-w-sm flex-col items-stretch justify-center gap-3 sm:max-w-none sm:flex-row sm:items-center">
              <div data-hero-cta className="w-full sm:w-auto">
                <DownloadCTA
                  label={h.cta ?? 'Baixar para Windows'}
                  variant="brand"
                  size="xl"
                  className="min-h-[48px] w-full text-base sm:w-auto"
                />
              </div>
              <Link
                href="#demo"
                className="inline-flex h-12 min-h-[48px] w-full items-center justify-center rounded-md border border-black/15 bg-white/85 px-7 text-sm font-medium text-[#0B0B0C] backdrop-blur-sm transition-all duration-200 hover:-translate-y-px hover:border-black/45 hover:bg-white sm:w-auto sm:text-base"
              >
                {h.seeHow}
              </Link>
            </div>

            <div className="inline-flex items-center gap-2 pt-1 text-xs text-[#0B0B0C]/65">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`${BASE_PATH}/assets/brand-icons/windows11.svg`}
                alt="Windows"
                width={14}
                height={14}
                className="h-3.5 w-3.5 object-contain opacity-85"
              />
              <span>
                Desenvolvido exclusivamente para Windows 10 e 11 (64-bit) · Gratuito e sem telemetria
              </span>
            </div>
          </div>

          <div className="mt-16 w-full sm:mt-20">
            <p className="mb-3 text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0B0B0C]/50">
              Compatível com seus aplicativos favoritos no Windows
            </p>
            <LogoWall />
          </div>
        </div>
      </div>
    </section>
  )
}
