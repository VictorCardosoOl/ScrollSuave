'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { AppWindow, Gamepad2, Sliders } from 'lucide-react'

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

interface ScreenTab {
  id: string
  label: string
  caption: string
  src: string
  alt: string
  icon: typeof Sliders
}

const SCREENS: ScreenTab[] = [
  {
    id: 'scroll',
    label: 'Rolagem & Curvas',
    caption: 'Controle direto de passo, tempo de animação, direção natural e predefinições instantâneas.',
    src: `${BASE_PATH}/assets/app-preview-scroll.png`,
    alt: 'Tela de configurações de rolagem do aplicativo SmoothScroll no novo tema claro quente',
    icon: Sliders,
  },
  {
    id: 'apps',
    label: 'Perfis por App',
    caption: 'Atribua sensibilidades diferentes para Chrome, VS Code ou leitores de PDF sem afetar o resto do sistema.',
    src: `${BASE_PATH}/assets/app-preview-apps.png`,
    alt: 'Tela de perfis por aplicativo do SmoothScroll',
    icon: AppWindow,
  },
  {
    id: 'gamemode',
    label: 'Modo Jogo',
    caption: 'Pausa automática quando jogos em tela cheia entram em foco para latência zero e segurança total.',
    src: `${BASE_PATH}/assets/app-preview-gamemode.png`,
    alt: 'Tela do Modo Jogo automático no aplicativo SmoothScroll',
    icon: Gamepad2,
  },
]

export function AppShowcase() {
  const [activeId, setActiveId] = useState<string>('scroll')
  const activeScreen = SCREENS.find((s) => s.id === activeId) ?? SCREENS[0]

  return (
    <section className="px-5 sm:px-8 lg:px-12 2xl:px-16 3xl:px-24 4xl:px-32 py-20 sm:py-28 2xl:py-32 3xl:py-40 4xl:py-48 w-full">
      <div className="w-full max-w-[2000px] 3xl:max-w-[2200px] 4xl:max-w-[2400px] mx-auto">
        <div className="text-center mb-10 sm:mb-12 2xl:mb-16">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B89258] mb-3">
            Interface Nativa
          </p>
          <h2
            data-parallax="-26"
            data-scroll-velocity
            className="text-[clamp(1.85rem,4.5vw,3rem)] font-bold tracking-tight text-stone-900 will-change-transform max-w-4xl mx-auto"
          >
            Projetado com a mesma precisão por dentro
          </h2>
          <p className="mt-4 text-base sm:text-lg text-stone-600 max-w-2xl mx-auto">
            Conheça a nova interface do aplicativo desktop em tons alabastro, café e dourado — leve, direta e feita para Windows.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5 mb-8">
          {SCREENS.map((tab) => {
            const Icon = tab.icon
            const isActive = tab.id === activeId
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveId(tab.id)}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-[#26201C] text-[#FAF8F4] shadow-[0_6px_18px_-6px_rgba(38,32,28,0.35)]'
                    : 'bg-white/60 text-stone-700 backdrop-blur-md ring-1 ring-stone-900/[0.06] hover:bg-white/90'
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? 'text-[#C9A15D]' : 'text-stone-500'}`} aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>

        <div data-parallax="-16" className="mx-auto w-full max-w-screen-2xl 3xl:max-w-screen-3xl overflow-hidden rounded-[28px] bg-white/85 backdrop-blur-xl shadow-[0_28px_80px_-32px_rgba(36,30,26,0.18)] ring-1 ring-stone-900/[0.05] will-change-transform">
          <div className="flex items-center justify-between bg-[#F3EFE8]/70 px-4 py-2.5">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-stone-300" />
              <span className="h-2.5 w-2.5 rounded-full bg-stone-300" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#C9A15D]/70" />
            </div>
            <span className="text-[11px] font-medium text-stone-500">
              SmoothScroll para Windows · {activeScreen.label}
            </span>
            <span className="w-10" aria-hidden="true" />
          </div>

          <div className="relative aspect-[1020/680] w-full bg-[#FAF8F4]">
            <AnimatePresence mode="wait">
              <motion.img
                key={activeScreen.id}
                src={activeScreen.src}
                alt={activeScreen.alt}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="h-full w-full object-cover object-top"
              />
            </AnimatePresence>
          </div>
        </div>

        <p className="mt-5 text-center text-xs sm:text-sm text-stone-500 px-4">
          {activeScreen.caption}
        </p>
      </div>
    </section>
  )
}
