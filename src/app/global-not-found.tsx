import type { Metadata } from 'next'
import Link from 'next/link'
import { getDict } from '@/i18n'
import { DEFAULT_LOCALE, LOCALES, localePath } from '@/i18n/config'
import { fontClasses } from './fonts'
import './globals.css'

export const metadata: Metadata = { title: '404 · Abdurahmon Rahmatjonov', robots: { index: false } }

// A static host serves this for every unknown URL, so it cannot know the language: it speaks all three.
export default function GlobalNotFound() {
  const [main, ...others] = LOCALES.map((l) => ({ l, t: getDict(l).notFound }))
  return (
    <html lang={DEFAULT_LOCALE} className={fontClasses}>
      <body>
        <main className="nf">
          <p className="nf-code mono">404</p>
          <h1>{main.t.title}</h1>
          <p className="nf-text">{main.t.text}</p>
          <div className="hero-cta">
            <Link className="btn btn-primary" href="/">
              {main.t.home} <span className="arrow">→</span>
            </Link>
            <Link className="btn" href="/work">
              {main.t.work}
            </Link>
          </div>
          <ul className="nf-other">
            {others.map(({ l, t }) => (
              <li key={l} lang={l}>
                <b>{t.title}.</b> <Link href={localePath(l, '/')}>{t.home} →</Link>
              </li>
            ))}
          </ul>
        </main>
      </body>
    </html>
  )
}
