import { getContent } from '@/content'
import { getDict } from '@/i18n'
import { DEFAULT_LOCALE } from '@/i18n/config'
import { jsonLdScript, personJsonLd } from '@/i18n/seo'
import { Home } from '@/views/Home/Home'
import { homeMeta } from '@/views/pageMeta'

export const metadata = homeMeta(DEFAULT_LOCALE)

export default function Page() {
  const c = getContent(DEFAULT_LOCALE)
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(personJsonLd(DEFAULT_LOCALE, c.profile.role, getDict(DEFAULT_LOCALE).meta.description))} />
      <Home locale={DEFAULT_LOCALE} />
    </>
  )
}
