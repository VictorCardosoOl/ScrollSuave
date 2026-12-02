'use client'

import { useEffect } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { resetScrollState, updateScrollState } from '@/lib/scrollState'

interface SmoothScrollProviderProps {
  children: React.ReactNode
}

export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
  useEffect(() => {
    if (typeof window === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    gsap.registerPlugin(ScrollTrigger)

    const lenis = new Lenis({
      lerp: 0.075,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.4,
      overscroll: true,
    })

    const onLenisScroll = ({
      scroll,
      limit,
      velocity,
    }: {
      scroll: number
      limit: number
      velocity: number
    }) => {
      const progress = limit > 0 ? Math.max(0, Math.min(1, scroll / limit)) : 0
      updateScrollState(progress, velocity, scroll)
      ScrollTrigger.update()
    }

    lenis.on('scroll', onLenisScroll)
    updateScrollState(0, 0, window.scrollY)

    const onAnchorClick = (event: MouseEvent) => {
      const target = event.target
      if (!(target instanceof Element)) return
      const anchor = target.closest<HTMLAnchorElement>('a[href^="#"]')
      if (!anchor) return

      const hash = anchor.getAttribute('href')
      if (!hash || hash === '#') return

      const el = document.querySelector(hash)
      if (!el) return

      event.preventDefault()
      lenis.scrollTo(el as HTMLElement, { offset: -80 })
    }

    document.addEventListener('click', onAnchorClick)

    let rafId = 0
    const raf = (time: number) => {
      lenis.raf(time)
      rafId = window.requestAnimationFrame(raf)
    }
    rafId = window.requestAnimationFrame(raf)

    // Ensure ScrollTrigger measures final page bounds after initial layout
    const refreshId = window.requestAnimationFrame(() => ScrollTrigger.refresh())

    return () => {
      window.cancelAnimationFrame(rafId)
      window.cancelAnimationFrame(refreshId)
      document.removeEventListener('click', onAnchorClick)
      lenis.off('scroll', onLenisScroll)
      lenis.destroy()
      resetScrollState()
    }
  }, [])

  return <>{children}</>
}
