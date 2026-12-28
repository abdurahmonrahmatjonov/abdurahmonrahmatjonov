// Shapes follow asil-baraka (Order Picking, Returns Draft Weighing). Clients, items and weights are made up.

export type Tare = { id: string; name: string; kg: number }
export const TARES: Tare[] = [
  { id: 'crate', name: 'Plastic crate', kg: 1.8 },
  { id: 'box', name: 'Cardboard box', kg: 0.45 },
  { id: 'tray', name: 'Tray', kg: 0.25 },
  { id: 'film', name: 'Film / bag', kg: 0.02 },
  { id: 'pallet', name: 'Pallet', kg: 20 },
]

/** kg: weighed by kg · pack: sold in packs of kgPerUnit, weighed and counted · pcs: counted only */
export type LineKind = 'kg' | 'pack' | 'pcs'
export type Line = { code: string; name: string; plan: number; kind: LineKind; kgPerUnit?: number; packedKg?: number }

export type Status = 'Waiting' | 'Packing' | 'Packed'
export type Order = { doc: number; client: string; shipDate: string; expeditor: string; store: string; group: string; status: Status; lines: Line[] }

export const ORDERS: Order[] = [
  {
    doc: 30412,
    client: 'Demo Market #4',
    shipDate: '17.12.2026',
    expeditor: 'Expeditor A',
    store: 'Main cold store',
    group: 'Retail chain',
    status: 'Waiting',
    lines: [
      { code: 'MT-101', name: 'Beef tenderloin, chilled', plan: 12, kind: 'kg' },
      { code: 'MT-204', name: 'Minced beef 0.8 kg pack', plan: 8, kind: 'pack', kgPerUnit: 0.8 },
      { code: 'MT-315', name: 'Beef sausages 0.5 kg', plan: 6, kind: 'pcs' },
      { code: 'MT-122', name: 'Lamb ribs', plan: 7.5, kind: 'kg' },
    ],
  },
  {
    doc: 30415,
    client: 'Sample Wholesale',
    shipDate: '17.12.2026',
    expeditor: 'Expeditor B',
    store: 'Main cold store',
    group: 'Wholesale',
    status: 'Packing',
    lines: [
      { code: 'MT-110', name: 'Beef shoulder', plan: 40, kind: 'kg', packedKg: 40.35 },
      { code: 'MT-122', name: 'Lamb ribs', plan: 25, kind: 'kg' },
    ],
  },
  {
    doc: 30409,
    client: 'Test Restaurant',
    shipDate: '16.12.2026',
    expeditor: 'Expeditor A',
    store: 'Delicacy store',
    group: 'Sales dept',
    status: 'Packed',
    lines: [{ code: 'DL-020', name: 'Smoked beef (delicacy)', plan: 3, kind: 'kg', packedKg: 3.02 }],
  },
]

export type ReturnLine = Line & { returned: number }
export type ReturnDraft = { doc: number; client: string; date: string; store: string; expeditor: string; lines: ReturnLine[] }

export const RETURN_DRAFT: ReturnDraft = {
  doc: 7781,
  client: 'Demo Market #2',
  date: '16.12.2026',
  store: 'Returns store',
  expeditor: 'Expeditor B',
  lines: [
    { code: 'MT-101', name: 'Beef tenderloin, chilled', plan: 4, returned: 4, kind: 'kg' },
    { code: 'MT-204', name: 'Minced beef 0.5 kg pack', plan: 3, returned: 3, kind: 'pack', kgPerUnit: 0.5 },
    { code: 'MT-315', name: 'Beef sausages 0.5 kg', plan: 5, returned: 5, kind: 'pcs' },
    { code: 'DL-020', name: 'Smoked beef (delicacy)', plan: 1.5, returned: 1.5, kind: 'kg' },
  ],
}

export const r3 = (n: number) => Math.round(n * 1000) / 1000
export const kg = (n: number) => r3(n).toLocaleString('en-US', { maximumFractionDigits: 3 })
