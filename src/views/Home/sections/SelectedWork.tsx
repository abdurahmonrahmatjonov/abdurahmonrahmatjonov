import Link from 'next/link'
import { Reveal } from '@/components/ui/Reveal'
import { CASES, getCase } from '@/content'
import { localePath } from '@/i18n/config'
import { RingDragSurface } from '@/modules/work/RingDragSurface'
import { WorkPanel } from '@/modules/work/WorkPanel'
import type { SectionProps } from '../types'
import { SectionHead } from './SectionHead'

export function SelectedWork({ t, c, locale }: SectionProps) {
  const w = t.work
  const caseLinks = Object.fromEntries(CASES.map((cs) => [cs.project, localePath(locale, `/work/${cs.slug}`)]))
  const cases = CASES.map((cs) => getCase(locale, cs.slug)).filter((cs) => cs !== null)

  return (
    <section className="section" id="work">
      <RingDragSurface />
      <div className="wrap">
        <div className="col">
          <SectionHead
            kicker={w.kicker}
            title={<>{w.titleA}<span className="grad">{w.titleGrad}</span>{w.titleB}</>}
            intro={w.intro}
          />
          <Reveal>
            <WorkPanel projects={c.projects} companies={c.companies} t={w} caseLinks={caseLinks} />
          </Reveal>

          <Reveal className="cases-strip">
            <div className="cases-head">
              <p className="label">{t.case.kicker} · {cases.length}</p>
              <Link href={localePath(locale, '/work')} className="case-link">
                {t.meta.workTitle} <span aria-hidden>→</span>
              </Link>
            </div>
            <ul>
              {cases.map((cs) => (
                <li key={cs.slug}>
                  <Link href={localePath(locale, `/work/${cs.slug}`)} className="case-card glass">
                    <span className="label">{cs.text.client}</span>
                    <b>{cs.project.name}</b>
                    <span className="case-card-lede">{cs.text.lede}</span>
                    <i aria-hidden>↗</i>
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal className="more">
            <p className="label">{w.more}</p>
            <ul>
              {c.moreProjects.map((p) => (
                <li key={p.name}>
                  {p.name}
                  <span>{p.tag}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
