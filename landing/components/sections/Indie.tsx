'use client'

import { FadeUp } from '@/components/motion/FadeUp'
import { Button } from '@/components/ui/button'
import { Github, Check } from 'lucide-react'
import type { Dictionary } from '@/lib/i18n/dict'

interface IndieProps {
  dict: { indie?: Dictionary['indie'] }
}

export function Indie({ dict }: IndieProps) {
  const i = dict?.indie ?? { title: '', subtitle: '', points: [], cta: '' }

  return (
    <section className="px-5 sm:px-8 lg:px-12 2xl:px-16 3xl:px-24 4xl:px-32 py-[clamp(3.5rem,6vw,6rem)] 2xl:py-32 3xl:py-40 4xl:py-48">
      <div className="container max-w-[2000px] 3xl:max-w-[2200px] 4xl:max-w-[2400px] mx-auto">
        <div className="mx-auto max-w-3xl 2xl:max-w-4xl">
          <FadeUp>
            <div className="mb-10 2xl:mb-14 text-center">
              <h2 className="mb-3 text-3xl sm:text-4xl 2xl:text-5xl font-bold tracking-tight">{i.title}</h2>
              <p className="text-lg 2xl:text-xl text-muted-foreground">{i.subtitle}</p>
            </div>
          </FadeUp>
          <FadeUp delay={0.1}>
            <ul className="mx-auto mb-12 2xl:mb-16 grid w-full max-w-4xl gap-x-8 gap-y-4 sm:grid-cols-2">
              {(i.points ?? []).map((point, idx) => (
                <li key={idx} className="flex min-w-0 items-start gap-3 border-t py-4 first:border-t-0 sm:first:border-t">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-green-500" aria-hidden="true" />
                  <p className="text-sm 2xl:text-base font-medium leading-relaxed">{point}</p>
                </li>
              ))}
            </ul>
          </FadeUp>
          <FadeUp delay={0.2}>
            <div className="text-center">
              <Button variant="outline" size="lg" asChild className="2xl:px-8 2xl:py-6 2xl:text-lg">
                <a href="https://github.com/VictorCardosoOl/ScrollSuave" target="_blank" rel="noopener noreferrer">
                  <Github className="mr-2 h-4 w-4" />
                  {i.cta}
                </a>
              </Button>
            </div>
          </FadeUp>
        </div>
      </div>
    </section>
  )
}
