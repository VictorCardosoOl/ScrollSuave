'use client'

import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

export function ScrollChoreographyLayer() {
  useEffect(() => {
    if (typeof window === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    gsap.registerPlugin(ScrollTrigger)

    const ctx = gsap.context(() => {
      // 1. Parallax optical speed layers synced to scroll progress
      document.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
        const offset = Number(el.dataset.parallax ?? -24)
        if (!Number.isFinite(offset) || offset === 0) return

        gsap.fromTo(
          el,
          { y: -offset * 0.5 },
          {
            y: offset,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.75,
            },
          }
        )
      })

      // 2. Velocity-reactive kinetic lift & subtle editorial skew on scroll impulse
      const velocityTargets = Array.from(
        document.querySelectorAll<HTMLElement>('[data-scroll-velocity]')
      )
      if (velocityTargets.length > 0) {
        const liftSetters = velocityTargets.map((el) =>
          gsap.quickTo(el, 'y', { duration: 0.55, ease: 'power3.out' })
        )
        const skewSetters = velocityTargets.map((el) =>
          gsap.quickTo(el, 'skewY', { duration: 0.55, ease: 'power3.out' })
        )

        ScrollTrigger.create({
          onUpdate: (self) => {
            const v = self.getVelocity()
            const lift = gsap.utils.clamp(-18, 18, -v * 0.0085)
            const skew = gsap.utils.clamp(-2.2, 2.2, v * 0.00095)
            for (let i = 0; i < velocityTargets.length; i++) {
              // If element also has data-parallax, only apply skewY so we don't override scrubbed y
              if (!velocityTargets[i].hasAttribute('data-parallax')) {
                liftSetters[i](lift)
              }
              skewSetters[i](skew)
            }
          },
        })
      }

      // 3. Scrubbed word-by-word illumination & rise
      document.querySelectorAll<HTMLElement>('[data-kinetic-words]').forEach((container) => {
        const words = container.querySelectorAll<HTMLElement>('[data-kinetic-word]')
        if (words.length === 0) return

        gsap.fromTo(
          words,
          { opacity: 0.16, y: 20 },
          {
            opacity: 1,
            y: 0,
            stagger: 0.08,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: container,
              start: 'top 82%',
              end: 'bottom 48%',
              scrub: 0.65,
            },
          }
        )
      })

      // 4. Monumental Footer wordmark baseline reveal
      document.querySelectorAll<HTMLElement>('[data-footer-wordmark]').forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: 52, opacity: 0.35 },
          {
            yPercent: 0,
            opacity: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top bottom',
              end: 'bottom 92%',
              scrub: 0.7,
            },
          }
        )
      })
    }, document.body)

    return () => ctx.revert()
  }, [])

  return null
}
