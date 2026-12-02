import { LocalizedHowItWorksPage } from '@/components/LocalizedHowItWorksPage'
import { getDictionarySync } from '@/lib/i18n/dict'
import { buildMetadata } from '@/lib/seo/metadata'

export const metadata = buildMetadata('pt', 'how-it-works', getDictionarySync('pt'))

export default function HowItWorksPage() {
  return <LocalizedHowItWorksPage locale="pt" dictionary={getDictionarySync('pt')} />
}
