'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { gotoProject, holdSpin, spinStore, useActiveProject, useSpin } from '@/components/three/world/store'
import { Segmented } from '@/components/ui/Segmented'
import type { Content } from '@/content'
import type { Dict } from '@/i18n/dict/en'
import type { CompanyId } from '@/types/portfolio'

type Filter = 'all' | CompanyId


// The selected project also turns the 3D project ring behind the page.
type Props = {
  projects: Content['projects']
  companies: Content['companies']
  t: Dict['work']
  /** case study path per project id */
  caseLinks: Record<string, string>
}

export function WorkPanel({ projects, companies, t, caseLinks }: Props) {
  const active = useActiveProject()
  const spinning = useSpin()
  const [filter, setFilter] = useState<Filter>('all')
  const list = useRef<HTMLUListElement>(null)
  const p = projects[active]
  const n = projects.length
  const filters: { value: Filter; label: string }[] = [
    { value: 'all', label: `${t.all} ${n}` },
    { value: 'dsoftware', label: 'D-Software' },
    { value: 'bis', label: 'BIS' },
  ]
  const caseHref = caseLinks[p.id]

  // keep the front project visible in the list, scrolling only the list box
  useEffect(() => {
    const box = list.current
    const row = box?.querySelector<HTMLElement>('button.active')
    if (!box || !row) return
    const top = row.offsetTop - box.offsetTop
    if (top < box.scrollTop || top + row.offsetHeight > box.scrollTop + box.clientHeight) {
      box.scrollTo({ top: top - box.clientHeight / 2 + row.offsetHeight / 2, behavior: 'smooth' })
    }
  }, [active])

  return (
    // reading the list pauses the spin
    <div className="work-panel" onPointerMove={() => holdSpin(2500)} onFocus={() => holdSpin(8000)}>
      <div className="ring-bar">
        <Segmented options={filters} value={filter} onChange={setFilter} label={t.filterLabel} />
        <div className="ring-ctl" role="group" aria-label={t.ringLabel}>
          <button type="button" aria-label={t.prev} onClick={() => gotoProject((active - 1 + n) % n)}>
            ‹
          </button>
          <button type="button" aria-label={spinning ? t.pause : t.spin} aria-pressed={!spinning} onClick={() => spinStore.set(!spinning)}>
            {spinning ? '❚❚' : '▶'}
          </button>
          <button type="button" aria-label={t.next} onClick={() => gotoProject((active + 1) % n)}>
            ›
          </button>
        </div>
      </div>
      <p className="ring-hint mono" aria-hidden>
        {t.hint}
      </p>
      <ul className="proj-list" ref={list}>
        {projects.map((proj, i) =>
          filter === 'all' || proj.company === filter ? (
            <li key={proj.id}>
              <button type="button" className={i === active ? 'active' : undefined} aria-pressed={i === active} onClick={() => gotoProject(i)}>
                <span className="n">{String(i + 1).padStart(2, '0')}</span>
                <span className="name">{proj.name}</span>
                <span className="tag">{proj.tag}</span>
                <span className="c">{proj.year}</span>
              </button>
            </li>
          ) : null,
        )}
      </ul>

      <article className="proj-detail glass" aria-live="polite">
        <div className="proj-top">
          <span className="label">
            {companies[p.company]} · {p.year}
          </span>
          <span className={`role-pill${p.role === 'Contributor' ? ' contrib' : ''}`}>{t.roles[p.role]}</span>
        </div>
        <h3>{p.name}</h3>
        <p className="blurb">{p.blurb}</p>
        <ul>
          {p.details.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
        {caseHref && (
          <Link className="case-link" href={caseHref}>
            {t.readCase} <span aria-hidden>→</span>
          </Link>
        )}
        <div className="chips">
          {p.stack.map((s) => (
            <span key={s} className="chip">
              {s}
            </span>
          ))}
        </div>
      </article>
    </div>
  )
}
