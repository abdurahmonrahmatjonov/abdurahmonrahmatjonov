// Shapes and rules follow Ventum_app (Tabs/Home, Smena, StockTransfers/AddStockTransfersDirectly,
// Reports/WarehouseBalances, ScanBarCode). People, warehouses, items and quantities are made up.

export type RoleId = 1 | 5 | 7 | 8

export type MenuCard = { key: number; title: string; path: Screen | null }

export type Screen = 'shifts' | 'transfer' | 'stock' | 'scan'

// Home/menus.ts: each role owns a list of menu cards, keyed so roles can share a card.
export const ROLES: { id: RoleId; name: string; menu: MenuCard[] }[] = [
  {
    id: 5,
    name: 'Warehouse manager',
    menu: [
      { key: 5, title: 'Production', path: null },
      { key: 2, title: 'Purchases', path: null },
      { key: 8, title: 'Warehouse operations', path: 'transfer' },
      { key: 11, title: 'Remaining by warehouses', path: 'stock' },
      { key: 13, title: 'Inventory', path: null },
    ],
  },
  {
    id: 7,
    name: 'Branch production manager',
    menu: [
      { key: 5, title: 'Production', path: null },
      { key: 14, title: 'Shifts', path: 'shifts' },
      { key: 7, title: 'Reports', path: null },
    ],
  },
  {
    id: 8,
    name: 'Operations director',
    menu: [
      { key: 7, title: 'Reports', path: null },
      { key: 8, title: 'Warehouse operations', path: 'transfer' },
      { key: 9, title: 'Inventory', path: null },
      { key: 10, title: 'Warehouse management', path: null },
    ],
  },
  {
    id: 1,
    name: 'Supplier',
    menu: [
      { key: 3, title: 'Sales', path: null },
      { key: 4, title: 'Payments', path: null },
    ],
  },
]

/** Home/roleValidator.ts: merge the menus of every role, first card with a key wins. */
export function roleValidator(roleIds: RoleId[]): MenuCard[] {
  const seen = new Set<number>()
  const out: MenuCard[] = []
  for (const id of roleIds) {
    for (const card of ROLES.find((r) => r.id === id)?.menu ?? []) {
      if (!seen.has(card.key)) {
        seen.add(card.key)
        out.push(card)
      }
    }
  }
  return out
}

/** Home/index.tsx: everyone except a supplier (role 1 first) also gets scanning and the expense report. */
export function homeMenu(roleIds: RoleId[]): MenuCard[] {
  const cards = roleValidator(roleIds)
  if (roleIds.length && roleIds[0] !== 1) {
    cards.push({ key: 15, title: 'Barcode scanning', path: 'scan' }, { key: 16, title: 'Expense report', path: null })
  }
  return cards
}

export type Warehouse = { code: string; name: string }

export const WAREHOUSES: Warehouse[] = [
  { code: '01', name: 'Raw materials' },
  { code: '02', name: 'Production hall' },
  { code: '03', name: 'Finished goods' },
  { code: '04', name: 'Packaging store' },
  { code: '05', name: 'Paint shop' },
  { code: '06', name: 'Quarantine' },
]
export const whsName = (code: string) => WAREHOUSES.find((w) => w.code === code)?.name ?? code

// getMe: the backend sends the user's warehouses as one loose string.
export const ME = {
  firstName: 'Alex',
  lastName: 'Demo',
  employeeId: 1042,
  jobTitle: 'Warehouse manager',
  uWarehouse: '01 , 02,03 , 04,',
}

/** helpers/removedSelectedWhs.ts: "01 , 02,03 ," -> "01,02,03" */
export const removeGetMeWhsSpaces = (whs: string | null) =>
  whs ? whs.replace(/\s*,\s*/g, ',').replace(/,+$/, '') : null

/** helpers/removedSelectedWhs.ts: the warehouse picked on one side is hidden on the other */
export const notReselectSelectedWhs = (whs: string, selected: string) =>
  whs
    .split(',')
    .map((c) => c.trim())
    .filter((c) => c !== '' && c !== selected)
    .join(',')

export const MY_WHS = (removeGetMeWhsSpaces(ME.uWarehouse) ?? '').split(',')

export type Item = {
  itemCode: string
  itemName: string
  barcode: string
  ugpName: string
  /** SAP flags: managed by batch / by serial number */
  manBtchNum: 'Y' | 'N'
  manSerNum: 'Y' | 'N'
  /** sales order quantity, shown in the balances report */
  onOrder: number
}

