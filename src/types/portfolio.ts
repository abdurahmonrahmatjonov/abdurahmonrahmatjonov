export type ProjectKind = 'web' | 'mobile' | 'fullstack'
export type CompanyId = 'dsoftware' | 'bis'

export type Profile = {
  name: string
  role: string
  location: string
  phone: string
  phoneHref: string
  email: string
  github: string
  githubLabel: string
  resume: string
  summary: string
}

export type Stat = { value: number; suffix: string; label: string }

export type Experience = {
  id: CompanyId | 'pdp'
  role: string
  company: string
  place: string
  period: string
  summary: string
  points: string[]
}

export type Project = {
  id: string
  name: string
  company: CompanyId
  kinds: ProjectKind[]
  tag: string
  year: string
  /** Built mostly alone vs. contributed to a team codebase. */
  role: 'Lead developer' | 'Core developer' | 'Contributor'
  blurb: string
  details: string[]
  stack: string[]
}

export type MinorProject = { name: string; tag: string }

export type SkillGroup = { title: string; items: string[]; note?: string }
