import type { CompanyId, Experience, Profile, Project } from '@/types/portfolio'

/**
 * The translatable part of portfolio.ts. English is taken from portfolio.ts itself;
 * ru.ts and uz.ts give the same fields in their language. Names, numbers, stacks and links never change.
 */
export type ContentL10n = {
  profile: Pick<Profile, 'role' | 'location' | 'summary'>
  /** labels of `stats`, same order */
  stats: string[]
  experience: Record<Experience['id'], Pick<Experience, 'role' | 'place' | 'period' | 'summary' | 'points'>>
  /** titles of `skills` groups, same order, plus the badge text of the AI group */
  skills: { titles: string[]; note: string }
  projects: Record<string, Pick<Project, 'tag' | 'blurb' | 'details'>>
  /** tags of `moreProjects`, same order */
  moreProjects: string[]
  companies: Record<CompanyId, string>
}
