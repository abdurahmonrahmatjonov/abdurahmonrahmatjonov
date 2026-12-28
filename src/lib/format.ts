const grouped = new Intl.NumberFormat('en-US')

/** 12 000 000 style grouping, as used in Uzbek business documents. */
export const formatSum = (n: number): string => grouped.format(Math.round(n)).replace(/,/g, ' ')

export const formatMln = (n: number): string => (n / 1e6).toFixed(n >= 1e8 ? 0 : 1)

/** Value and unit, switching to billions for large sums. */
export const formatMoney = (n: number): [string, string] =>
  n >= 1e9 ? [(n / 1e9).toFixed(2), 'bln UZS'] : [formatMln(n), 'mln UZS']

export const formatPct = (n: number): string => `${n >= 0 ? '+' : ''}${n.toFixed(1)}%`

export const formatShortDate = (d: Date): string =>
  d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })

export const formatLongDate = (d: Date): string =>
  d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