export const ITEMS: Item[] = [
  { itemCode: 'RM-1001', itemName: 'PVC resin S-65', barcode: '2000000100013', ugpName: 'kg', manBtchNum: 'Y', manSerNum: 'N', onOrder: 0 },
  { itemCode: 'RM-1002', itemName: 'Titanium dioxide pigment', barcode: '2000000100020', ugpName: 'kg', manBtchNum: 'Y', manSerNum: 'N', onOrder: 0 },
  { itemCode: 'RM-1003', itemName: 'Calcium-zinc stabiliser', barcode: '2000000100037', ugpName: 'kg', manBtchNum: 'Y', manSerNum: 'N', onOrder: 0 },
  { itemCode: 'RM-1004', itemName: 'Impact modifier', barcode: '2000000100044', ugpName: 'kg', manBtchNum: 'N', manSerNum: 'N', onOrder: 0 },
  { itemCode: 'PK-2001', itemName: 'Stretch film 500 mm', barcode: '2000000200010', ugpName: 'roll', manBtchNum: 'N', manSerNum: 'N', onOrder: 0 },
  { itemCode: 'PK-2002', itemName: 'Carton box 60×40', barcode: '2000000200027', ugpName: 'pcs', manBtchNum: 'N', manSerNum: 'N', onOrder: 0 },
  { itemCode: 'FG-3001', itemName: 'Window profile 60 mm, white', barcode: '2000000300017', ugpName: 'm', manBtchNum: 'Y', manSerNum: 'N', onOrder: 1200 },
  { itemCode: 'FG-3002', itemName: 'Door profile 70 mm, grey', barcode: '2000000300024', ugpName: 'm', manBtchNum: 'Y', manSerNum: 'N', onOrder: 450 },
  { itemCode: 'SP-4001', itemName: 'Extruder heater band', barcode: '2000000400014', ugpName: 'pcs', manBtchNum: 'N', manSerNum: 'Y', onOrder: 0 },
  { itemCode: 'SP-4002', itemName: 'Barrel thermocouple', barcode: '2000000400021', ugpName: 'pcs', manBtchNum: 'N', manSerNum: 'Y', onOrder: 0 },
  { itemCode: 'PT-5001', itemName: 'Lacquer, matte grey', barcode: '2000000500011', ugpName: 'L', manBtchNum: 'Y', manSerNum: 'N', onOrder: 0 },
]
export const itemOf = (code: string) => ITEMS.find((i) => i.itemCode === code)!

/** One stock lot: a batch, a single serial (qty 1) or untracked stock (lot null). */
export type Lot = { itemCode: string; whs: string; lot: string | null; qty: number }

const serials = (itemCode: string, whs: string, prefix: string, n: number): Lot[] =>
  Array.from({ length: n }, (_, i) => ({ itemCode, whs, lot: `${prefix}${String(i + 1).padStart(3, '0')}`, qty: 1 }))

export const LOTS: Lot[] = [
  { itemCode: 'RM-1001', whs: '01', lot: 'B-2611-04', qty: 1800 },
  { itemCode: 'RM-1001', whs: '01', lot: 'B-2612-01', qty: 2400 },
  { itemCode: 'RM-1001', whs: '02', lot: 'B-2611-04', qty: 600 },
  { itemCode: 'RM-1002', whs: '01', lot: 'B-2610-12', qty: 350 },
  { itemCode: 'RM-1002', whs: '01', lot: 'B-2612-03', qty: 500 },
  { itemCode: 'RM-1003', whs: '01', lot: 'B-2611-09', qty: 390 },
  { itemCode: 'RM-1004', whs: '01', lot: null, qty: 260 },
  { itemCode: 'RM-1004', whs: '02', lot: null, qty: 40 },
  { itemCode: 'PK-2001', whs: '04', lot: null, qty: 140 },
  { itemCode: 'PK-2001', whs: '03', lot: null, qty: 12 },
  { itemCode: 'PK-2002', whs: '04', lot: null, qty: 2300 },
  { itemCode: 'FG-3001', whs: '03', lot: 'P-2612-07', qty: 3200 },
  { itemCode: 'FG-3001', whs: '03', lot: 'P-2612-11', qty: 2200 },
  { itemCode: 'FG-3001', whs: '02', lot: 'P-2612-14', qty: 300 },
  { itemCode: 'FG-3002', whs: '03', lot: 'P-2612-09', qty: 1800 },
  ...serials('SP-4001', '01', 'HB-7', 4),
  ...serials('SP-4001', '02', 'HB-8', 2),
  ...serials('SP-4002', '01', 'TC-3', 5),
  { itemCode: 'PT-5001', whs: '05', lot: 'L-2611-02', qty: 220 },
]

