'use client'

import Link from 'next/link'
import { useEffect, useState, type MouseEvent } from 'react'
import { LOCALES, LOCALE_NAMES, LOCALE_SHORT, localePath, type Locale } from '@/i18n/config'
import type { Dict } from '@/i18n/dict/en'

const SECTIONS = ['about', 'experience', 'work', 'lab', 'skills', 'contact'] as const

type Props = {
  t: Dict['nav']
  locale: Locale
  /** this page without the language prefix, e.g. '/' or '/work/kometa' */
  path: string
}

export function Nav({ t, locale, path }: Props) {
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const onHome = path === '/'
  const home = localePath(locale, '/')
  // section links jump in place on the home page and go home first elsewhere
  const sectionHref = (id: string) => (onHome ? `#${id}` : `${home}#${id}`)

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24)
      if (!onHome) return
      const y = window.scrollY + window.innerHeight * 0.35
      let current: string | null = null
      for (const id of SECTIONS) {
        const el = document.getElementById(id)
        if (el && el.offsetTop <= y) current = id
      }
      setActive(current)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [onHome])

  // switching language keeps the place on the page (#lab/kometa stays open)
  const switchTo = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    window.location.assign(href + window.location.hash)
  }

  return (
    <header className={`nav${scrolled || open ? ' scrolled' : ''}`}>
      <a className="skip" href="#top">
        {t.skip}
      </a>
      <div className="wrap nav-in">
        <Link href={onHome ? '#top' : home} className="brand" aria-label={t.home}>
          <span className="brand-mark">AR</span>
          Abdurahmon R.
        </Link>
        <nav className={`nav-links${open ? ' open' : ''}`} aria-label={t.sections}>
          {SECTIONS.map((id) => (
            <a key={id} href={sectionHref(id)} className={active === id ? 'active' : undefined} onClick={() => setOpen(false)}>
              {t[id]}
            </a>
          ))}
          <span className="lang lang-menu" role="group" aria-label={t.language}>
            {LOCALES.map((l) => (
              <a key={l} href={localePath(l, path)} hrefLang={l} lang={l} className={l === locale ? 'on' : undefined} onClick={(e) => switchTo(e, localePath(l, path))}>
                {LOCALE_NAMES[l]}
              </a>
            ))}
          </span>
        </nav>
        <div className="nav-cta">
          <div className="lang" role="group" aria-label={t.language}>
            {LOCALES.map((l) => (
              <a
                key={l}
                href={localePath(l, path)}
                hrefLang={l}
                lang={l}
                title={LOCALE_NAMES[l]}
                aria-current={l === locale ? 'true' : undefined}
                className={l === locale ? 'on' : undefined}
                onClick={(e) => switchTo(e, localePath(l, path))}
              >
                {LOCALE_SHORT[l]}
              </a>
            ))}
          </div>
          <Link className="btn btn-line btn-sm nav-resume" href="/resume">
            {t.resume}
          </Link>
          <a className="btn btn-ink btn-sm" href={sectionHref('contact')}>
            {t.talk}
          </a>
        </div>
        <button
          type="button"
          className="burger"
          aria-label={open ? t.closeMenu : t.openMenu}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span />
          <span />
        </button>
      </div>
    </header>
  )
}
