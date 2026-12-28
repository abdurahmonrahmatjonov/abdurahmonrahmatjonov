// Shapes follow elmas-web (item/details, sales/order, productionorder). Items, clients, batches and prices are made up.

/** u_Type in SAP: "Donalik" is sold by the piece, "Metrlik" is a roll sold by the metre */
export type CarpetType = 'Donalik' | 'Metrlik'

export type Batch = { batch: string; qty: number } // qty in m²

export type Item = {
  code: string
  name: string
  quality: string // u_Quality
  design: string // u_Dizaynkod
  size: string // u_Razmer
  eni: number // u_Eni, width in metres
  boyi: number // u_Boyi, length in metres (roll length for Metrlik)
  type: CarpetType
  priceKvm: number // u_PriceKvm, USD per m²
}

export const WAREHOUSES = [
  { code: '01', name: 'Main showroom' },
  { code: '02', name: 'Factory store' },
  { code: '03', name: 'Outlet' },
]
export const whsName = (code: string) => WAREHOUSES.find((w) => w.code === code)?.name ?? code

export const ITEMS: Item[] = [
  { code: 'CP-2030-LT', name: 'Lotus carpet 2×3', quality: 'Premium', design: 'LT-204', size: '2x3', eni: 2, boyi: 3, type: 'Donalik', priceKvm: 9.5 },
  { code: 'CP-1523-OR', name: 'Orient carpet 1.5×2.3', quality: 'Classic', design: 'OR-117', size: '1.5x2.3', eni: 1.5, boyi: 2.3, type: 'Donalik', priceKvm: 8.2 },
  { code: 'CP-3040-SR', name: 'Silk Road carpet 3×4', quality: 'Lux', design: 'SR-031', size: '3x4', eni: 3, boyi: 4, type: 'Donalik', priceKvm: 12.4 },
  { code: 'CP-0815-MR', name: 'Mira runner 0.8×1.5', quality: 'Classic', design: 'MR-552', size: '0.8x1.5', eni: 0.8, boyi: 1.5, type: 'Donalik', priceKvm: 7.6 },
  { code: 'RL-4025-KD', name: 'Kids track roll, 4 m wide', quality: 'Soft', design: 'KD-009', size: '4x25', eni: 4, boyi: 25, type: 'Metrlik', priceKvm: 6.9 },
  { code: 'RL-3030-CL', name: 'Classic roll, 3 m wide', quality: 'Classic', design: 'CL-210', size: '3x30', eni: 3, boyi: 30, type: 'Metrlik', priceKvm: 5.8 },
]

export const itemBy = (code: string) => ITEMS.find((i) => i.code === code)
/** m² in one piece; u_TotalKvm in SAP */
export const kvmOf = (i: Item) => i.eni * i.boyi

/** stock per warehouse, batch by batch, in m² (SAP keeps carpets in m²) */
export type Stock = Record<string, Record<string, Batch[]>>

export const STOCK: Stock = {
  '01': {
    'CP-2030-LT': [{ batch: 'EL2611-0412', qty: 24 }, { batch: 'EL2612-0031', qty: 18 }],
    'CP-1523-OR': [{ batch: 'EL2610-0288', qty: 20.7 }],
    'CP-3040-SR': [{ batch: 'EL2612-0044', qty: 36 }],
    'CP-0815-MR': [{ batch: 'EL2611-0390', qty: 14.4 }],
    'RL-4025-KD': [{ batch: 'EL2609-0105', qty: 100 }, { batch: 'EL2612-0052', qty: 62 }],
    'RL-3030-CL': [{ batch: 'EL2611-0377', qty: 90 }],
  },
  '02': {
    'CP-2030-LT': [{ batch: 'EL2612-0060', qty: 120 }],
    'CP-1523-OR': [{ batch: 'EL2612-0061', qty: 69 }],
    'CP-3040-SR': [{ batch: 'EL2612-0058', qty: 84 }],
    'RL-4025-KD': [{ batch: 'EL2612-0063', qty: 300 }],
  },
  '03': {
    'CP-0815-MR': [{ batch: 'EL2608-0201', qty: 6 }],
    'CP-1523-OR': [{ batch: 'EL2607-0150', qty: 3.45 }],
    'RL-3030-CL': [{ batch: 'EL2606-0098', qty: 27 }],
  },
}

