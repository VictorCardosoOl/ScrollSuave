'use client'

import { BrandIcon } from '@/components/BrandIcon'

interface SolutionBridgeProps {
  dict: { solutionBridge?: { line?: string } }
}

export function SolutionBridge({ dict }: SolutionBridgeProps) {
  const line = dict?.solutionBridge?.line ?? ''
  const words = line.trim().split(/\s+/).filter(Boolean)

  return (
    <section className="py-24 sm:py-32 2xl:py-40 3xl:py-48 4xl:py-56 px-5 sm:px-8 lg:px-12 2xl:px-16 3xl:px-24 4xl:px-32" data-solution-bridge>
      <div className="w-full max-w-[2000px] 3xl:max-w-[2200px] 4xl:max-w-[2400px] mx-auto">
        <p
          data-kinetic-words
          className="max-w-4xl mx-auto text-3xl sm:text-4xl lg:text-[2.75rem] 2xl:text-5xl font-semibold tracking-tight text-center leading-[1.22] text-stone-900"
        >
          <span
            aria-hidden="true"
            data-kinetic-word
            className="mr-3 inline-flex align-middle will-change-transform"
          >
            <BrandIcon className="h-9 w-9 shrink-0" size={36} />
          </span>
          {words.map((word, idx) => (
            <span
              key={`${word}-${idx}`}
              data-kinetic-word
              className="inline-block mr-[0.26em] will-change-transform"
            >
              {word}
            </span>
          ))}
        </p>
      </div>
    </section>
  )
}
