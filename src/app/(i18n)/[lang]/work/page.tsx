import type { Locale } from '@/i18n/config'
import { WorkIndex } from '@/views/Case/WorkIndex'
import { workMeta } from '@/views/pageMeta'

type Props = { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Props) {
  return workMeta((await params).lang as Locale)
}

export default async function Page({ params }: Props) {
  return <WorkIndex locale={(await params).lang as Locale} />
}
