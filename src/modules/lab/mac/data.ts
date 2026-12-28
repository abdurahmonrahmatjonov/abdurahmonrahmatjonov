// Shapes and formulas follow macintosh (InstalmentPlan, PaymentModal, Recovery). Clients, devices and rates are made up.

export const TODAY = '2026-12-17'
export const RATE = 12_650 // official UZS per USD for the demo

/** the instalment config table: months → markup % */
export const PLANS = [
  { months: 3, percent: 12 },
  { months: 6, percent: 22 },
  { months: 9, percent: 30 },
  { months: 12, percent: 38 },
]

export const toFixed2 = (n: number) => Number(Number(n).toFixed(2))
export const usd = (n: number) =>
  new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n).replace(/ | /g, ' ').replace(',', '.') + ' USD'

export function addMonths(iso: string, n: number) {
  const [y, m, d] = iso.split('-').map(Number)
  const last = new Date(Date.UTC(y, m - 1 + n + 1, 0)).getUTCDate()
  const dt = new Date(Date.UTC(y, m - 1 + n, Math.min(d, last)))
  return dt.toISOString().slice(0, 10)
}
export const dmy = (iso: string) => iso.split('-').reverse().join('-')
export const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000)

/** same maths as CreateProduct: markup applies to what is financed, not to the down payment */
export function calcPlan(cost: number, first: number, months: number, percent: number) {
  const factor = 1 + percent / 100
  const financed = toFixed2((cost - first) * factor)
  const monthly = toFixed2(financed / months)
  const price = toFixed2(financed + first)
  return { financed, monthly, price }
}

export type Row = { n: number; date: string; amount: number; paid: number }
export type Payment = { n: number; date: string; amount: number; rate: number; account: string }
export type Contract = {
  id: number
  clientCode: string
  client: string
  phone: string
  product: string
  imei: string
  icloud: string
  saleDate: string
  schedule: Row[]
  payments: Payment[]
  collector: string
  score: string
  promised: string | null
  comment: string
}

export function schedule(start: string, first: number, months: number, monthly: number): Row[] {
  return [{ n: 0, date: start, amount: first, paid: 0 }, ...Array.from({ length: months }, (_, i) => ({ n: i + 1, date: addMonths(start, i + 1), amount: monthly, paid: 0 }))]
}

/** spread a payment over the schedule, oldest unpaid row first */
export function allocate(rows: Row[], amount: number): Row[] {
  let left = amount
  return rows.map((r) => {
    const open = toFixed2(r.amount - r.paid)
    if (left <= 0 || open <= 0) return r
    const take = Math.min(open, left)
    left = toFixed2(left - take)
    return { ...r, paid: toFixed2(r.paid + take) }
  })
}

const make = (id: number, client: string, product: string, imei: string, start: string, cost: number, first: number, months: number, paidAmount: number, extra: Partial<Contract>): Contract => {
  const plan = PLANS.find((p) => p.months === months)!
  const { monthly } = calcPlan(cost, first, months, plan.percent)
  const rows = allocate(schedule(start, first, months, monthly), paidAmount)
  return {
    id,
    clientCode: `C${String(id).padStart(5, '0')}`,
    client,
    phone: '+998 90 000-00-00',
    product,
    imei: imei,
    icloud: 'demo@icloud.test',
    saleDate: start,
    schedule: rows,
    payments: paidAmount ? [{ n: 1, date: start, amount: paidAmount, rate: RATE, account: 'USD cash' }] : [],
    collector: 'Collector A',
    score: 'Good',
    promised: null,
    comment: '',
    ...extra,
  }
}

export const CONTRACTS: Contract[] = [
  make(1201, 'Demo Client One', 'iPhone 15 Pro · Natural · 256 GB · New', '356789012345671', '2026-09-03', 1180, 200, 6, 200 + 2 * 199.27, {}),
  make(1188, 'Sample Client Two', 'iPhone 14 · Midnight · 128 GB · Used', '356789012345688', '2026-07-12', 620, 100, 9, 100 + 2 * 75.11, { score: 'Average', promised: '2026-12-20', comment: 'Will pay on Friday' }),
  make(1150, 'Test Client Three', 'MacBook Air M3 · Silver · 512 GB · New', '356789012345650', '2026-04-20', 1450, 300, 12, 300 + 3 * 132.25, { score: 'Bad', collector: 'Collector B', comment: 'Phone switched off' }),
  make(1102, 'Example Client Four', 'iPhone 13 · Blue · 128 GB · Used', '356789012345602', '2026-02-02', 480, 80, 6, 80, { score: 'Bad', collector: 'Collector B', comment: 'Court letter sent' }),
  make(1222, 'Mock Client Five', 'iPad Air · Space Grey · 64 GB · New', '356789012345622', '2026-11-10', 690, 150, 3, 150 + 1 * 201.6, { score: 'Good' }),
]

export const PRODUCTS = [
  { name: 'iPhone 16 · Black · 128 GB · New', cost: 980, imei: '356789012345716' },
  { name: 'iPhone 15 · Pink · 256 GB · Used', cost: 720, imei: '356789012345715' },
  { name: 'AirPods Pro 2 · White · New', cost: 210, imei: '356789012345702' },
]
