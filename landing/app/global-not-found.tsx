/**
 * @author Victor Cardoso <https://github.com/VictorCardosoOl>
 * @provenance vc_f7d89e2a_cunyha_77440146
 * @brand BRASIL █ ARTE
 */

import './globals.css'
import type { Metadata } from 'next'
import Link from 'next/link'
import { LanguageProvider } from '@/lib/i18n/provider'
import { getDictionarySync } from '@/lib/i18n/dict'
import { BackgroundDotGrid } from '@/components/BackgroundDotGrid'
import { DevConsoleSignature } from '@/components/DevConsoleSignature'
import { Navigation } from '@/components/Navigation'
import { Footer } from '@/components/Footer'
import { Button } from '@/components/ui/button'
import FuzzyText from '@/components/FuzzyText'
import { Home } from 'lucide-react'

export const metadata: Metadata = {
  title: '404 — Página não encontrada | SmoothScroll',
  description: 'A página solicitada não foi encontrada.',
  other: {
    creator: 'Victor Cardoso',
    developer: 'Victor Cardoso (https://github.com/VictorCardosoOl)',
    'x-author-signature': 'vc_f7d89e2a_cunyha_77440146',
  },
}

export default function GlobalNotFound() {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-background font-sans antialiased">
        <DevConsoleSignature />
        <LanguageProvider initialLocale="pt" initialDictionary={getDictionarySync('pt')}>
          <div className="relative flex min-h-[100dvh] flex-col bg-background text-foreground font-sans antialiased overflow-x-clip">
            <BackgroundDotGrid />
            <Navigation locale="pt" />
            <main
              id="main-content"
              className="relative z-10 flex flex-1 flex-col items-center justify-center px-5 sm:px-8 lg:px-12 pt-28 pb-16 sm:pt-32 sm:pb-24 overflow-hidden"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_30%,rgba(200,162,104,0.16)_0%,transparent_72%)]"
              />
              <div className="relative z-10 w-full max-w-3xl mx-auto flex flex-col items-center text-center">
                <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-stone-900/[0.04] px-4 py-1.5 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.18em] text-stone-600 backdrop-blur-sm">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#C8A268]" />
                  Erro 404 · Rota não encontrada
                </p>

                {/* Componente FuzzyText com efeito glitch, clique e hover */}
                <div className="my-2 flex w-full max-w-full items-center justify-center overflow-hidden">
                  <FuzzyText
                    baseIntensity={0.2}
                    hoverIntensity={0.6}
                    enableHover={true}
                    glitchMode={true}
                    clickEffect={true}
                    fuzzRange={20}
                    color="#241E1A"
                    gradient={['#241E1A', '#594738', '#C9A15D']}
                    fontSize={148}
                    fontWeight={900}
                    className="block h-auto max-w-[85vw] cursor-pointer"
                  >
                    404
                  </FuzzyText>
                </div>

                <div className="max-w-lg mx-auto space-y-3 mt-2">
                  <h1 className="text-[clamp(1.65rem,4vw,2.75rem)] font-bold tracking-tight text-stone-900">
                    Ops! Página não encontrada
                  </h1>
                  <p className="text-base sm:text-lg text-stone-600 leading-relaxed">
                    O endereço digitado ou o botão clicado não leva a lugar nenhum — o link pode estar quebrado ou a página foi movida.
                  </p>
                </div>

                <div className="mt-8 flex w-full max-w-sm sm:max-w-none flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
                  <Button
                    variant="brand"
                    size="xl"
                    asChild
                    className="gap-2.5 min-h-[48px] w-full sm:w-auto"
                  >
                    <Link href="/">
                      <Home className="h-4 w-4" aria-hidden="true" />
                      Voltar para a Página Inicial
                    </Link>
                  </Button>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-2 sm:gap-4 text-sm text-stone-500">
                  <Link
                    href="/how-it-works/"
                    className="inline-flex min-h-[44px] items-center rounded-full px-4 py-2 transition-colors hover:bg-stone-900/[0.04] hover:text-stone-900"
                  >
                    Como Funciona
                  </Link>
                  <span aria-hidden="true" className="text-stone-300">·</span>
                  <Link
                    href="/faq/"
                    className="inline-flex min-h-[44px] items-center rounded-full px-4 py-2 transition-colors hover:bg-stone-900/[0.04] hover:text-stone-900"
                  >
                    Perguntas Frequentes
                  </Link>
                </div>
              </div>
            </main>
            <Footer />
          </div>
        </LanguageProvider>
      </body>
    </html>
  )
}
