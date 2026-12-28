import type { Viewport } from 'next'
import { DEFAULT_LOCALE } from '@/i18n/config'
import { Document } from '../Document'

export { rootMetadata as metadata } from '@/i18n/seo'
export const viewport: Viewport = { themeColor: '#07080d' }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <Document lang={DEFAULT_LOCALE}>{children}</Document>
}
