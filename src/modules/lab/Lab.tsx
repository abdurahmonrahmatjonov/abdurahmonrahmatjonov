'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import type { Dict } from '@/i18n/dict/en'
import { DemoFrame } from './DemoFrame'
import { DemoTour } from './DemoTour'
import { DEMO_IDS, isDemoId, type DemoId } from './ids'

// Tech stack per demo, shown under it. Names of real libraries, so not translated.
const STACK: Record<DemoId, string[]> = {
  baraka: ['React', 'TypeScript', 'Ant Design', 'Scale integration', 'SAP B1'],
  glass: ['React', 'Redux Toolkit', 'Ant Design', 'Pricing engine', 'SAP B1'],
  kometa: ['React', 'TypeScript', 'Ant Design', 'Barcode labels', 'SAP B1'],
  mac: ['React', 'Redux Toolkit', 'Payment schedules', 'Multi-currency', 'SAP B1'],
  grey: ['React', 'TypeScript', 'Tailwind', 'Scale proxy', 'SAP B1'],
  munis: ['React', 'TypeScript', 'TanStack Query', 'Ant Design', 'Recharts'],
  elmas: ['React 19', 'TypeScript', 'Ant Design', 'TanStack Query', 'react-barcode'],
  ventum: ['React Native', 'TypeScript', 'React Navigation', 'Zustand', 'Camera scanning'],
}

const NAMES: Record<DemoId, string> = {
  baraka: 'Asl Baraka',
  glass: 'Silver Glass ERP',
  kometa: 'Kometa',
  mac: 'Macintosh',
  grey: 'Grey Mix',
  munis: 'Munis',
  elmas: 'Elmas',
  ventum: 'Ventum',
}

const HASH = /^#lab\/([a-z]+)$/

/** id from a link like /#lab/kometa */
const demoFromHash = () => {
  const m = window.location.hash.match(HASH)
  return m && isDemoId(m[1]) ? m[1] : null
}

type Props = {
  t: Dict['lab']
  /** home page path in this language, e.g. '/' or '/ru' */
  home: string
  /** case study path per demo */
  cases: Partial<Record<DemoId, string>>
}

export function Lab({ t, home, cases }: Props) {
  const [active, setActive] = useState<DemoId>(DEMO_IDS[0])

  // Open the demo named in the address (/#lab/kometa) and follow later hash changes.
  useEffect(() => {
    const open = (scroll: boolean) => {
      const id = demoFromHash()
      if (!id) return
      setActive(id)
      if (scroll) requestAnimationFrame(() => document.getElementById('lab')?.scrollIntoView({ block: 'start' }))
    }
    open(true)
    const onHash = () => open(true)
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const choose = (id: DemoId) => {
    setActive(id)
    // keep the address shareable without jumping the page
    window.history.replaceState(null, '', `#lab/${id}`)
  }

  const caseHref = cases[active]

  return (
    <>
      <div className="lab-tabs" role="tablist" aria-label={t.tabs}>
        {DEMO_IDS.map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`tab-${id}`}
            aria-selected={id === active}
            aria-controls={`panel-${id}`}
            className={`lab-tab${id === active ? ' active' : ''}`}
            onClick={() => choose(id)}
          >
            <b>{NAMES[id]}</b>
            <small>{t.demos[id].caption}</small>
          </button>
        ))}
      </div>

      <DemoTour title={t.tryThis} steps={t.steps[active]} />
      <DemoFrame
        key={active}
        id={active}
        demoData={t.demoData}
        shareUrl={`${home === '/' ? '' : home}/#lab/${active}`}
        copyLabel={t.copyLink}
        copiedLabel={t.copied}
        panelProps={{ role: 'tabpanel', id: `panel-${active}`, 'aria-labelledby': `tab-${active}` }}
      />
      <div className="demo-foot">
        <div className="demo-note">
          <p>{t.demos[active].note}</p>
          {caseHref && (
            <Link className="case-link" href={caseHref}>
              {t.caseStudy}: {NAMES[active]} <span aria-hidden>→</span>
            </Link>
          )}
        </div>
        <div className="chips">
          {STACK[active].map((s) => (
            <span key={s} className="chip">
              {s}
            </span>
          ))}
        </div>
      </div>
    </>
  )
}
