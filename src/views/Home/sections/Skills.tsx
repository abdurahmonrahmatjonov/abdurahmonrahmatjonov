import { Reveal } from '@/components/ui/Reveal'
import type { SectionProps } from '../types'
import { SectionHead } from './SectionHead'

export function Skills({ t: { skills: t }, c }: SectionProps) {
  const toolCount = c.skills.reduce((sum, g) => sum + g.items.length, 0)
  return (
    <section className="section" id="skills">
      <div className="wrap">
        <div className="col">
          <SectionHead kicker={`${t.kicker} · ${toolCount} ${t.tools}`} title={<>{t.titleA}<span className="grad">{t.titleGrad}</span>{t.titleB}</>} />
          <div className="skills">
            {c.skills.map((group, i) => (
              <Reveal key={group.title} className={`skill glass${group.note ? ' ai' : ''}`} delay={(i % 3) * 60}>
                <h3>
                  {group.title}
                  {group.note && <span className="badge">{group.note}</span>}
                </h3>
                <ul>
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
