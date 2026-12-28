import type { ReactNode } from 'react'
import type { Locale } from '@/i18n/config'
import { fontClasses } from './fonts'
import './globals.css'

/** <html> shared by all root layouts. */
export function Document({ lang, children }: { lang: Locale; children: ReactNode }) {
  return (
    <html lang={lang} className={fontClasses}>
      <body>{children}</body>
    </html>
  )
}
