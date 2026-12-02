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
import { BrandIcon } from './BrandIcon'
import { LangSwitcher } from './LangSwitcher'

const GITHUB_REPO = 'https://github.com/VictorCardosoOl/ScrollSuave'
const WINGET_CMD = 'winget install SmoothScroll'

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
    <footer className="relative z-20 mt-20 sm:mt-28 2xl:mt-36 3xl:mt-44 w-full border-t border-stone-900/[0.06] bg-gradient-to-b from-[#FAF8F4]/55 via-[#F4EFE6]/72 to-[#EFE8DC]/82 backdrop-blur-2xl text-[#241E1A]">
      <div className="w-full max-w-[2000px] 3xl:max-w-[2200px] 4xl:max-w-[2400px] mx-auto px-5 sm:px-8 lg:px-12 2xl:px-16 3xl:px-24 4xl:px-32 pt-12 2xl:pt-20 3xl:pt-24 pb-[calc(2.5rem+env(safe-area-inset-bottom,0px))] 2xl:pb-[calc(3.5rem+env(safe-area-inset-bottom,0px))]">
        {/* 1. Barra Superior de 5 Colunas em Vidro Translúcido */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 pb-12 border-b border-stone-900/[0.07] text-xs">
          <div className="flex items-center gap-2.5 min-h-[44px]">
            <BrandIcon className="h-5 w-5 shrink-0" size={20} />
            <span className="font-semibold tracking-tight text-[#241E1A]">
              SmoothScroll<sup className="text-[9px] text-[#B89258] ml-0.5">®</sup>
            </span>
          </div>

          <div className="flex items-center text-[#6E6358] min-h-[44px]">
            Rolagem 120 Hz · Windows
          </div>

          <div className="flex items-center text-[#6E6358] min-h-[44px]">
            v1.36.0 · Código Aberto
          </div>

          <ul className="space-y-0.5 text-[#534940]">
            <li>
              <Link href={localePath(locale, 'how-it-works')} className="inline-flex min-h-[44px] items-center hover:text-[#241E1A] transition-colors">
                Como Funciona
              </Link>
            </li>
            <li>
              <Link href={`${localePath(locale, 'home')}#demo`} className="inline-flex min-h-[44px] items-center hover:text-[#241E1A] transition-colors">
                Demonstração
              </Link>
            </li>
            <li>
              <Link href={`${localePath(locale, 'home')}#laboratorio`} className="inline-flex min-h-[44px] items-center hover:text-[#241E1A] transition-colors">
                Laboratório
              </Link>
            </li>
            <li>
              <Link href={`${localePath(locale, 'home')}#faq`} className="inline-flex min-h-[44px] items-center hover:text-[#241E1A] transition-colors">
                Dúvidas
              </Link>
            </li>
          </ul>

          <div className="col-span-2 sm:col-span-1 lg:text-right">
            <a
              href={`${localePath(locale, 'home')}#install`}
              className="inline-flex min-h-[44px] items-center gap-1 font-medium text-[#241E1A] hover:text-[#B89258] transition-colors"
            >
              <span>Baixar agora</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#B89258]" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* 2. Faixa Intermediária Assimétrica */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 py-14 sm:py-16">
          {/* Esquerda: Prompt Serif + Comando minimalista com borda inferior */}
          <div className="md:col-span-5 space-y-6">
            <p className="font-serif text-2xl sm:text-[1.75rem] leading-[1.2] tracking-tight text-[#241E1A]">
              Instale em segundos
              <br />
              no seu Windows
            </p>
            <button
              type="button"
              onClick={handleCopyWinget}
              aria-label="Copiar comando winget install SmoothScroll"
              className="group flex min-h-[44px] w-full max-w-xs items-center justify-between gap-2 border-b border-[#241E1A]/20 py-2.5 text-left transition-colors hover:border-[#B89258]"
            >
              <code className="font-mono text-xs sm:text-sm text-[#493F37] group-hover:text-[#241E1A] break-all sm:break-normal min-w-0">
                {WINGET_CMD}
              </code>
              {copied ? (
                <Check className="h-4 w-4 shrink-0 text-[#B89258]" aria-hidden="true" />
              ) : (
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 text-[#6E6358] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#B89258]"
                  aria-hidden="true"
                />
              )}
            </button>
          </div>

          {/* Centro: Contato & Origem */}
          <div className="md:col-span-4 space-y-5 text-xs sm:text-sm text-[#493F37]">
            <div className="space-y-1">
              <a
                href="mailto:contato@scrollsuave.dev"
                className="inline-flex min-h-[44px] items-center font-medium text-[#241E1A] hover:text-[#B89258] transition-colors"
              >
                contato@scrollsuave.dev
              </a>
              <p className="text-[#6E6358]">Windows 10 &amp; 11 (64-bit)</p>
            </div>
            <div className="space-y-0.5 text-[#6E6358]">
              <p>Projeto Independente · Brasil</p>
              <p>
                Desenvolvido por{' '}
                <a
                  href="https://github.com/VictorCardosoOl"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center text-[#241E1A] underline decoration-[#C9A15D]/70 underline-offset-4 hover:text-[#B89258] transition-colors"
                >
                  Victor Cardoso
                </a>
              </p>
            </div>
          </div>

          {/* Direita: Links com setas */}
          <div className="md:col-span-3 md:flex md:items-end">
            <ul className="space-y-0.5 text-xs sm:text-sm text-[#241E1A]">
              <li>
                <a
                  href={GITHUB_REPO}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex min-h-[44px] items-center gap-1.5 hover:text-[#B89258] transition-colors"
                >
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#B89258] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                  <span>GitHub</span>
                </a>
              </li>
              <li>
                <a
                  href={`${GITHUB_REPO}/issues`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex min-h-[44px] items-center gap-1.5 hover:text-[#B89258] transition-colors"
                >
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#B89258] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                  <span>Feedback &amp; Issues</span>
                </a>
              </li>
              <li>
                <a
                  href={`${GITHUB_REPO}/blob/main/LICENSE`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex min-h-[44px] items-center gap-1.5 hover:text-[#B89258] transition-colors"
                >
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#B89258] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                  <span>Licença Aberta</span>
                </a>
              </li>
              <li>
                <Link
                  href={localePath(locale, 'privacy')}
                  className="group inline-flex min-h-[44px] items-center gap-1.5 hover:text-[#B89258] transition-colors"
                >
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#B89258] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                  <span>Privacidade</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* 3. Faixa Monumental Display + Selo Circular */}
        <div className="pt-4 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="overflow-hidden">
            <p
              data-footer-wordmark
              className="font-serif text-[clamp(2.5rem,10.5vw,8.75rem)] font-normal leading-[0.88] tracking-[-0.03em] text-[#241E1A] select-none will-change-transform"
            >
              Scroll Suave<span className="text-[#C9A15D]">.</span>
            </p>
          </div>

          <div className="flex items-center gap-5 self-end">
            <LangSwitcher pageKind={pageKind} openUp />
            <svg
              viewBox="0 0 100 100"
              aria-hidden="true"
              className="h-16 w-16 sm:h-20 sm:w-20 shrink-0 text-[#241E1A] opacity-80 animate-[spin_22s_linear_infinite]"
            >
              <defs>
                <path
                  id="footer-seal-circle"
                  d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
                />
              </defs>
              <circle cx="50" cy="50" r="10" fill="#241E1A" />
              <circle cx="50" cy="50" r="3.5" fill="#C9A15D" />
              <text
                fill="currentColor"
                fontSize="8.6"
                fontWeight="600"
                letterSpacing="2.3"
              >
                <textPath href="#footer-seal-circle">
                  • SMOOTHSCROLL • 120 HZ • WINDOWS
                </textPath>
              </text>
            </svg>
          </div>
        </div>
      </div>
    </footer>
  )
}
