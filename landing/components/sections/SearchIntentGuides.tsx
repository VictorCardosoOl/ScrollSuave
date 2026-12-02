'use client'

import Link from 'next/link'
import { intentLinks, intentPath, type IntentSlug } from '@/lib/seo/intent-links'

export function SearchIntentGuides({ currentSlug }: { currentSlug?: IntentSlug }) {
  const guides = currentSlug ? intentLinks.filter((guide) => guide.slug !== currentSlug) : intentLinks

  return (
    <section aria-labelledby="windows-scroll-guides" className="container max-w-[2000px] mx-auto py-16 sm:py-20 2xl:py-28 3xl:py-36 px-4 sm:px-6 2xl:px-12 3xl:px-16">
      <div className="mx-auto max-w-7xl 3xl:max-w-[1920px]">
        <div className="mb-8 max-w-2xl 3xl:max-w-3xl">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-primary">Windows scrolling guides</p>
          <h2 id="windows-scroll-guides" className="text-3xl font-bold tracking-tight sm:text-4xl 2xl:text-5xl">
            Fix the scroll feel you actually notice
          </h2>
          <p className="mt-3 text-muted-foreground 2xl:text-lg">
            Choose the guide closest to your setup. Each page explains the problem, the relevant SmoothScroll controls, and a practical starting configuration.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 3xl:gap-6">
          {guides.map((guide) => (
            <Link
              key={guide.slug}
              href={intentPath(guide.slug)}
              className="rounded-xl border bg-card p-5 2xl:p-6 transition-colors hover:border-primary/50 hover:bg-accent/40"
            >
              <h3 className="font-semibold 2xl:text-lg">{guide.title}</h3>
              <p className="mt-2 text-sm 2xl:text-base leading-6 text-muted-foreground">{guide.description}</p>
              <span className="mt-4 inline-block text-sm font-medium text-primary">Read guide →</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
