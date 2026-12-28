import type { CompanyId, Experience, Project } from '@/types/portfolio'

/** Everything the 3D world writes on its panels, already in the page's language. */
export type WorldText = {
  projects: Pick<Project, 'id' | 'name' | 'tag' | 'company' | 'kinds' | 'year' | 'role'>[]
  companies: Record<CompanyId, string>
  jobs: Pick<Experience, 'company' | 'role' | 'place' | 'period'>[]
  current: string
  roles: Record<Project['role'], string>
}
