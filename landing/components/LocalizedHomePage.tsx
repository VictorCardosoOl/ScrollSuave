'use client'

import dynamic from 'next/dynamic'
import { JsonLd } from '@/app/JsonLd'
import { BackgroundDotGrid } from '@/components/BackgroundDotGrid'
import { Navigation } from '@/components/Navigation'
import { Footer } from '@/components/Footer'
import { SmoothScrollProvider } from '@/components/motion/SmoothScrollProvider'
import { ScrollChoreographyLayer } from '@/components/motion/ScrollChoreographyLayer'
import { KineticTickerBand } from '@/components/motion/KineticTickerBand'
import { ScrollPhysicsLab } from '@/components/motion/ScrollPhysicsLab'
import { ScrollProgressRail } from '@/components/motion/ScrollProgressRail'

const Mouse3DStage = dynamic(
  () => import('@/components/motion/Mouse3DStage').then((m) => m.Mouse3DStage),
  { ssr: false }
)
import { Hero } from '@/components/sections/Hero'
import { WhatIsSmoothScroll } from '@/components/sections/WhatIsSmoothScroll'
import { PainPoints } from '@/components/sections/PainPoints'
import { ScrollDemo } from '@/components/sections/ScrollDemo'
import { AppShowcase } from '@/components/sections/AppShowcase'
import { SolutionBridge } from '@/components/sections/SolutionBridge'
import { Features } from '@/components/sections/Features'
import { TrayPreviewSection } from '@/components/sections/TrayPreviewSection'
import { Indie } from '@/components/sections/Indie'
import { Install } from '@/components/sections/Install'
import { FAQ } from '@/components/sections/FAQ'
import { FinalCTA } from '@/components/sections/FinalCTA'
import { SearchIntentGuides } from '@/components/sections/SearchIntentGuides'
import { HOME_FAQ_LIMIT } from '@/lib/seo/faq'
import { localePath } from '@/lib/i18n/routing'
import type { Dictionary, Locale } from '@/lib/i18n/dict'

interface LocalizedHomePageProps {
  locale: Locale
  dictionary: Dictionary
}

export function LocalizedHomePage({ locale, dictionary: d }: LocalizedHomePageProps) {
  return (
    <SmoothScrollProvider>
      <JsonLd locale={locale} page="home" dictionary={d} />
      <BackgroundDotGrid />
      <Mouse3DStage />
      <ScrollChoreographyLayer />
      <ScrollProgressRail />
      <Navigation locale={locale} />
      <main id="main-content" className="relative z-20 flex-1">
        <Hero locale={locale} dict={{ hero: d.hero }} />
        <WhatIsSmoothScroll locale={locale} geo={d.geo} />
        <PainPoints dict={{ painPoints: d.painPoints }} />
        <KineticTickerBand />
        <ScrollDemo />
        <ScrollPhysicsLab />
        <AppShowcase />
        <SolutionBridge dict={{ solutionBridge: d.solutionBridge }} />
        <Features dict={{ features: d.features }} />
        <TrayPreviewSection dict={{ trayPreview: d.trayPreview }} />
        <Indie dict={{ indie: d.indie }} />
        <Install dict={{ install: d.install }} />
        {locale === 'en' && <SearchIntentGuides />}
        <FAQ dict={{ faq: d.faq }} limit={HOME_FAQ_LIMIT} viewAllHref={localePath(locale, 'faq')} />
        <FinalCTA dict={{ finalCta: d.finalCta }} />
      </main>
      <Footer />
    </SmoothScrollProvider>
  )
}
