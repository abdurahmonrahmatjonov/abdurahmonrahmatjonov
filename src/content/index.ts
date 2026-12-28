import type { Locale } from '@/i18n/config'
import { casesEn } from './cases/en'
import { casesRu } from './cases/ru'
import { casesUz } from './cases/uz'
import type { CaseMeta, CaseText } from './cases/types'
import { contentRu } from './l10n/ru'
import { contentUz } from './l10n/uz'
import type { ContentL10n } from './l10n/types'
import * as base from './portfolio'

const L10N: Partial<Record<Locale, ContentL10n>> = { ru: contentRu, uz: contentUz }

/** portfolio.ts with its text in the given language. */
export function getContent(locale: Locale) {
  const t = L10N[locale]
  if (!t) {
    const { profile, stats, experience, skills, projects, moreProjects, companies } = base
    return { profile, stats, experience, skills, projects, moreProjects, companies }
  }
  return {
    profile: { ...base.profile, ...t.profile },
    stats: base.stats.map((s, i) => ({ ...s, label: t.stats[i] ?? s.label })),
    experience: base.experience.map((e) => ({ ...e, ...t.experience[e.id] })),
    skills: base.skills.map((g, i) => ({ ...g, title: t.skills.titles[i] ?? g.title, note: g.note ? t.skills.note : undefined })),
    projects: base.projects.map((p) => ({ ...p, ...t.projects[p.id] })),
    moreProjects: base.moreProjects.map((p, i) => ({ ...p, tag: t.moreProjects[i] ?? p.tag })),
    companies: t.companies,
  }
}

export type Content = ReturnType<typeof getContent>

// Order here is the order on the site and of "Next case study".
export const CASES: CaseMeta[] = [
  { slug: 'asl-baraka', project: 'asil-baraka', demo: 'baraka' },
  { slug: 'silver-glass', project: 'silver-glass', demo: 'glass' },
  { slug: 'kometa', project: 'kometa', demo: 'kometa' },
  { slug: 'macintosh', project: 'macintosh', demo: 'mac' },
  { slug: 'grey-mix', project: 'grey-mix', demo: 'grey' },
  { slug: 'munis', project: 'munis', demo: 'munis' },
  { slug: 'elmas', project: 'elmas', demo: 'elmas' },
  { slug: 'ventum', project: 'ventum', demo: 'ventum' },
]

const CASE_TEXT: Record<Locale, Record<string, CaseText>> = { en: casesEn, ru: casesRu, uz: casesUz }

export function getCase(locale: Locale, slug: string) {
  const meta = CASES.find((c) => c.slug === slug)
  if (!meta) return null
  const { projects } = getContent(locale)
  const project = projects.find((p) => p.id === meta.project)
  if (!project) return null
  const text = CASE_TEXT[locale][slug] ?? casesEn[slug]
  const index = CASES.indexOf(meta)
  const next = CASES[(index + 1) % CASES.length]
  const nextProject = projects.find((p) => p.id === next.project)
  return { ...meta, project, text, next: { ...next, name: nextProject?.name ?? next.slug, lede: (CASE_TEXT[locale][next.slug] ?? casesEn[next.slug]).lede } }
}

export const caseForDemo = (demo: string) => CASES.find((c) => c.demo === demo)
