// Shapes follow kometa-web (Incoming/Add, PrintPrice). Items, suppliers and prices are made up.

export type Item = { code: string; barcode: string; name: string; onHand: number; uom: string; cost: number; sale: number }

export const ITEMS: Item[] = [
  { code: 'IT-0101', barcode: '4780001000017', name: 'Sunflower oil 1 L', onHand: 46, uom: 'pcs', cost: 17_500, sale: 21_000 },
  { code: 'IT-0102', barcode: '4780001000024', name: 'Rice, long grain 1 kg', onHand: 120, uom: 'pcs', cost: 14_000, sale: 17_500 },
  { code: 'IT-0103', barcode: '4780001000031', name: 'Black tea 100 g', onHand: 38, uom: 'pcs', cost: 9_800, sale: 13_000 },
  { code: 'IT-0104', barcode: '4780001000048', name: 'Mineral water 1.5 L', onHand: 210, uom: 'pcs', cost: 3_200, sale: 4_500 },
  { code: 'IT-0105', barcode: '4780001000055', name: 'Pasta, spaghetti 400 g', onHand: 64, uom: 'pcs', cost: 6_500, sale: 8_500 },
  { code: 'IT-0106', barcode: '4780001000062', name: 'Sugar 1 kg', onHand: 92, uom: 'pcs', cost: 11_000, sale: 13_500 },
  { code: 'IT-0107', barcode: '2700123', name: 'Cheese, weighed', onHand: 18, uom: 'kg', cost: 78_000, sale: 98_000 },
  { code: 'IT-0108', barcode: '4780001000086', name: 'Chocolate bar 90 g', onHand: 75, uom: 'pcs', cost: 12_400, sale: 16_000 },
  { code: 'IT-0109', barcode: '4780001000093', name: 'Laundry powder 3 kg', onHand: 12, uom: 'pcs', cost: 52_000, sale: 64_000 },
]

export const SUPPLIERS = ['Demo Supply LLC', 'Sample Foods', 'Test Distribution']
export const PAYMENT_TYPES = ['Cash', 'Transfer', 'Consignment']

/** markup from cost and sale, as the receiving screen recomputes it on every edit */
export const markupOf = (cost: number, sale: number) => (cost > 0 ? ((sale - cost) / cost) * 100 : 0)

// Intl fr-FR in the original: spaced thousands, up to 3 decimals
export const num = (n: number) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 3 }).format(n).replace(/ | /g, ' ')

export const LABEL_SIZES = [
  { id: '35x15', w: 35, h: 15, label: '35 × 15 mm' },
  { id: '60x30', w: 60, h: 30, label: '60 × 30 mm' },
  { id: '60x40', w: 60, h: 40, label: '60 × 40 mm (Standard)' },
  { id: '80x50', w: 80, h: 50, label: '80 × 50 mm' },
  { id: '100x70', w: 100, h: 70, label: '100 × 70 mm (Large)' },
]

/** weighed goods: 7-digit barcode starting with 27 or 29 prints a PLU line */
export const pluOf = (barcode: string) => (/^(27|29)\d{5}$/.test(barcode) ? String(Number(barcode.slice(2))) : null)

/* CODE128-B encoder, enough to draw a real scannable barcode */
const PATTERNS = '212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112'.split(' ')

export function code128(text: string): number[] {
  const codes = [104, ...[...text].map((c) => c.charCodeAt(0) - 32)]
  const check = codes.reduce((s, c, i) => s + c * (i === 0 ? 1 : i), 0) % 103
  return [...codes, check, 106].flatMap((c) => [...PATTERNS[c]].map(Number))
}
