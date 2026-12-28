import type { Viewport } from 'next'
import { notFound } from 'next/navigation'
import { DEFAULT_LOCALE, isLocale, OTHER_LOCALES } from '@/i18n/config'
import { Document } from '../../Document'

export { rootMetadata as metadata } from '@/i18n/seo'
export const viewport: Viewport = { themeColor: '#07080d' }
export const dynamicParams = false
export const generateStaticParams = () => OTHER_LOCALES.map((lang) => ({ lang }))

export default async function LangLayout({ children, params }: LayoutProps<'/[lang]'>) {
  const { lang } = await params
  if (!isLocale(lang) || lang === DEFAULT_LOCALE) notFound()
  return <Document lang={lang}>{children}</Document>
}
