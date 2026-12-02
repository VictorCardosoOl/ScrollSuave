/**
 * @author Victor Cardoso <https://github.com/VictorCardosoOl>
 * @provenance vc_f7d89e2a_cunyha_77440146
 * @brand BRASIL █ ARTE
 */

import type { Metadata } from 'next'
import { LocalizedRootLayout } from '@/components/LocalizedRootLayout'
import { getDictionarySync } from '@/lib/i18n/dict'
import { BASE_URL } from '@/lib/i18n/routing'
import '../globals.css'
import '@/styles/tray.css'
import '@/styles/marquee.css'

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  applicationName: 'SmoothScroll',
  robots: { index: true, follow: true },
  icons: {
    icon: [
      { url: '/assets/icon.svg?v=2', type: 'image/svg+xml' },
      { url: '/assets/icon-128.png?v=2', type: 'image/png', sizes: '128x128' },
      { url: '/favicon.ico?v=2', sizes: 'any' },
    ],
    apple: '/assets/icon-128.png?v=2',
  },
  other: {
    creator: 'Victor Cardoso',
    developer: 'Victor Cardoso (https://github.com/VictorCardosoOl)',
    'x-author-signature': 'vc_f7d89e2a_cunyha_77440146',
  },
}

export default function VietnameseRootLayout({ children }: { children: React.ReactNode }) {
  return <LocalizedRootLayout locale="vi" dictionary={getDictionarySync('vi')}>{children}</LocalizedRootLayout>
}
