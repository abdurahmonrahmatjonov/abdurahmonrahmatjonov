export const LOCALES = ['ru', 'en', 'uz'] as const
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE = 'ru' satisfies Locale

// Russian lives at the root, the others under /en and /uz
export const OTHER_LOCALES = LOCALES.filter((l) => l !== DEFAULT_LOCALE) as Exclude<Locale, typeof DEFAULT_LOCALE>[]

export const LOCALE_NAMES: Record<Locale, string> = { en: 'English', ru: 'Русский', uz: 'Oʻzbekcha' }
export const LOCALE_SHORT: Record<Locale, string> = { en: 'EN', ru: 'RU', uz: 'UZ' }
export const OG_LOCALE: Record<Locale, string> = { en: 'en_US', ru: 'ru_RU', uz: 'uz_UZ' }

export const isLocale = (value: string): value is Locale => (LOCALES as readonly string[]).includes(value)

/** Path of a page in a locale: localePath('en', '/work/kometa') → '/en/work/kometa'. */
export function localePath(locale: Locale, path = '/') {
  if (locale === DEFAULT_LOCALE) return path
  return path === '/' ? `/${locale}` : `/${locale}${path}`
}

/** Strips the locale prefix: '/en/work/kometa' → '/work/kometa'. */
export function stripLocale(pathname: string) {
  const [, first, ...rest] = pathname.split('/')
  if (first && isLocale(first) && first !== DEFAULT_LOCALE) return `/${rest.join('/')}`.replace(/\/$/, '') || '/'
  return pathname.replace(/\/$/, '') || '/'
}

// Grouped by hand: Node and browsers disagree on uz-UZ, which would break hydration.
export const fmt = (locale: Locale, n: number) => String(Math.trunc(n)).replace(/\B(?=(\d{3})+(?!\d))/g, locale === 'en' ? ',' : ' ')
