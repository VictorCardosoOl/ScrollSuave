import { LocalizedFaqPage } from '@/components/LocalizedFaqPage'
import { getDictionarySync } from '@/lib/i18n/dict'
import { buildMetadata } from '@/lib/seo/metadata'

export const metadata = buildMetadata('pt', 'faq', getDictionarySync('pt'))

export default function FaqPage() {
  return <LocalizedFaqPage locale="pt" dictionary={getDictionarySync('pt')} />
}
