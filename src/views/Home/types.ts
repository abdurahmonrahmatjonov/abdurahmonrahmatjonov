import type { Content } from '@/content'
import type { Locale } from '@/i18n/config'
import type { Dict } from '@/i18n/dict/en'

export type SectionProps = { t: Dict; c: Content; locale: Locale }
