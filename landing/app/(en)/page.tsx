/**
 * @author Victor Cardoso <https://github.com/VictorCardosoOl>
 * @provenance vc_f7d89e2a_cunyha_77440146
 * @brand BRASIL █ ARTE
 */

import { LocalizedHomePage } from '@/components/LocalizedHomePage'
import { getDictionarySync } from '@/lib/i18n/dict'
import { buildMetadata } from '@/lib/seo/metadata'

export const metadata = buildMetadata('pt', 'home', getDictionarySync('pt'))

export default function HomePage() {
  return <LocalizedHomePage locale="pt" dictionary={getDictionarySync('pt')} />
}
