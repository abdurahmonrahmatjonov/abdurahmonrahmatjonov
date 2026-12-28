// Pricing rules follow sillver-glass (salesOrderCalculations.js). Clients, prices and orders are made up.

export type Unit = 'шт' | 'м' | 'м2'
export type Shape = 'rect' | 'circle' | 'rhombus' | 'hole'
export type Service = { code: string; name: string; price: number; unit: Unit; shape: Shape; tab: string; circle?: boolean }
export type Glass = { code: string; name: string; pricePerM2: number; inStock: number }

export const GLASS: Glass[] = [
  { code: 'G-4CL', name: 'Clear glass 4 mm', pricePerM2: 95_000, inStock: 640 },
  { code: 'G-6CL', name: 'Clear glass 6 mm', pricePerM2: 140_000, inStock: 410 },
  { code: 'G-8TM', name: 'Tinted glass 8 mm', pricePerM2: 215_000, inStock: 120 },
  { code: 'G-4MR', name: 'Mirror 4 mm', pricePerM2: 160_000, inStock: 0 },
  { code: 'G-661', name: 'Laminated 6.6.1', pricePerM2: 390_000, inStock: 85 },
]

export const SERVICE_TABS = ['Key services', 'Round services', 'Rhombus shapes', 'Template shapes', 'Key shapes', 'Loading']

export const SERVICES: Service[] = [
  { code: 'S-EDGE', name: 'Edge polishing', price: 12_000, unit: 'м', shape: 'rect', tab: 'Key services' },
  { code: 'S-FACET', name: 'Facet 20 mm', price: 28_000, unit: 'м', shape: 'rect', tab: 'Key services' },
  { code: 'S-TEMP', name: 'Tempering', price: 85_000, unit: 'м2', shape: 'rect', tab: 'Key services' },
  { code: 'S-SAND', name: 'Sandblast matting', price: 60_000, unit: 'м2', shape: 'rect', tab: 'Key services' },
  { code: 'S-HOLE', name: 'Drilled hole Ø10', price: 9_000, unit: 'шт', shape: 'hole', tab: 'Key services' },
  { code: 'S-ROUND', name: 'Round cut', price: 45_000, unit: 'м', shape: 'circle', tab: 'Round services', circle: true },
  { code: 'S-OVAL', name: 'Oval edge polish', price: 30_000, unit: 'м', shape: 'circle', tab: 'Round services', circle: true },
  { code: 'S-RHOMB', name: 'Rhombus cut-out', price: 22_000, unit: 'шт', shape: 'rhombus', tab: 'Rhombus shapes' },
  { code: 'S-TPL', name: 'Template cut (drawing)', price: 0, unit: 'шт', shape: 'rect', tab: 'Template shapes' },
  { code: 'S-KEY', name: 'Key-shaped corner', price: 15_000, unit: 'шт', shape: 'rect', tab: 'Key shapes' },
  { code: 'S-LOAD', name: 'Loading and shipping', price: 4_000, unit: 'м2', shape: 'rect', tab: 'Loading' },
]

// "packages" pick a set of services at once, like the real modal's blue links
export const PACKAGES: { name: string; codes: string[] }[] = [
  { name: 'Shower door', codes: ['S-EDGE', 'S-TEMP', 'S-HOLE'] },
  { name: 'Table top', codes: ['S-FACET', 'S-TEMP'] },
  { name: 'Office partition', codes: ['S-EDGE', 'S-SAND'] },
]

export type Row = { key: number; glass: string; width: number; height: number; qty: number; services: { code: string; qty: number; param?: number }[] }

export const kvm = (r: Pick<Row, 'width' | 'height'>) => (r.width * r.height) / 1e6
export const perimeter = (r: Pick<Row, 'width' | 'height'>) => (2 * (r.width + r.height)) / 1000

/** One service line, with the unit rules of salesOrderCalculations.js. */
export function serviceCost(r: Row, s: Service, qty: number, param?: number) {
  if (s.unit === 'м2') return s.price * kvm(r) * r.qty
  if (s.unit === 'шт') return s.price * qty * r.qty
  // metres: circle services use the diameter with π fixed at 3.14, like the original
  if (s.circle) return (s.price * 3.14 * (param ?? Math.min(r.width, r.height)) * r.qty) / 1000
  return s.price * perimeter(r) * r.qty
}

