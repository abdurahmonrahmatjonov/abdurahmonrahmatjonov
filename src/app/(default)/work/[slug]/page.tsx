import { DEFAULT_LOCALE } from '@/i18n/config'
import { CaseStudy } from '@/views/Case/CaseStudy'
import { caseMeta, caseParams } from '@/views/pageMeta'

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = caseParams

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  return caseMeta(DEFAULT_LOCALE, slug)
}

export default async function Page({ params }: Props) {
  const { slug } = await params
  return <CaseStudy locale={DEFAULT_LOCALE} slug={slug} />
}
