/**
 * @author Victor Cardoso <https://github.com/VictorCardosoOl>
 * @provenance vc_f7d89e2a_cunyha_77440146
 * @brand BRASIL █ ARTE
 */

import type { ReactNode } from 'react'
import { LanguageProvider } from '@/lib/i18n/provider'
import { DevConsoleSignature } from '@/components/DevConsoleSignature'
import type { Dictionary, Locale } from '@/lib/i18n/dict'
import { htmlLang } from '@/lib/i18n/routing'

interface LocalizedRootLayoutProps {
  children: ReactNode
  locale: Locale
  dictionary: Dictionary
}

export function LocalizedRootLayout({ children, locale, dictionary }: LocalizedRootLayoutProps) {
  return (
    <html lang={htmlLang(locale)} suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans antialiased">
        <DevConsoleSignature />
        <LanguageProvider initialLocale={locale} initialDictionary={dictionary}>{children}</LanguageProvider>
      </body>
    </html>
  )
}
