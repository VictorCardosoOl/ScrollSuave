import type { MetadataRoute } from 'next'
import { BASE_URL } from '@/lib/i18n/routing'

export const dynamic = 'force-static'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: `${BASE_URL}/sitemap.xml`,
  }
}
