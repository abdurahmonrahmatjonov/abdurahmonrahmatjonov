import type { Metadata } from 'next'
import { profile } from '@/content/portfolio'
import { SITE_URL } from '@/lib/site'
import { DEFAULT_LOCALE, LOCALES, localePath, OG_LOCALE, type Locale } from './config'

/** Shared by all root layouts; pages add their own title, description and links. */
export const rootMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: profile.name, template: `%s · ${profile.name}` },
  applicationName: profile.name,
  authors: [{ name: profile.name, url: profile.github }],
  creator: profile.name,
  icons: { icon: { url: '/icon.svg', type: 'image/svg+xml' }, apple: '/og/apple-icon.png' },
  formatDetection: { telephone: false },
}

type PageMeta = {
  locale: Locale
  /** path without the language prefix */
  path: string
  title: string
  /** home page title is used as is, others get " · name" */
  absoluteTitle?: boolean
  description: string
  /** preview image, 1200×630 */
  image: string
  type?: 'website' | 'article'
}

export function pageMetadata({ locale, path, title, absoluteTitle, description, image, type = 'website' }: PageMeta): Metadata {
  const url = localePath(locale, path)
  const languages = Object.fromEntries(LOCALES.map((l) => [l, localePath(l, path)]))
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: url, languages: { ...languages, 'x-default': localePath(DEFAULT_LOCALE, path) } },
    openGraph: {
      type,
      url,
      title,
      description,
      siteName: profile.name,
      locale: OG_LOCALE[locale],
      alternateLocale: LOCALES.filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  }
}

/** schema.org data about the person, for search engines. */
export function personJsonLd(locale: Locale, jobTitle: string, description: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.name,
    jobTitle,
    description,
    url: `${SITE_URL}${localePath(locale, '/')}`,
    image: `${SITE_URL}/photo.jpg`,
    email: `mailto:${profile.email}`,
    address: { '@type': 'PostalAddress', addressLocality: 'Tashkent', addressCountry: 'UZ' },
    sameAs: [profile.github],
    knowsLanguage: ['uz', 'en', 'ru'],
    knowsAbout: ['Next.js', 'React', 'React Native', 'TypeScript', 'SAP Business One', 'ERP', 'CRM'],
  }
}

export const jsonLdScript = (data: object) => ({ __html: JSON.stringify(data).replace(/</g, '\\u003c') })