export function rowTotals(r: Row, koef = 1) {
  const g = GLASS.find((x) => x.code === r.glass)!
  const glass = g.pricePerM2 * kvm(r) * r.qty * koef
  const services = r.services.reduce((sum, rs) => {
    const s = SERVICES.find((x) => x.code === rs.code)!
    return sum + serviceCost(r, s, rs.qty, rs.param)
  }, 0)
  return { glass, services, total: glass + services }
}

export const uzs = (n: number) => Math.round(n).toLocaleString('ru-RU').replace(/ /g, ' ')

export const CLIENTS = [
  { code: 'C-101', name: 'Demo Client LLC', debt: 1_250 },
  { code: 'C-102', name: 'Sample Interiors', debt: 0 },
  { code: 'C-103', name: 'Test Furniture Co', debt: 380 },
]

/* ---------- production board ---------- */

export type PieceState = 'waiting' | 'process' | 'done' | 'broken'
export type Piece = { serial: string; state: PieceState; timer: number; left: number }
export type Card = {
  doc: number
  service: string
  serviceType: string
  client: string
  manager: string
  product: string
  width: number
  height: number
  unit: Unit
  due: 'future' | 'today' | 'over'
  pieces: Piece[]
}

export const COLUMNS = ['Cutting', 'Edging', 'Tempering', 'Drilling', 'Packing']

const pieces = (doc: number, states: PieceState[], timer = 6): Piece[] =>
  states.map((state, i) => ({ serial: `${doc}-${String(i + 1).padStart(2, '0')}`, state, timer, left: state === 'process' ? timer * 60 - 40 * (i + 1) : timer * 60 }))

export const BOARD: Card[] = [
  { doc: 10231, service: 'Cutting', serviceType: 'Key services', client: 'Demo Client', manager: 'Demo Manager', product: 'Clear glass 6 mm', width: 1200, height: 800, unit: 'м2', due: 'future', pieces: pieces(10231, ['done', 'done', 'process', 'waiting', 'waiting']) },
  { doc: 10236, service: 'Cutting', serviceType: 'Key services', client: 'Sample Interiors', manager: 'Demo Manager', product: 'Mirror 4 mm', width: 600, height: 900, unit: 'м2', due: 'today', pieces: pieces(10236, ['waiting', 'waiting', 'waiting']) },
  { doc: 10219, service: 'Edging', serviceType: 'Key services', client: 'Test Furniture', manager: 'Second Manager', product: 'Tinted glass 8 mm', width: 1500, height: 700, unit: 'м', due: 'over', pieces: pieces(10219, ['waiting', 'waiting']) },
  { doc: 10222, service: 'Edging', serviceType: 'Round services', client: 'Demo Client', manager: 'Demo Manager', product: 'Clear glass 6 mm', width: 900, height: 900, unit: 'м', due: 'future', pieces: pieces(10222, ['done', 'process', 'process', 'waiting']) },
  { doc: 10215, service: 'Tempering', serviceType: 'Key services', client: 'Sample Interiors', manager: 'Second Manager', product: 'Clear glass 8 mm', width: 2000, height: 900, unit: 'м2', due: 'future', pieces: pieces(10215, ['done', 'done', 'broken', 'process']) },
  { doc: 10208, service: 'Drilling', serviceType: 'Key services', client: 'Demo Client', manager: 'Demo Manager', product: 'Clear glass 6 mm', width: 1900, height: 700, unit: 'шт', due: 'future', pieces: pieces(10208, ['done', 'done', 'done']) },
  { doc: 10211, service: 'Packing', serviceType: 'Loading', client: 'Test Furniture', manager: 'Second Manager', product: 'Laminated 6.6.1', width: 1000, height: 1000, unit: 'м2', due: 'today', pieces: pieces(10211, ['process', 'waiting']) },
]

/** Status colour of a card, first matching rule wins (switchBgProductionsTables.js). */
export function cardStatus(c: Card): 'broken' | 'process' | 'done' | 'future' | 'today' | 'over' {
  if (c.pieces.some((p) => p.state === 'broken')) return 'broken'
  if (c.pieces.some((p) => p.state === 'process')) return 'process'
  if (c.pieces.every((p) => p.state === 'done')) return 'done'
  if (c.pieces.some((p) => p.state === 'done')) return 'process'
  return c.due
}

export function completedAmount(c: Card) {
  const done = c.pieces.filter((p) => p.state === 'done').length
  if (c.unit === 'м') return ((2 * (c.width + c.height)) * done) / 1000
  if (c.unit === 'м2') return ((c.width * c.height) / 1e6) * done
  return done
}
