import Image from 'next/image'
import { Reveal } from '@/components/ui/Reveal'
import type { SectionProps } from '../types'
import { SectionHead } from './SectionHead'

export function About({ t: { about: t } }: SectionProps) {
  return (
    <section className="section" id="about">
      <div className="wrap">
        <div className="col">
          <SectionHead kicker={t.kicker} title={<>{t.titleA}<span className="grad">{t.titleGrad}</span>{t.titleB}</>} />
          <Reveal className="about-card glass">
            <div className="about-who">
              <Image className="avatar" src="/photo.jpg" alt={t.photoAlt} width={120} height={120} />
              <p className="lede">{t.lede}</p>
            </div>
            <p>{t.p1}</p>
            <p>{t.p2}</p>
            <dl className="facts">
              {t.facts.map(([k, v]) => (
                <div key={k}>
                  <dt className="label">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
          <Reveal className="ai-card glass" delay={80}>
            <span className="label">{t.aiLabel}</span>
            <h3>{t.aiTitle}</h3>
            <p>{t.aiText}</p>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
