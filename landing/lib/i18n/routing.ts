/**
 * @author Victor Cardoso <https://github.com/VictorCardosoOl>
 * @provenance vc_f7d89e2a_cunyha_77440146
 * @brand BRASIL █ ARTE
 */

import type { Locale } from './dict'

export const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://scrollsuave.vercel.app'
export const CONTENT_UPDATED = '2026-10-29'
export type PageKind = 'home' | 'how-it-works' | 'faq' | 'privacy'

const localePrefixes: Record<Locale, string> = { pt: '', en: '', vi: '/vi', zh: '/zh' }
const languageTags: Record<Locale, 'pt-BR' | 'en' | 'vi' | 'zh-Hans'> = {
  pt: 'pt-BR',
  en: 'en',
  vi: 'vi',
  zh: 'zh-Hans',
}

export function localePath(locale: Locale, page: PageKind): string {
  const suffix = page === 'home' ? '/' : page === 'faq' ? '/faq/' : page === 'privacy' ? '/privacy/' : '/how-it-works/'
  return `${localePrefixes[locale]}${suffix}`
}

export function absoluteLocaleUrl(locale: Locale, page: PageKind): string {
  return `${BASE_URL}${localePath(locale, page)}`
}

export function localeAlternates(page: PageKind): Record<string, string> {
  return {
    'pt-BR': absoluteLocaleUrl('pt', page),
    en: absoluteLocaleUrl('en', page),
    vi: absoluteLocaleUrl('vi', page),
    'zh-Hans': absoluteLocaleUrl('zh', page),
    'x-default': absoluteLocaleUrl('pt', page),
  }
}

export function htmlLang(locale: Locale): 'pt-BR' | 'en' | 'vi' | 'zh-Hans' {
  return languageTags[locale]
}