export const onHandOf = (stock: Stock, whs: string, code: string) => (stock[whs]?.[code] ?? []).reduce((s, b) => s + b.qty, 0)

export const CLIENTS = [
  { code: 'C0001', name: 'Demo Home Store' },
  { code: 'C0002', name: 'Sample Interiors LLC' },
  { code: 'C0003', name: 'Test Hotel Group' },
  { code: 'C0004', name: 'Walk-in customer' },
]
export const SALESPEOPLE = ['Demo Manager', 'Sample Seller']

/** the doc rate the order screen loads for the doc date (currency/get-currency-rate); made up */
export const RATE_UZS = 12_680

export type OrderLine = { code: string; qty: number; pcs: number; price: number }
export type Order = { docNum: number; client: string; date: string; currency: 'USD' | 'UZS'; rate: number; slp: string; discount: number; lines: OrderLine[] }

export const ORDERS: Order[] = [
  { docNum: 10482, client: 'Sample Interiors LLC', date: '2026-12-16', currency: 'USD', rate: RATE_UZS, slp: 'Demo Manager', discount: 0, lines: [{ code: 'CP-3040-SR', qty: 24, pcs: 2, price: 12.4 }] },
  { docNum: 10483, client: 'Demo Home Store', date: '2026-12-17', currency: 'USD', rate: RATE_UZS, slp: 'Sample Seller', discount: 5, lines: [{ code: 'CP-2030-LT', qty: 12, pcs: 2, price: 9.5 }, { code: 'RL-4025-KD', qty: 20, pcs: 0.2, price: 6.9 }] },
]

export const orderTotal = (o: Order) => o.lines.reduce((s, l) => s + l.qty * l.price, 0)

/** production order: plannedQty, cmpltQty, rjctQty are in m²; pieces are m² / u_TotalKvm */
export type ProdOrder = { docEntry: number; docNum: number; date: string; code: string; client: string; whs: string; planned: number; done: number; rejected: number; status: 'R' | 'C' }

export const PROD_ORDERS: ProdOrder[] = [
  { docEntry: 1, docNum: 5210, date: '2026-12-12', code: 'CP-2030-LT', client: 'Demo Home Store', whs: '02', planned: 60, done: 24, rejected: 0, status: 'R' },
  { docEntry: 2, docNum: 5211, date: '2026-12-14', code: 'CP-3040-SR', client: 'Test Hotel Group', whs: '02', planned: 120, done: 0, rejected: 12, status: 'R' },
  { docEntry: 3, docNum: 5212, date: '2026-12-15', code: 'CP-1523-OR', client: 'Sample Interiors LLC', whs: '02', planned: 34.5, done: 13.8, rejected: 0, status: 'R' },
  { docEntry: 4, docNum: 5213, date: '2026-12-16', code: 'CP-0815-MR', client: 'Walk-in customer', whs: '02', planned: 12, done: 0, rejected: 0, status: 'R' },
]

export type ReceiptLine = { code: string; qty: number; batch: string }
export type GoodsReceipt = { docEntry: number; docNum: number; date: string; whs: string; lines: ReceiptLine[] }

export const RECEIPTS: GoodsReceipt[] = [
  { docEntry: 1, docNum: 7730, date: '2026-12-15', whs: '02', lines: [{ code: 'CP-2030-LT', qty: 24, batch: 'EL2612-0060' }, { code: 'CP-1523-OR', qty: 13.8, batch: 'EL2612-0061' }] },
]

/** formatNumber from elmas-web: Intl fr-FR, spaced thousands, decimal comma */
export const num = (n: number, max = 3) =>
  Number.isFinite(n) ? new Intl.NumberFormat('fr-FR', { maximumFractionDigits: max }).format(n).replace(/[  ]/g, ' ') : ''
/** roundNumber / divideWithPrecision: 3 decimals */
export const r3 = (n: number) => Math.round(n * 1000) / 1000

/* CODE128-B encoder, so the label preview draws a real scannable barcode (react-barcode in the original) */
const PATTERNS = '212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112'.split(' ')

export function code128(text: string): number[] {
  const codes = [104, ...[...text].map((c) => c.charCodeAt(0) - 32)]
  const check = codes.reduce((s, c, i) => s + c * (i === 0 ? 1 : i), 0) % 103
  return [...codes, check, 106].flatMap((c) => [...PATTERNS[c]].map(Number))
}
