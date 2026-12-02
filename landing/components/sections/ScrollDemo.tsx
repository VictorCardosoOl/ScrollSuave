'use client'

import { FadeUp } from '@/components/motion/FadeUp'
import { useState } from 'react'

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

export function ScrollDemo() {
  const [imgError, setImgError] = useState({ before: false, after: false })

  return (
    <section id="demo" className="scroll-mt-24 py-20 sm:py-28 2xl:py-32 3xl:py-40 4xl:py-48 px-5 sm:px-8 lg:px-12 2xl:px-16 3xl:px-24 4xl:px-32 w-full">
      <div className="w-full max-w-[2000px] 3xl:max-w-[2200px] 4xl:max-w-[2400px] mx-auto">
        <FadeUp>
          <div data-scroll-demo className="grid gap-8 lg:gap-12 2xl:gap-16 lg:grid-cols-2 lg:items-start">
            <div data-scroll-before data-parallax="-18" className="text-center will-change-transform">
              {imgError.before ? (
                <div data-scroll-demo-fallback className="rounded-[24px] w-full aspect-[650/366] bg-[#F3EFE8]/70 backdrop-blur-md flex items-center justify-center text-sm text-stone-500 shadow-[0_24px_64px_-24px_rgba(36,30,26,0.14)]">
                  Antes (demonstração indisponível)
                </div>
              ) : (
                <video
                  aria-label="Rolagem travada e imprecisa no Windows sem o SmoothScroll"
                  poster={`${BASE_PATH}/assets/before-poster.webp`}
                  className="rounded-[24px] w-full shadow-[0_24px_64px_-24px_rgba(36,30,26,0.18)]"
                  width={946}
                  height={482}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="none"
                  onError={() => setImgError((current) => ({ ...current, before: true }))}
                >
                  <source src={`${BASE_PATH}/assets/before.webm`} type="video/webm" />
                </video>
              )}
              <p className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-stone-400 mt-4">
                <span className="h-1.5 w-1.5 rounded-full bg-stone-300" aria-hidden="true" />
                Antes · Windows padrão
              </p>
            </div>
            <div data-scroll-after data-parallax="-34" className="text-center will-change-transform">
              {imgError.after ? (
                <div data-scroll-demo-fallback className="rounded-[24px] w-full aspect-[650/366] bg-[#F3EFE8]/70 backdrop-blur-md flex items-center justify-center text-sm text-stone-500 shadow-[0_24px_64px_-24px_rgba(36,30,26,0.14)]">
                  Depois (demonstração indisponível)
                </div>
              ) : (
                <video
                  aria-label="Rolagem suave e fluida no Windows com o SmoothScroll instalado"
                  poster={`${BASE_PATH}/assets/after-poster.webp`}
                  className="rounded-[24px] w-full shadow-[0_24px_64px_-24px_rgba(36,30,26,0.18)]"
                  width={943}
                  height={482}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="none"
                  onError={() => setImgError((current) => ({ ...current, after: true }))}
                >
                  <source src={`${BASE_PATH}/assets/after.webm`} type="video/webm" />
                </video>
              )}
              <p className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-stone-700 mt-4">
                <span className="h-1.5 w-1.5 rounded-full bg-[#C8A268]" aria-hidden="true" />
                Depois · SmoothScroll
              </p>
            </div>
          </div>
        </FadeUp>
      </div>
    </section>
  )
}
