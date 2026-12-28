import type { Locale } from '@/i18n/config'
import { CaseStudy } from '@/views/Case/CaseStudy'
import { caseMeta, caseParams } from '@/views/pageMeta'

type Props = { params: Promise<{ lang: string; slug: string }> }

export const dynamicParams = false
export const generateStaticParams = caseParams

export async function generateMetadata({ params }: Props) {
  const { lang, slug } = await params
  return caseMeta(lang as Locale, slug)
}

export default async function Page({ params }: Props) {
  const { lang, slug } = await params
  return <CaseStudy locale={lang as Locale} slug={slug} />
}