export const onHand = (lots: Lot[], itemCode: string, whs?: string) =>
  lots.filter((l) => l.itemCode === itemCode && (!whs || l.whs === whs)).reduce((s, l) => s + l.qty, 0)

/**
 * QRModalInventory onReadCode: a 12-digit read gets a leading 0 (UPC-A as EAN-13),
 * a longer one is cut to 12 characters before the lookup.
 */
export const normalizeScan = (raw: string) => {
  const s = String(raw)
  return s.length === 12 ? `0${s.slice(0, 11)}` : s.length > 12 ? s.slice(0, 12) : s
}
export const itemByScan = (raw: string) => {
  const code = normalizeScan(raw)
  return ITEMS.find((i) => i.barcode.startsWith(code))
}

/* ---------- shifts (production-udos/smena) ---------- */

export const SHIFT_LINES = [
  { lineId: 1, name: 'Extrusion line 1', crew: 'Crew A' },
  { lineId: 2, name: 'Extrusion line 2', crew: 'Crew B' },
  { lineId: 3, name: 'Lamination', crew: 'Crew A' },
  { lineId: 4, name: 'Packing', crew: 'Crew C' },
]

/** status in the API is "Бор" (present) or "Йук" (none); the demo keeps it as a boolean */
export type Shift = { lineId: number; name: string; crew: string; checkin: string; checkout: string; active: boolean }

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)

export function shiftsFor(date: string): Shift[] {
  const day = new Date(`${date}T00:00:00`).getDay()
  if (day === 0) return [] // no shifts on Sunday
  return SHIFT_LINES.map((l) => {
    const h = hash(`${date}:${l.lineId}`)
    const night = l.lineId === 2
    return {
      ...l,
      checkin: night ? '20:00' : '08:00',
      checkout: night ? '08:00' : day === 6 ? '14:00' : '20:00',
      active: h % 5 !== 0,
    }
  })
}

/* ---------- packs read by "Barcode scanning" (get-production-movement-by-pack-name) ---------- */

export type PackLine = { type: string; itemName: string; batch: string; packName: string; date: string; issuedBy: string; receivedBy: string; itemCode: string; qty: string; rawBatch: string }

export const PACKS: PackLine[][] = [
  [
    { type: 'Issue', itemName: 'Window profile 60 mm, white', batch: 'P-2612-07', packName: '0260120010017', date: '2026-12-14', issuedBy: 'Extrusion line 1', receivedBy: 'Finished goods', itemCode: 'FG-3001', qty: '120 m', rawBatch: 'B-2611-04' },
    { type: 'Receipt', itemName: 'Window profile 60 mm, white', batch: 'P-2612-07', packName: '0260120010017', date: '2026-12-14', issuedBy: 'Finished goods', receivedBy: 'Packing', itemCode: 'FG-3001', qty: '120 m', rawBatch: 'B-2611-04' },
  ],
  [
    { type: 'Issue', itemName: 'Door profile 70 mm, grey', batch: 'P-2612-09', packName: '0260120020045', date: '2026-12-15', issuedBy: 'Extrusion line 2', receivedBy: 'Paint shop', itemCode: 'FG-3002', qty: '80 m', rawBatch: 'B-2612-01' },
  ],
  [
    { type: 'Issue', itemName: 'PVC resin S-65', batch: 'B-2612-01', packName: '0260120030062', date: '2026-12-16', issuedBy: 'Raw materials', receivedBy: 'Extrusion line 1', itemCode: 'RM-1001', qty: '500 kg', rawBatch: '—' },
    { type: 'Issue', itemName: 'Calcium-zinc stabiliser', batch: 'B-2611-09', packName: '0260120030062', date: '2026-12-16', issuedBy: 'Raw materials', receivedBy: 'Extrusion line 1', itemCode: 'RM-1003', qty: '25 kg', rawBatch: '—' },
  ],
]

// numberWithSpacesIntl in the original: spaced thousands
export const num = (n: number) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(n).replace(/ | /g, ' ')

export const pad = (n: number) => String(n).padStart(2, '0')
export const isoDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
/** helpers/time.ts style: DD.MM.YYYY */
export const dmy = (iso: string) => iso.split('-').reverse().join('.')
