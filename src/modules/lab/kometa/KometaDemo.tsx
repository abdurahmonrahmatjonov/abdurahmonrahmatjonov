'use client'

import {
  ArrowLeft,
  BarChart2,
  Box,
  ClipboardList,
  DollarSign,
  Minus,
  Package,
  Plus,
  Printer,
  RotateCcw,
  Scale,
  ScanLine,
  ShoppingCart,
  Tag,
  Trash2,
  TrendingDown,
  Users,
  Wallet,
} from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { MiniShell, type NavGroup } from '../shell/MiniShell'
import { ITEMS, LABEL_SIZES, PAYMENT_TYPES, SUPPLIERS, code128, markupOf, num, pluOf, type Item } from './data'

const NAV: NavGroup[] = [
  {
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: BarChart2 },
      { id: 'incoming', label: 'Incoming documents', icon: ShoppingCart, live: true },
      { id: 'returns', label: 'Product returns', icon: RotateCcw },
      { id: 'writeoffs', label: 'Write-offs', icon: TrendingDown },
      { id: 'cash', label: 'Cash desk', icon: Wallet },
      { id: 'products', label: 'Products', icon: ClipboardList },
      { id: 'scales', label: 'Scales', icon: Scale },
      { id: 'tags', label: 'Price tags', icon: Tag, live: true },
      { id: 'suppliers', label: 'Suppliers', icon: Users },
      { id: 'production', label: 'Production', icon: Package },
      { id: 'prices', label: 'Price updates', icon: DollarSign },
    ],
  },
]

type Line = { key: number; item: Item | null; qty: number; cost: number; markup: number; sale: number; expiry: string; lineTotal: number }
type TagRow = { item: Item; price: number; copies: number }

let key = 1
const emptyLine = (): Line => ({ key: key++, item: null, qty: 0, cost: 0, markup: 0, sale: 0, expiry: '2026-12-31', lineTotal: 0 })
const lineFor = (item: Item): Line => ({ key: key++, item, qty: 1, cost: item.cost, sale: item.sale, markup: markupOf(item.cost, item.sale), expiry: '2026-12-31', lineTotal: item.cost })

export function KometaDemo() {
  const [screen, setScreen] = useState('incoming')
  const [tags, setTags] = useState<TagRow[]>([{ item: ITEMS[0], price: ITEMS[0].sale, copies: 1 }, { item: ITEMS[6], price: ITEMS[6].sale, copies: 1 }])
  const [toast, setToast] = useState<string | null>(null)
  const t = useRef<number | undefined>(undefined)
  const flash = (s: string) => {
    setToast(s)
    window.clearTimeout(t.current)
    t.current = window.setTimeout(() => setToast(null), 2600)
  }

  return (
    <MiniShell
      theme="app-kometa"
      brand={
        <b className="km-logo">
          <span>K</span> Kometa
        </b>
      }
      groups={NAV}
      active={screen}
      onNav={setScreen}
      header={
        <>
          <span className="sp" />
          <button type="button" className="km-btn primary sm">
            + Add product
          </button>
          <button type="button" className="km-btn lime sm">
            + Add supplier
          </button>
          <span className="km-lang">🇺🇿 Uzbek ▾</span>
          <span className="km-av">A</span>
        </>
      }
      overlay={toast && <div className="km-toast" role="status">{toast}</div>}
    >
      {screen === 'incoming' ? (
        <Incoming
          flash={flash}
          onPrint={(lines) => {
            setTags(lines.map((l) => ({ item: l.item!, price: Math.round(l.sale), copies: Math.max(1, Math.round(l.qty)) })))
            setScreen('tags')
          }}
        />
      ) : (
        <PriceTags rows={tags} setRows={setTags} flash={flash} />
      )}
    </MiniShell>
  )
}

/* ---------------- Incoming document ---------------- */

