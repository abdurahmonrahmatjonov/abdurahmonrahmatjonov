import type { DemoId } from '@/modules/lab/ids'

export type CaseBlock = { title: string; text: string }

/** Text of one case study in one language. Facts (year, role, stack) come from the project in portfolio.ts. */
export type CaseText = {
  /** What kind of business, without naming private details. */
  client: string
  /** One sentence under the title. */
  lede: string
  problem: string[]
  built: CaseBlock[]
  sap: string[]
  hard: CaseBlock[]
  result: string[]
}

export type CaseMeta = {
  slug: string
  /** id of the project in portfolio.ts */
  project: string
  /** id of the Lab demo */
  demo: DemoId
}
