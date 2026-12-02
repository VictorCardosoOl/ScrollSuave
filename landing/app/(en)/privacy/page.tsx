import { LocalizedPrivacyPage } from '@/components/LocalizedPrivacyPage'
import { getDictionarySync } from '@/lib/i18n/dict'
import { buildMetadata } from '@/lib/seo/metadata'

export const metadata = buildMetadata('pt', 'privacy', getDictionarySync('pt'))

export default function PrivacyPage() {
  return <LocalizedPrivacyPage locale="pt" dictionary={getDictionarySync('pt')} />
}
