/**
 * @author Victor Cardoso <https://github.com/VictorCardosoOl>
 * @provenance vc_f7d89e2a_cunyha_77440146
 * @brand BRASIL █ ARTE
 */

'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, Check } from 'lucide-react'
import { toast } from 'sonner'
import { useLanguage } from '@/lib/i18n/provider'
import { localePath, type PageKind } from '@/lib/i18n/routing'
import { LangSwitcher } from './LangSwitcher'

const GITHUB_REPO = 'https://github.com/VictorCardosoOl/ScrollSuave'
const WINGET_CMD = 'winget install SmoothScroll'
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

interface FooterProps {
  pageKind?: PageKind
}

export function Footer({ pageKind = 'home' }: FooterProps) {
  const { locale } = useLanguage()
  const [copied, setCopied] = useState(false)

  const handleCopyWinget = async () => {
    try {
      await navigator.clipboard.writeText(WINGET_CMD)
      setCopied(true)
      toast.success('Comando winget copiado')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('Não foi possível copiar o comando')
    }
  }

  return (
    <footer className="relative z-20 mt-20 w-full overflow-hidden border-t border-black/10 bg-[#F4F3F0] text-[#0B0B0C] sm:mt-28 2xl:mt-36 3xl:mt-44">
      <div className="mx-auto w-full max-w-cinema px-5 pt-14 sm:px-8 lg:px-12 xl:px-14 2xl:px-20 2xl:pt-20 3xl:px-28 3xl:pt-24 4xl:px-36">
        {/* 1. Architectural Top Directory */}
        <div className="grid grid-cols-2 gap-8 border-b border-black/10 pb-12 text-xs sm:grid-cols-3 lg:grid-cols-5">
          <div className="flex min-h-[44px] items-center gap-2.5">
            <span aria-hidden="true" className="flex items-center gap-0.5 text-[#0B0B0C]">
              <span className="h-3.5 w-1.5 rounded-full bg-current" />
              <span className="h-3.5 w-3.5 rounded-full bg-current" />
            </span>
            <span className="text-sm font-semibold tracking-[-0.03em] text-[#0B0B0C]">
              SmoothScroll
            </span>
          </div>

          <div className="flex min-h-[44px] items-center text-[#0B0B0C]/65">
            Rolagem 120 Hz · Windows
          </div>

          <div className="flex min-h-[44px] items-center font-mono text-[#0B0B0C]/65">
            v1.36.0 · Código Aberto
          </div>

          <ul className="space-y-0.5 text-[#0B0B0C]/80">
            <li>
              <Link
                href={localePath(locale, 'how-it-works')}
                className="inline-flex min-h-[44px] items-center transition-colors hover:text-[#E85D43]"
              >
                Como Funciona
              </Link>
            </li>
            <li>
              <Link
                href={`${localePath(locale, 'home')}#demo`}
                className="inline-flex min-h-[44px] items-center transition-colors hover:text-[#E85D43]"
              >
                Demonstração
              </Link>
            </li>
            <li>
              <Link
                href={`${localePath(locale, 'home')}#faq`}
                className="inline-flex min-h-[44px] items-center transition-colors hover:text-[#E85D43]"
              >
                Dúvidas
              </Link>
            </li>
          </ul>

          <div className="col-span-2 sm:col-span-1 lg:text-right">
            <a
              href={`${localePath(locale, 'home')}#install`}
              className="inline-flex min-h-[44px] items-center gap-1 font-semibold text-[#0B0B0C] transition-colors hover:text-[#E85D43]"
            >
              <span>Baixar agora</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#E85D43]" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* 2. Install Command & Creator Provenance */}
        <div className="grid grid-cols-1 gap-10 py-12 md:grid-cols-12">
          <div className="space-y-5 md:col-span-5">
            <p className="text-2xl font-semibold leading-[1.15] tracking-[-0.03em] text-[#0B0B0C] sm:text-3xl">
              Instale em segundos
              <br />
              no seu Windows.
            </p>
            <button
              type="button"
              onClick={handleCopyWinget}
              aria-label="Copiar comando winget install SmoothScroll"
              className="group flex min-h-[44px] w-full max-w-xs items-center justify-between gap-2 border-b border-black/20 py-2.5 text-left transition-colors hover:border-[#E85D43]"
            >
              <code className="min-w-0 break-all font-mono text-xs text-[#0B0B0C]/80 group-hover:text-[#0B0B0C] sm:break-normal sm:text-sm">
                {WINGET_CMD}
              </code>
              {copied ? (
                <Check className="h-4 w-4 shrink-0 text-[#E85D43]" aria-hidden="true" />
              ) : (
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 text-[#0B0B0C]/55 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#E85D43]"
                  aria-hidden="true"
                />
              )}
            </button>
          </div>

          <div className="space-y-4 text-xs text-[#0B0B0C]/75 sm:text-sm md:col-span-4">
            <div className="space-y-1">
              <a
                href="mailto:victorcardcunha@gmail.com"
                className="inline-flex min-h-[44px] items-center font-mono text-xs font-medium text-[#0B0B0C] transition-colors hover:text-[#E85D43]"
              >
                victorcardcunha@gmail.com
              </a>
              <p className="text-[#0B0B0C]/60">Windows 10 &amp; 11 (64-bit) · Pix 11977440146</p>
            </div>
            <div className="space-y-0.5 text-[#0B0B0C]/65">
              <p className="font-mono text-xs tracking-wider text-[#E85D43]">BRASIL █ ARTE</p>
              <p>
                Desenvolvido por{' '}
                <a
                  href="https://github.com/VictorCardosoOl"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center font-medium text-[#0B0B0C] underline decoration-black/25 underline-offset-4 transition-colors hover:decoration-[#E85D43]"
                >
                  Victor Cardoso
                </a>
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 md:col-span-3 md:items-end">
            <ul className="space-y-0.5 text-xs text-[#0B0B0C] sm:text-sm">
              <li>
                <a
                  href={GITHUB_REPO}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex min-h-[44px] items-center gap-1.5 transition-colors hover:text-[#E85D43]"
                >
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#E85D43]" aria-hidden="true" />
                  <span>GitHub</span>
                </a>
              </li>
              <li>
                <Link
                  href={localePath(locale, 'privacy')}
                  className="group inline-flex min-h-[44px] items-center gap-1.5 transition-colors hover:text-[#E85D43]"
                >
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#E85D43]" aria-hidden="true" />
                  <span>Privacidade</span>
                </Link>
              </li>
            </ul>
            <LangSwitcher pageKind={pageKind} openUp />
          </div>
        </div>
      </div>

      {/* 3. Ironclad Labs–Inspired Full-Bleed Finely-Grained Chromatic Horizon Wave */}
      <div className="relative h-40 w-full sm:h-52 md:h-64">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`${BASE_PATH}/assets/images/editorial-horizon-wave.jpg`}
          alt=""
          aria-hidden="true"
          className="pointer-events-none h-full w-full object-cover object-bottom select-none"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-20"
          style={{
            background: 'linear-gradient(180deg, #F4F3F0 0%, rgba(244,243,240,0) 100%)',
          }}
        />
      </div>
    </footer>
  )
}