function Incoming({ flash, onPrint }: { flash: (s: string) => void; onPrint: (lines: Line[]) => void }) {
  const [supplier, setSupplier] = useState('')
  const [payment, setPayment] = useState('')
  const [lines, setLines] = useState<Line[]>(() => [lineFor(ITEMS[0]), lineFor(ITEMS[3]), emptyLine()])
  const [scan, setScan] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState<'draft' | 'confirmed' | null>(null)

  const patch = (k: number, fn: (l: Line) => Line) => {
    setLines((ls) => ls.map((l) => (l.key === k ? fn(l) : l)))
    setSaved(null)
  }
  // the same field rules as Incoming/Add: which input drives which
  const edit = {
    qty: (l: Line, v: number): Line => ({ ...l, qty: v, lineTotal: v * l.cost }),
    cost: (l: Line, v: number): Line => ({ ...l, cost: v, markup: markupOf(v, l.sale), lineTotal: v * l.qty }),
    markup: (l: Line, v: number): Line => ({ ...l, markup: v, sale: l.cost * (1 + v / 100) }),
    sale: (l: Line, v: number): Line => ({ ...l, sale: v, markup: markupOf(l.cost, v) }),
    lineTotal: (l: Line, v: number): Line => {
      const cost = l.qty ? v / l.qty : l.cost
      return { ...l, lineTotal: v, cost, markup: markupOf(cost, l.sale) }
    },
  }

  const pick = (item: Item) => {
    setLines((ls) => {
      const i = ls.findIndex((l) => !l.item)
      const filled = lineFor(item)
      return i >= 0 ? ls.map((l, j) => (j === i ? { ...filled, key: l.key } : l)) : [...ls, filled]
    })
    setSaved(null)
  }
  const doScan = () => {
    const item = ITEMS.find((x) => x.barcode === scan.trim())
    if (!item) return flash('No product with this barcode')
    pick(item)
    setScan('')
  }

  const filled = lines.filter((l) => l.item)
  const totalCost = filled.reduce((s, l) => s + l.cost * l.qty, 0)
  const totalSale = filled.reduce((s, l) => s + l.sale * l.qty, 0)

  const save = (kind: 'draft' | 'confirmed') => {
    const bad = !supplier || !payment || filled.length === 0 || filled.some((l) => !l.cost || !l.sale || !l.qty || !l.markup)
    if (bad) return setError('Please fill all required fields')
    setError(null)
    setSaved(kind)
    flash(kind === 'draft' ? 'Saved as draft' : 'Document confirmed and saved')
  }

  return (
    <div className="km-page">
      <div className="km-top">
        <span className="km-back" aria-hidden>
          <ArrowLeft size={16} />
        </span>
        <div>
          <h3>Add incoming document</h3>
          <small>Add products and prices</small>
        </div>
        <div className="km-stat">
          <span>
            Products <b>{filled.length}</b>
          </span>
          <span>
            Total quantity <b>{num(filled.reduce((s, l) => s + l.qty, 0))}</b>
          </span>
        </div>
      </div>

      <section className="km-card">
        <b className="km-ct">Document info</b>
        <div className="km-grid3">
          <label>
            Supplier *
            <select value={supplier} onChange={(e) => setSupplier(e.target.value)} className={error && !supplier ? 'bad' : undefined}>
              <option value="">Select supplier</option>
              {SUPPLIERS.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label>
            Warehouse *
            <select defaultValue="01">
              <option value="01">01 · Main store</option>
            </select>
          </label>
          <label>
            Doc date *
            <input type="date" defaultValue="2026-12-17" />
          </label>
          <label>
            Payment type *
            <select value={payment} onChange={(e) => setPayment(e.target.value)} className={error && !payment ? 'bad' : undefined}>
              <option value="">Select</option>
              {PAYMENT_TYPES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label>
            Salesperson *
            <select defaultValue="a">
              <option value="a">Demo Manager</option>
            </select>
          </label>
          <label>
            Doc number
            <input placeholder="Supplier's invoice number" />
          </label>
        </div>
      </section>

      <section className="km-card km-scan">
        <span className="km-scanbox">
          <ScanLine size={16} aria-hidden />
          <input
            list="km-barcodes"
            value={scan}
            onChange={(e) => setScan(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && doScan()}
            placeholder="Scan barcode"
            aria-label="Scan barcode"
          />
          <datalist id="km-barcodes">
            {ITEMS.map((i) => (
              <option key={i.code} value={i.barcode}>
                {i.name}
              </option>
            ))}
          </datalist>
        </span>
        <button type="button" className="km-btn primary" onClick={doScan}>
          Scan
        </button>
        <small>Scan the barcode and press Enter. Add missing items with “+”.</small>
      </section>

      <section className="km-card">
        <div className="km-row sb">
          <b className="km-ct">
            <Box size={16} aria-hidden /> Products list
          </b>
          <span className="km-row">
            <small className="km-muted">Markup for all products</small>
            {[10, 20, 30, 50].map((m) => (
              <button key={m} type="button" className="km-btn outline sm" onClick={() => setLines((ls) => ls.map((l) => (l.item ? { ...l, markup: m, sale: l.cost * (1 + m / 100) } : l)))}>
                {m}%
              </button>
            ))}
          </span>
        </div>
        <div className="km-scroll">
          <table className="km-table">
            <thead>
              <tr>
                <th>№</th>
                <th>Barcode</th>
                <th>Product</th>
                <th>On hand</th>
                <th>Quantity</th>
                <th>UoM</th>
                <th>Last purchase price</th>
                <th>Cost price</th>
                <th>Markup %</th>
                <th>Sale price</th>
                <th>Expiry date</th>
                <th>Line total cost</th>
                <th>Line total sale</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {lines.map((l, i) => (
                <tr key={l.key}>
                  <td>{i + 1}</td>
                  <td className="mono">{l.item?.barcode ?? '—'}</td>
                  <td>
                    <select
                      value={l.item?.code ?? ''}
                      aria-label="Product"
                      onChange={(e) => {
                        const it = ITEMS.find((x) => x.code === e.target.value)
                        if (it) patch(l.key, () => ({ ...lineFor(it), key: l.key }))
                      }}
                    >
                      <option value="">Select product</option>
                      {ITEMS.map((it) => (
                        <option key={it.code} value={it.code}>
                          {it.name}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>{l.item ? <span className="km-tag">{l.item.onHand}</span> : '—'}</td>
                  <NumCell value={l.qty} disabled={!l.item} label="Quantity" onChange={(v) => patch(l.key, (x) => edit.qty(x, v))} />
                  <td>{l.item?.uom ?? ''}</td>
                  <td className="num">{l.item ? num(l.item.cost) : ''}</td>
                  <NumCell value={l.cost} disabled={!l.item} label="Cost price" onChange={(v) => patch(l.key, (x) => edit.cost(x, v))} />
                  <NumCell value={l.markup} disabled={!l.item} label="Markup %" bad={!!l.item && !l.markup && !!error} onChange={(v) => patch(l.key, (x) => edit.markup(x, v))} />
                  <NumCell value={l.sale} disabled={!l.item} label="Sale price" onChange={(v) => patch(l.key, (x) => edit.sale(x, v))} />
                  <td>
                    <input type="date" value={l.expiry} disabled={!l.item} onChange={(e) => patch(l.key, (x) => ({ ...x, expiry: e.target.value }))} aria-label="Expiry date" />
                  </td>
                  <NumCell value={l.lineTotal} disabled={!l.item} label="Line total cost" onChange={(v) => patch(l.key, (x) => edit.lineTotal(x, v))} />
                  <td>{l.item ? <span className="km-tag green">{num(l.qty * l.sale)}</span> : ''}</td>
                  <td>
                    {lines.length > 1 && (
                      <button type="button" className="km-icon" aria-label="Remove row" onClick={() => setLines((ls) => ls.filter((x) => x.key !== l.key))}>
                        <Trash2 size={14} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button type="button" className="km-btn outline" onClick={() => setLines((ls) => [...ls, emptyLine()])}>
          <Plus size={14} aria-hidden /> Add row
        </button>
        <div className="km-totals">
          <span>
            Total products <b>{filled.length}</b>
          </span>
          <span>
            Total cost <b className="c">{num(totalCost)}</b>
          </span>
          <span>
            Total sale <b className="s">{num(totalSale)}</b>
          </span>
          <span>
            Total profit{' '}
            <b className="p">
              {totalSale - totalCost > 0 ? '+ ' : ''}
              {num(totalSale - totalCost)}
            </b>
          </span>
        </div>
      </section>

      {error && (
        <p className="km-error" role="alert">
          {error}
        </p>
      )}
      <section className="km-card km-row sb">
        <button type="button" className="km-btn" onClick={() => save('draft')}>
          Save as draft
        </button>
        <span className="km-row">
          {saved === 'confirmed' && (
            <button type="button" className="km-btn lime" onClick={() => onPrint(filled)}>
              <Printer size={14} aria-hidden /> Print price tags
            </button>
          )}
          <button type="button" className="km-btn primary" onClick={() => save('confirmed')}>
            Confirm and save
          </button>
        </span>
      </section>
    </div>
  )
}

function NumCell({ value, onChange, disabled, label, bad }: { value: number; onChange: (v: number) => void; disabled?: boolean; label: string; bad?: boolean }) {
  const [draft, setDraft] = useState<string | null>(null)
  const shown = draft ?? (value ? num(Math.round(value * 1000) / 1000) : '')
  return (
    <td>
      <input
        className={`num${bad ? ' bad' : ''}`}
        inputMode="decimal"
        aria-label={label}
        disabled={disabled}
        value={shown}
        onFocus={() => setDraft(value ? String(Math.round(value * 1000) / 1000) : '')}
        onChange={(e) => {
          setDraft(e.target.value)
          const v = Number(e.target.value.replace(/\s/g, '').replace(',', '.'))
          if (Number.isFinite(v)) onChange(v)
        }}
        onBlur={() => setDraft(null)}
      />
    </td>
  )
}

/* ---------------- Price tags ---------------- */

function PriceTags({ rows, setRows, flash }: { rows: TagRow[]; setRows: (fn: (r: TagRow[]) => TagRow[]) => void; flash: (s: string) => void }) {
  const [size, setSize] = useState('80x50')
  const [format, setFormat] = useState<'single' | 'a4'>('single')
  const [q, setQ] = useState('')
  const label = LABEL_SIZES.find((l) => l.id === size)!
  const found = q.trim() ? ITEMS.filter((i) => `${i.name} ${i.barcode}`.toLowerCase().includes(q.toLowerCase())).slice(0, 5) : []
  const add = (item: Item) => {
    setRows((r) => (r.some((x) => x.item.code === item.code) ? r : [...r, { item, price: item.sale, copies: 1 }]))
    setQ('')
  }
  const count = rows.reduce((s, r) => s + r.copies, 0)

  return (
    <div className="km-page">
      <section className="km-card km-row sb">
        <div>
          <h3 className="km-green">Price tags</h3>
          <small className="km-muted">Print by barcode</small>
        </div>
        <button type="button" className="km-btn primary" disabled={!rows.length} onClick={() => flash(`${count} labels sent to the printer (${label.w}×${label.h} mm, ${format === 'a4' ? 'A4 sheet' : 'one per label'})`)}>
          <Printer size={15} aria-hidden /> Print
        </button>
      </section>
      <section className="km-card km-search">
        <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && found[0] && add(found[0])} placeholder="Search by name or barcode" aria-label="Search by name or barcode" />
        {found.length > 0 && (
          <div className="km-found">
            {found.map((i) => (
              <button key={i.code} type="button" onClick={() => add(i)}>
                {i.name} <span className="km-tag blue">{i.barcode}</span>
              </button>
            ))}
          </div>
        )}
      </section>
      <div className="km-tagsgrid">
        <section className="km-card">
          <b className="km-ct">Settings</b>
          <label>
            Print format
            <select value={format} onChange={(e) => setFormat(e.target.value as 'single' | 'a4')}>
              <option value="single">Single (one per label)</option>
              <option value="a4">A4 (on one sheet)</option>
            </select>
          </label>
          <label>
            Label size
            <select value={size} onChange={(e) => setSize(e.target.value)}>
              {LABEL_SIZES.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.label}
                </option>
              ))}
            </select>
          </label>
        </section>
        <section className="km-card">
          <div className="km-row sb">
            <b className="km-ct">Print list</b>
            <span className="km-pill">{count} items</span>
          </div>
          {rows.length === 0 && <p className="km-empty">List is empty</p>}
          {rows.map((r) => (
            <div key={r.item.code} className="km-prow">
              <div className="km-pinfo">
                <b>{r.item.name}</b>
                <small className="mono">{r.item.barcode}</small>
                <small>{num(r.price)} so&apos;m</small>
                <span className="km-row">
                  <button type="button" className="km-icon" aria-label="Fewer copies" onClick={() => setRows((rs) => rs.map((x) => (x === r ? { ...x, copies: Math.max(1, x.copies - 1) } : x)))}>
                    <Minus size={13} />
                  </button>
                  <b>{r.copies}</b>
                  <button type="button" className="km-icon" aria-label="More copies" onClick={() => setRows((rs) => rs.map((x) => (x === r ? { ...x, copies: x.copies + 1 } : x)))}>
                    <Plus size={13} />
                  </button>
                  <button type="button" className="km-icon red" aria-label="Remove" onClick={() => setRows((rs) => rs.filter((x) => x !== r))}>
                    <Trash2 size={13} />
                  </button>
                </span>
              </div>
              <PriceLabel row={r} w={label.w} h={label.h} />
            </div>
          ))}
        </section>
      </div>
    </div>
  )
}

/** the "bold" design: green band, big price, name, CODE128 barcode, PLU for weighed goods */
function PriceLabel({ row, w, h }: { row: TagRow; w: number; h: number }) {
  const scale = Math.min(220 / w, 150 / h)
  const W = w * scale
  const H = h * scale
  const small = w <= 35
  const price = row.price.toLocaleString('ru-RU').replace(/ /g, ' ')
  const fs = H * 0.2 * (price.length > 5 ? Math.max(0.6, 5 / price.length + 0.15) : 1)
  const bars = useMemo(() => code128(row.item.barcode), [row.item.barcode])
  const total = bars.reduce((s, b) => s + b, 0)
  const plu = pluOf(row.item.barcode)
  let x = 0
  return (
    <div className="km-label" style={{ width: W, height: H }} aria-label={`Price tag preview for ${row.item.name}`}>
      {!small && <div className="km-band">Kometa</div>}
      <div className="km-price" style={{ fontSize: fs, height: small ? '45%' : '40%' }}>
        {price}
      </div>
      <div className="km-name" style={{ fontSize: Math.max(7, H * 0.075) }}>
        {row.item.name}
      </div>
      <div className="km-bar">
        <svg viewBox={`0 0 ${total} 40`} preserveAspectRatio="none" aria-hidden>
          {bars.map((b, i) => {
            const r = i % 2 === 0 ? <rect key={i} x={x} y={0} width={b} height={40} /> : null
            x += b
            return r
          })}
        </svg>
        {!small && <small>{row.item.barcode}</small>}
        {plu && <em>PLU: {plu}</em>}
      </div>
    </div>
  )
}
