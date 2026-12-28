import type { Viewport } from 'next'
import { Document } from '../Document'

export { rootMetadata as metadata } from '@/i18n/seo'
// Only the resume lives here: it is written in English.
export const viewport: Viewport = { themeColor: '#07080d' }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <Document lang="en">{children}</Document>
}
