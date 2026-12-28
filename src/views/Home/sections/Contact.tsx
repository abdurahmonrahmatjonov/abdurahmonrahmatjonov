import Link from 'next/link'
import { Reveal } from '@/components/ui/Reveal'
import type { SectionProps } from '../types'

export function Contact({ t: { contact: t }, c: { profile } }: SectionProps) {
  const links = [
    { label: t.labels.email, value: profile.email, href: `mailto:${profile.email}`, external: false },
    { label: t.labels.phone, value: profile.phone, href: profile.phoneHref, external: false },
    { label: t.labels.github, value: profile.githubLabel, href: profile.github, external: true },
  ]
  return (
    <section className="contact" id="contact">
      <div className="wrap">
        <Reveal className="sec-head" style={{ margin: 0, maxWidth: 'none', justifyItems: 'center' }}>
          <p className="label">{t.kicker}</p>
        </Reveal>
        <Reveal as="h2" delay={60}>
          {t.titleA}
          <span className="grad">{t.titleGrad}</span>
          {t.titleB}
        </Reveal>
        <Reveal as="p" className="contact-lead" delay={120}>
          {t.lead}
        </Reveal>
        <Reveal className="hero-cta" delay={180}>
          <a className="btn btn-primary" href={`mailto:${profile.email}`}>
            {t.email} <span className="arrow">→</span>
          </a>
          <Link className="btn" href="/resume">
            {t.resume}
          </Link>
        </Reveal>
        <div className="c-links">
          {links.map((l, i) => (
            <Reveal key={l.label} delay={i * 60}>
              <a className="c-link glass" href={l.href} {...(l.external ? { target: '_blank', rel: 'noopener' } : {})}>
                <span className="label">{l.label}</span>
                <b>{l.value}</b>
                <i>↗</i>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
