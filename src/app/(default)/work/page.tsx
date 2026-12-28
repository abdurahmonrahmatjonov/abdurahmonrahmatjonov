import { DEFAULT_LOCALE } from '@/i18n/config'
import { WorkIndex } from '@/views/Case/WorkIndex'
import { workMeta } from '@/views/pageMeta'

export const metadata = workMeta(DEFAULT_LOCALE)

export default function Page() {
  return <WorkIndex locale={DEFAULT_LOCALE} />
}
