import { getContent } from '@/content'
import { getDict } from '@/i18n'
import type { Locale } from '@/i18n/config'
import { jsonLdScript, personJsonLd } from '@/i18n/seo'
import { Home } from '@/views/Home/Home'
import { homeMeta } from '@/views/pageMeta'

type Props = { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Props) {
  const { lang } = await params
  return homeMeta(lang as Locale)
}

export default async function Page({ params }: Props) {
  const locale = (await params).lang as Locale
  const c = getContent(locale)
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(personJsonLd(locale, c.profile.role, getDict(locale).meta.description))} />
      <Home locale={locale} />
    </>
  )
}
