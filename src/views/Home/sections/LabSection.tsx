import { CASES } from '@/content'
import { localePath } from '@/i18n/config'
import { Lab } from '@/modules/lab/Lab'
import type { SectionProps } from '../types'
import { SectionHead } from './SectionHead'

export function LabSection({ t: { lab: t }, locale }: SectionProps) {
  const cases = Object.fromEntries(CASES.map((c) => [c.demo, localePath(locale, `/work/${c.slug}`)]))
  return (
    <section className="section" id="lab">
      <div className="wrap">
        <SectionHead kicker={t.kicker} title={<>{t.titleA}<span className="grad">{t.titleGrad}</span>{t.titleB}</>} intro={t.intro} />
        <Lab t={t} home={localePath(locale, '/')} cases={cases} />
      </div>
    </section>
  )
}
