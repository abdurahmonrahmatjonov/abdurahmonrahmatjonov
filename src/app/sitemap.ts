import type { MetadataRoute } from 'next'
import { CASES } from '@/content'
import { LOCALES, localePath } from '@/i18n/config'
import { SITE_URL } from '@/lib/site'

export const dynamic = 'force-static'

const PATHS = ['/', '/work', ...CASES.map((c) => `/work/${c.slug}`)]

export default function sitemap(): MetadataRoute.Sitemap {
  const entries = PATHS.flatMap((path) =>
    LOCALES.map((locale) => ({
      url: `${SITE_URL}${localePath(locale, path)}`,
      changeFrequency: 'monthly' as const,
      priority: path === '/' ? 1 : path === '/work' ? 0.8 : 0.7,
      alternates: { languages: Object.fromEntries(LOCALES.map((l) => [l, `${SITE_URL}${localePath(l, path)}`])) },
    })),
  )
  return [...entries, { url: `${SITE_URL}/resume`, changeFrequency: 'monthly', priority: 0.6 }]
}
