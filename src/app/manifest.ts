import type { MetadataRoute } from 'next'
import { getDict } from '@/i18n'
import { DEFAULT_LOCALE } from '@/i18n/config'

export const dynamic = 'force-static'

export default function manifest(): MetadataRoute.Manifest {
  const { meta } = getDict(DEFAULT_LOCALE)
  return {
    lang: DEFAULT_LOCALE,
    name: meta.title,
    short_name: 'Abdurahmon R.',
    description: meta.description,
    start_url: '/',
    display: 'standalone',
    background_color: '#07080d',
    theme_color: '#07080d',
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }],
  }
}
