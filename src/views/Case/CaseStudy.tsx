import Link from 'next/link'
import { Footer } from '@/components/layout/Footer'
import { Nav } from '@/components/layout/Nav'
import { getCase } from '@/content'
import { localePath, type Locale } from '@/i18n/config'
import { getDict } from '@/i18n'
import { jsonLdScript } from '@/i18n/seo'
import { SITE_URL } from '@/lib/site'
import { DemoFrame } from '@/modules/lab/DemoFrame'
import { DemoTour } from '@/modules/lab/DemoTour'
import './case.css'

type Props = { locale: Locale; slug: string }

export function CaseStudy({ locale, slug }: Props) {
  const t = getDict(locale)
  const cs = getCase(locale, slug)
  if (!cs) return null
  const { project: p, text, next } = cs
  const ct = t.case
  const home = localePath(locale, '/')
  const homeBase = home === '/' ? '' : home
  const sections = [
    { id: 'problem', label: ct.sections.problem },
    { id: 'built', label: ct.sections.built },
    { id: 'sap', label: ct.sections.sap },
    { id: 'hard', label: ct.sections.hard },
    { id: 'result', label: ct.sections.result },
  ]
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: `${p.name}: ${text.lede}`,
    description: text.lede,
    inLanguage: locale,
    url: `${SITE_URL}${localePath(locale, `/work/${slug}`)}`,
    image: `${SITE_URL}/og/${slug}.png`,
    author: { '@type': 'Person', name: 'Abdurahmon Rahmatjonov', url: `${SITE_URL}${home}` },
    about: p.stack,
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(ld)} />
      <Nav t={t.nav} locale={locale} path={`/work/${slug}`} />
      <main id="top" className="cs">
        <header className="wrap cs-hero">
          <Link className="cs-back" href={localePath(locale, '/work')}>
            <span aria-hidden>←</span> {ct.allWork}
          </Link>
          <p className="cs-kicker label">
            {ct.kicker} · {t.work.roles[p.role]} · {p.year}
          </p>
          <h1>{p.name}</h1>
          <p className="cs-lede">{text.lede}</p>
          <dl className="cs-meta glass">
            <div>
              <dt className="label">{ct.client}</dt>
              <dd>{text.client}</dd>
            </div>
            <div>
              <dt className="label">{ct.role}</dt>
              <dd>{t.work.roles[p.role]}</dd>
            </div>
            <div>
              <dt className="label">{ct.period}</dt>
              <dd>{p.year}</dd>
            </div>
            <div className="cs-meta-stack">
              <dt className="label">{ct.stack}</dt>
              <dd className="chips">
                {p.stack.map((s) => (
                  <span key={s} className="chip">
                    {s}
                  </span>
                ))}
              </dd>
            </div>
          </dl>
        </header>

        <section className="cs-demo wrap" aria-labelledby="try">
          <div className="cs-demo-head">
            <div>
              <h2 id="try">{ct.tryTitle}</h2>
              <p>{ct.tryNote}</p>
            </div>
            <Link className="btn btn-sm" href={`${homeBase}/#lab/${cs.demo}`}>
              {ct.openInLab} <span className="arrow">→</span>
            </Link>
          </div>
          <DemoTour title={t.lab.tryThis} steps={t.lab.steps[cs.demo]} />
          <DemoFrame id={cs.demo} demoData={t.lab.demoData} />
        </section>

        <div className="wrap cs-body">
          <aside className="cs-toc" aria-label={ct.onThisPage}>
            <p className="label">{ct.onThisPage}</p>
            <ol>
              {sections.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`}>{s.label}</a>
                </li>
              ))}
            </ol>
          </aside>

          <article className="cs-article">
            <section id="problem">
              <h2>{ct.sections.problem}</h2>
              {text.problem.map((x) => (
                <p key={x}>{x}</p>
              ))}
            </section>
            <section id="built">
              <h2>{ct.sections.built}</h2>
              <div className="cs-blocks">
                {text.built.map((b) => (
                  <div key={b.title} className="cs-block glass">
                    <h3>{b.title}</h3>
                    <p>{b.text}</p>
                  </div>
                ))}
              </div>
            </section>
            <section id="sap">
              <h2>{ct.sections.sap}</h2>
              {text.sap.map((x) => (
                <p key={x}>{x}</p>
              ))}
            </section>
            <section id="hard">
              <h2>{ct.sections.hard}</h2>
              {text.hard.map((b) => (
                <div key={b.title} className="cs-hard">
                  <h3>{b.title}</h3>
                  <p>{b.text}</p>
                </div>
              ))}
            </section>
            <section id="result">
              <h2>{ct.sections.result}</h2>
              {text.result.map((x) => (
                <p key={x}>{x}</p>
              ))}
            </section>
          </article>
        </div>

        <div className="wrap cs-end">
          <Link className="cs-next glass" href={localePath(locale, `/work/${next.slug}`)}>
            <span className="label">{ct.next}</span>
            <b>{next.name}</b>
            <span>{next.lede}</span>
            <i aria-hidden>→</i>
          </Link>
          <div className="cs-cta glass">
            <h2>{ct.ctaTitle}</h2>
            <p>{ct.ctaText}</p>
            <a className="btn btn-primary btn-sm" href={`${homeBase}/#contact`}>
              {ct.ctaButton} <span className="arrow">→</span>
            </a>
          </div>
        </div>
      </main>
      <Footer t={t} home={home} />
    </>
  )
}
