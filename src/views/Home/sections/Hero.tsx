import { Reveal } from '@/components/ui/Reveal'
import { fmt } from '@/i18n/config'
import type { SectionProps } from '../types'

const BRANDS = ['Novza', '7Tech', 'Karatash', 'C4LED', 'Moonx', 'D POS', 'Silver Glass', 'Credo', 'Munis', 'iComfort', 'Megaton', 'Grey Mix']

export function Hero({ t: { hero: t }, c, locale }: SectionProps) {
  return (
    <>
      <section className="hero" id="hero">
        <div className="wrap">
          <div className="hero-copy">
            <Reveal>
              <span className="avail glass">
                <i className="avail-dot" aria-hidden /> {t.available}
              </span>
            </Reveal>
            <Reveal as="h1" delay={80}>
              {t.titleA}
              <span className="grad">{t.titleGrad}</span>
              {t.titleB}
            </Reveal>
            <Reveal as="p" className="hero-lead" delay={160}>
              {t.leadA}
              <b>Next.js</b>
              {t.leadB}
              <b>React Native</b>
              {t.leadC}
              <b>SAP Business One</b>
              {t.leadD}
            </Reveal>
            <Reveal className="hero-cta" delay={240}>
              <a className="btn btn-primary" href="#work">
                {t.viewWork} <span className="arrow">→</span>
              </a>
              <a className="btn" href="#lab">
                {t.tryDemos}
              </a>
            </Reveal>
          </div>
          <Reveal className="hero-stats" delay={320}>
            {c.stats.map((s) => (
              <div key={s.label} className="glass">
                <b>
                  {fmt(locale, s.value)}
                  {s.suffix}
                </b>
                <span>{s.label}</span>
              </div>
            ))}
          </Reveal>
        </div>
        <span className="scroll-hint" aria-hidden />
      </section>

      <div className="ticker" aria-label={t.brandsLabel}>
        <div className="ticker-track" aria-hidden>
          {[...BRANDS, ...BRANDS].map((b, i) => (
            <span key={`${b}-${i}`}>{b}</span>
          ))}
        </div>
        <p className="sr-only">{BRANDS.join(', ')}</p>
      </div>
    </>
  )
}
