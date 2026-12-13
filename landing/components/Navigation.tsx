'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { Star, Github, Menu, X, Download, HelpCircle, FileText, ExternalLink } from 'lucide-react'
import { BrandIcon } from './BrandIcon'
import { ScrollToTop } from './ScrollToTop'
import { Button } from '@/components/ui/button'
import { LangSwitcher } from './LangSwitcher'
import { useGitHubStars } from '@/lib/useGitHubStars'
import type { Locale } from '@/lib/i18n/dict'
import { localePath, type PageKind } from '@/lib/i18n/routing'

interface NavigationProps {
  locale: Locale
  pageKind?: PageKind
}

export function Navigation({ locale, pageKind = 'home' }: NavigationProps) {
  const [isVisible, setIsVisible] = useState(true)
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  
  const lastScrollY = useRef(0)
  const ticking = useRef(false)
  const stars = useGitHubStars()

  useEffect(() => {
    const SCROLL_THRESHOLD = 8

    const updateScroll = () => {
      const currentScrollY = Math.max(0, window.scrollY)
      const diff = currentScrollY - lastScrollY.current

      if (currentScrollY <= 16) {
        setIsVisible(true)
        setIsScrolled(false)
        lastScrollY.current = currentScrollY
      } else if (isMobileMenuOpen) {
        setIsVisible(true)
        setIsScrolled(true)
        lastScrollY.current = currentScrollY
      } else if (Math.abs(diff) >= SCROLL_THRESHOLD) {
        if (diff > 0 && currentScrollY > 72) {
          setIsVisible(false)
        } else if (diff < 0) {
          setIsVisible(true)
        }
        setIsScrolled(true)
        lastScrollY.current = currentScrollY
      }

      ticking.current = false
    }

    const onScroll = () => {
      if (!ticking.current) {
        window.requestAnimationFrame(updateScroll)
        ticking.current = true
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [isMobileMenuOpen])

  useEffect(() => {
    if (!isMobileMenuOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMobileMenuOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isMobileMenuOpen])

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isMobileMenuOpen])

  return (
    <>
      <header
        role="banner"
        className={`fixed top-0 inset-x-0 z-50 pt-[env(safe-area-inset-top,0px)] transition-[transform,opacity,background-color,box-shadow,border-color] duration-300 ease-out will-change-transform ${
          isVisible ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none'
        } ${
          isMobileMenuOpen
            ? 'bg-[#F4F3F0] border-b border-black/10 py-2.5 shadow-[0_8px_24px_-12px_rgba(11,11,12,0.14)]'
            : isScrolled
            ? 'bg-[#F4F3F0]/95 backdrop-blur-md border-b border-black/10 py-2.5 shadow-[0_8px_24px_-12px_rgba(11,11,12,0.14)]'
            : 'bg-transparent border-b border-transparent py-3.5 sm:py-4 shadow-none'
        }`}
      >
        <nav
          role="navigation"
          aria-label="Navegação principal"
          className="w-full max-w-[2000px] 3xl:max-w-[2200px] 4xl:max-w-[2400px] mx-auto flex items-center justify-between gap-2 sm:gap-4 px-5 sm:px-8 lg:px-12 2xl:px-16 3xl:px-24 4xl:px-32"
        >
          {/* Logo e Nome da Aplicação */}
          <Link
            href={localePath(locale, 'home')}
            onClick={() => setIsMobileMenuOpen(false)}
            className="flex items-center gap-2 sm:gap-2.5 font-bold text-base sm:text-lg 2xl:text-xl shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg px-1 py-1 min-h-[44px]"
          >
            <BrandIcon className="h-7 w-7 sm:h-8 sm:w-8 shrink-0" />
            <span className="tracking-tight text-foreground">SmoothScroll</span>
          </Link>

          {/* Links Desktop */}
          <div className="hidden md:flex items-center gap-1.5 text-sm font-medium text-stone-600">
            <Link
              href={localePath(locale, 'how-it-works')}
              className="transition-colors hover:bg-stone-200/50 hover:text-stone-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-full py-2 px-3.5 min-h-[44px] inline-flex items-center"
            >
              Como Funciona
            </Link>
            <Link
              href={`${localePath(locale, 'home')}#install`}
              className="transition-colors hover:bg-stone-200/50 hover:text-stone-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-full py-2 px-3.5 min-h-[44px] inline-flex items-center"
            >
              Download
            </Link>
            <Link
              href={localePath(locale, 'faq')}
              className="transition-colors hover:bg-stone-200/50 hover:text-stone-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-full py-2 px-3.5 min-h-[44px] inline-flex items-center"
            >
              FAQ
            </Link>
          </div>

          {/* Ações Desktop */}
          <div className="hidden md:flex items-center gap-2 md:gap-3">
            <a
              href="https://github.com/VictorCardosoOl/ScrollSuave"
              target="_blank"
              rel="noopener noreferrer"
              className="flex"
              aria-label={`SmoothScroll no GitHub${stars !== null ? ` (${stars.toLocaleString()} estrelas)` : ''} (abre em nova guia)`}
            >
              <Button variant="ghost" size="sm" className="min-h-[44px] 2xl:text-base">
                <Github className="h-4 w-4 mr-1.5" />
                <span>GitHub</span>
                {stars !== null && (
                  <span className="ml-1.5 inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground">
                    <Star className="h-3 w-3 fill-current text-yellow-500" aria-hidden="true" />
                    {stars.toLocaleString()}
                  </span>
                )}
              </Button>
            </a>
            <LangSwitcher pageKind={pageKind} />
          </div>

          {/* Botão Menu Hambúrguer (Mobile & Tablet Pequeno) com área de toque 44x44px garantida */}
          <div className="flex md:hidden items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-nav-menu"
              aria-label={isMobileMenuOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'}
              className="h-11 w-11 text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </nav>

        {/* Menu Suspenso Mobile com Safe Area Padding */}
        <div
          id="mobile-nav-menu"
          hidden={!isMobileMenuOpen}
          className={`md:hidden fixed inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-black/10 bg-[#F4F3F0] px-5 py-6 transition-all duration-300 ease-in-out shadow-2xl pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] ${
            isMobileMenuOpen ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4 pointer-events-none'
          }`}
        >
          <div className="flex flex-col gap-2 text-base font-medium">
            <Link
              href={localePath(locale, 'how-it-works')}
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-3 px-3 py-3 rounded-lg text-foreground hover:bg-muted/50 transition-colors min-h-[44px]"
            >
              <FileText className="h-5 w-5 text-muted-foreground shrink-0" />
              <span>Como Funciona</span>
            </Link>
            <Link
              href={`${localePath(locale, 'home')}#install`}
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-3 px-3 py-3 rounded-lg text-foreground hover:bg-muted/50 transition-colors min-h-[44px]"
            >
              <Download className="h-5 w-5 text-muted-foreground shrink-0" />
              <span>Baixar Instalador</span>
            </Link>
            <Link
              href={localePath(locale, 'faq')}
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-3 px-3 py-3 rounded-lg text-foreground hover:bg-muted/50 transition-colors min-h-[44px]"
            >
              <HelpCircle className="h-5 w-5 text-muted-foreground shrink-0" />
              <span>Perguntas Frequentes</span>
            </Link>

            <div className="pt-4 border-t border-border flex items-center justify-between px-3 py-2 min-h-[44px]">
              <span className="text-sm text-muted-foreground">Idioma</span>
              <LangSwitcher pageKind={pageKind} />
            </div>

            <div className="pt-2">
              <a
                href="https://github.com/VictorCardosoOl/ScrollSuave"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full py-3 rounded-lg border border-border bg-muted/60 text-sm font-semibold text-foreground hover:bg-muted transition-colors min-h-[44px]"
              >
                <Github className="h-4 w-4" />
                <span>Ver no GitHub</span>
                <ExternalLink className="h-3.5 w-3.5 text-muted-foreground ml-1" />
              </a>
            </div>
          </div>
        </div>
      </header>
      <ScrollToTop />
    </>
  )
}
