import type { Locale } from './config'
import { en, type Dict } from './dict/en'
import { ru } from './dict/ru'
import { uz } from './dict/uz'

const DICTS: Record<Locale, Dict> = { en, ru, uz }

export const getDict = (locale: Locale): Dict => DICTS[locale]
export type { Dict }
