import type { Metadata } from 'next'
import { CASES, getCase, getContent } from '@/content'
import type { Locale } from '@/i18n/config'
import { getDict } from '@/i18n'
import { pageMetadata } from '@/i18n/seo'

export const homeMeta = (locale: Locale): Metadata => {
  const t = getDict(locale)
  return pageMetadata({ locale, path: '/', title: t.meta.title, absoluteTitle: true, description: t.meta.description, image: '/og/home.png' })
}

export const workMeta = (locale: Locale): Metadata => {
  const t = getDict(locale)
  return pageMetadata({ locale, path: '/work', title: t.meta.workTitle, description: t.case.indexIntro, image: '/og/home.png' })
}

export const caseMeta = (locale: Locale, slug: string): Metadata => {
  const cs = getCase(locale, slug)
  if (!cs) return {}
  const t = getDict(locale)
  return pageMetadata({
    locale,
    path: `/work/${slug}`,
    title: `${cs.project.name} · ${t.case.kicker}`,
    description: cs.text.lede,
    image: `/og/${slug}.png`,
    type: 'article',
  })
}

export const caseParams = () => CASES.map((c) => ({ slug: c.slug }))
export { getContent }
