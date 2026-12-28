import Link from 'next/link'
import { Footer } from '@/components/layout/Footer'
import { Nav } from '@/components/layout/Nav'
import { CASES, getCase } from '@/content'
import { localePath, type Locale } from '@/i18n/config'
import { getDict } from '@/i18n'
import './case.css'

export function WorkIndex({ locale }: { locale: Locale }) {
  const t = getDict(locale)
  const ct = t.case
  const cases = CASES.map((c) => getCase(locale, c.slug)).filter((c) => c !== null)

  return (
    <>
      <Nav t={t.nav} locale={locale} path="/work" />
      <main id="top" className="cs">
        <header className="wrap cs-hero">
          <p className="cs-kicker label">
            {ct.kicker} · {cases.length}
          </p>
          <h1>
            {ct.indexTitleA}
            <span className="grad">{ct.indexTitleGrad}</span>
            {ct.indexTitleB}
          </h1>
          <p className="cs-lede">{ct.indexIntro}</p>
        </header>
        <ul className="wrap cs-index">
          {cases.map((c) => (
            <li key={c.slug}>
              <Link href={localePath(locale, `/work/${c.slug}`)} className="cs-card glass">
                <span className="label">{c.text.client}</span>
                <b>{c.project.name}</b>
                <span className="cs-card-lede">{c.text.lede}</span>
                <span className="cs-card-foot mono">
                  {c.project.year}
                </span>
                <i aria-hidden>↗</i>
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <Footer t={t} home={localePath(locale, '/')} />
    </>
  )
}
