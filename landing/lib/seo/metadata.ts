/**
 * @author Victor Cardoso <https://github.com/VictorCardosoOl>
 * @provenance vc_f7d89e2a_cunyha_77440146
 * @brand BRASIL █ ARTE
 */

import type { Metadata } from 'next'
import type { Dictionary, Locale } from '@/lib/i18n/dict'
import { absoluteLocaleUrl, localeAlternates, BASE_URL, type PageKind } from '@/lib/i18n/routing'

const openGraphLocales: Record<Locale, 'pt_BR' | 'en_US' | 'vi_VN' | 'zh_CN'> = {
  pt: 'pt_BR',
  en: 'en_US',
  vi: 'vi_VN',
  zh: 'zh_CN',
}

export function buildMetadata(locale: Locale, page: PageKind, dictionary: Dictionary): Metadata {
  const isGuide = page === 'how-it-works'
  const isFaq = page === 'faq'
  const isPrivacy = page === 'privacy'
  const title = isGuide
    ? dictionary.howItWorks?.seo?.title ?? 'Como Funciona o SmoothScroll'
    : isFaq
      ? dictionary.faq?.seo?.title ?? dictionary.faq?.title ?? 'Perguntas Frequentes | SmoothScroll'
      : isPrivacy
        ? dictionary.privacy?.seo?.title ?? dictionary.privacy?.title ?? 'Política de Privacidade | SmoothScroll'
        : dictionary.seo?.title ?? dictionary.hero?.title ?? 'SmoothScroll'
  const description = isGuide
    ? dictionary.howItWorks?.seo?.description ?? ''
    : isFaq
      ? dictionary.faq?.seo?.description ?? ''
      : isPrivacy
        ? dictionary.privacy?.seo?.description ?? ''
        : dictionary.seo?.description ?? dictionary.hero?.subtitle ?? ''
  const url = absoluteLocaleUrl(locale, page)
  const ogImageUrl = `${BASE_URL}/assets/og-image.png`

  return {
    title: { absolute: title },
    description,
    other: {
      creator: 'Victor Cardoso',
      developer: 'Victor Cardoso (https://github.com/VictorCardosoOl)',
      'x-author-signature': 'vc_f7d89e2a_cunyha_77440146',
    },
    alternates: { canonical: url, languages: localeAlternates(page) },
    openGraph: {
      title,
      description,
      url,
      siteName: 'SmoothScroll',
      locale: openGraphLocales[locale],
      alternateLocale: Object.values(openGraphLocales).filter((value) => value !== openGraphLocales[locale]),
      type: 'website',
      images: [{ url: ogImageUrl, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [ogImageUrl] },
  }
}
