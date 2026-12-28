'use client'

import { Bell, Box, Calculator, Copy, Factory, FileBarChart, HandCoins, Landmark, Maximize, Minus, Phone, Plus, RefreshCcw, ShoppingCart, Tags, User, UsersRound, Warehouse } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { MiniShell, Overlay, type NavGroup } from '../shell/MiniShell'
import {
  BOARD,
  CLIENTS,
  COLUMNS,
  GLASS,
  PACKAGES,
  SERVICES,
  SERVICE_TABS,
  cardStatus,
  completedAmount,
  kvm,
  perimeter,
  rowTotals,
  serviceCost,
  uzs,
  type Card,
  type Row,
  type Shape,
} from './data'

const NAV: NavGroup[] = [
  {
    items: [
      { id: 'warehouse', label: 'Warehouse', icon: Warehouse },
      { id: 'order', label: 'Sales dept', icon: ShoppingCart, live: true },
      { id: 'production', label: 'Production', icon: Factory, live: true },
      { id: 'debts', label: 'Debts', icon: HandCoins },
      { id: 'accounting', label: 'Accounting', icon: Landmark },
      { id: 'reports', label: 'Reports', icon: FileBarChart },
      { id: 'hr', label: 'HR', icon: UsersRound },
      { id: 'pricing', label: 'Pricing', icon: Tags },
    ],
  },
]

const STATUS_LABEL = { broken: 'Broken glass', process: 'In process', done: 'Completed', future: 'Not started', today: 'Due today', over: 'Overdue' }

export function GlassDemo() {
  const [screen, setScreen] = useState('order')
  const [board, setBoard] = useState<Card[]>(BOARD)
  const [toast, setToast] = useState<string | null>(null)
  const t = useRef<number | undefined>(undefined)
  const flash = (s: string) => {
    setToast(s)
    window.clearTimeout(t.current)
    t.current = window.setTimeout(() => setToast(null), 2800)
  }

  return (
    <MiniShell
      theme="app-glass"
      brand={
        <b className="gl-logo">
          <span>◇</span> SILVER GLASS
        </b>
      }
      groups={NAV}
      active={screen}
      onNav={setScreen}
      header={
        <>
          <span className="sp" />
          <span className="gl-lang">🇺🇿 UZB ▾</span>
          <span className="gl-bell">
            <Bell size={18} />
            <i>0</i>
          </span>
          <span className="gl-av">A</span>
          <span className="gl-user">Admin</span>
        </>
      }
      overlay={toast && <div className="gl-toast" role="status">{toast}</div>}
    >
      {screen === 'order' ? (
        <SalesOrder
          onCreate={(card) => {
            setBoard((b) => [card, ...b])
            flash(`Order №${card.doc} created and sent to Cutting`)
            setScreen('production')
          }}
        />
      ) : (
        <Production board={board} setBoard={setBoard} />
      )}
    </MiniShell>
  )
}

/* ---------------- Create sales order ---------------- */

let rowKey = 1
const newRow = (): Row => ({ key: rowKey++, glass: 'G-6CL', width: 0, height: 0, qty: 1, services: [] })

function SalesOrder({ onCreate }: { onCreate: (c: Card) => void }) {
  const [client, setClient] = useState('')
  const [rows, setRows] = useState<Row[]>(() => [{ ...newRow(), width: 1200, height: 800, qty: 3, services: [{ code: 'S-EDGE', qty: 1 }, { code: 'S-TEMP', qty: 1 }] }])
  const [koef, setKoef] = useState(1)
  const [days, setDays] = useState(3)
  const [total, setTotal] = useState<number | null>(null)
  const [comment, setComment] = useState('')
  const [svcFor, setSvcFor] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  const sums = rows.map((r) => rowTotals(r, koef))
  const minimum = sums.reduce((s, x) => s + x.total, 0)
  const totalM2 = rows.reduce((s, r) => s + kvm(r) * r.qty, 0)
  const totalPerim = rows.reduce((s, r) => s + perimeter(r) * r.qty, 0)
  const price = total ?? minimum
  const debt = CLIENTS.find((c) => c.code === client)?.debt

  const update = (key: number, patch: Partial<Row>) => {
    setRows((prev) => prev.map((r) => (r.key === key ? { ...r, ...patch } : r)))
    setTotal(null)
  }

  const create = () => {
    if (!client) return setError('Select a client')
    if (rows.some((r) => !r.width || !r.height || !r.qty)) return setError('Every line needs width, length and quantity')
    if (price < minimum - 0.5) return setError(`Document total must be at least ${uzs(minimum)}`)
    setError(null)
    const first = rows[0]
    const doc = 10240 + Math.floor(Math.random() * 50)
    onCreate({
      doc,
      service: 'Cutting',
      serviceType: 'Key services',
      client: CLIENTS.find((c) => c.code === client)!.name,
      manager: 'Admin',
      product: GLASS.find((g) => g.code === first.glass)!.name,
      width: first.width,
      height: first.height,
      unit: 'м2',
      due: 'future',
      pieces: Array.from({ length: Math.min(first.qty, 6) }, (_, i) => ({ serial: `${doc}-${String(i + 1).padStart(2, '0')}`, state: i === 0 ? 'process' : 'waiting', timer: 1, left: 25 + i * 5 })),
    })
  }

  return (
    <div className="gl-order">
      <div className="gl-fields">
        <label>
          Client
          <span className="gl-inline">
            <select value={client} onChange={(e) => setClient(e.target.value)}>
              <option value="">Select a client</option>
              {CLIENTS.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name}
                </option>
              ))}
            </select>
            <button type="button" className="gl-sq" aria-label="Add client">
              <Plus size={14} />
            </button>
          </span>
        </label>
        <label>
          Currency
          <input value="UZS" disabled />
        </label>
        <label>
          Client's total debt
          <input value={debt === undefined ? '' : `${uzs(debt)} USD`} disabled />
        </label>
      </div>

      <div className="gl-scroll">
        <table className="gl-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Width (mm)</th>
              <th>Length (mm)</th>
              <th>Qty</th>
              <th>m²</th>
              <th>Price per m²</th>
              <th>Services</th>
              <th>Total sale price</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => {
              const g = GLASS.find((x) => x.code === r.glass)!
              return (
                <tr key={r.key}>
                  <td>
                    <select value={r.glass} onChange={(e) => update(r.key, { glass: e.target.value })} aria-label="Product">
                      {GLASS.map((x) => (
                        <option key={x.code} value={x.code}>
                          {x.name}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <input type="number" min={0} value={r.width || ''} onChange={(e) => update(r.key, { width: Number(e.target.value) })} aria-label="Width in mm" />
                  </td>
                  <td>
                    <input type="number" min={0} value={r.height || ''} onChange={(e) => update(r.key, { height: Number(e.target.value) })} aria-label="Length in mm" />
                  </td>
                  <td>
                    <input type="number" min={1} value={r.qty} onChange={(e) => update(r.key, { qty: Math.max(1, Number(e.target.value)) })} aria-label="Quantity" />
                  </td>
                  <td className="num">{(kvm(r) * r.qty).toFixed(3)}</td>
                  <td className="num">{uzs(g.pricePerM2)}</td>
                  <td>
                    <button type="button" className="gl-svc" disabled={!r.width || !r.height} onClick={() => setSvcFor(r.key)}>
                      {r.services.length && r.width && r.height ? uzs(sums[i].services) : 'Services'}
                      {r.services.length > 0 && <small>{r.services.length}</small>}
                    </button>
                  </td>
                  <td className="num b">{uzs(sums[i].total)}</td>
                  <td>
                    <span className="gl-acts">
                      <button type="button" aria-label="Add line" onClick={() => setRows((p) => [...p.slice(0, i + 1), newRow(), ...p.slice(i + 1)])}>
                        <Plus size={13} />
                      </button>
                      <button type="button" aria-label="Copy line" onClick={() => setRows((p) => [...p.slice(0, i + 1), { ...r, key: rowKey++ }, ...p.slice(i + 1)])}>
                        <Copy size={13} />
                      </button>
                      <button type="button" aria-label="Remove line" disabled={rows.length === 1} onClick={() => setRows((p) => p.filter((x) => x.key !== r.key))}>
                        <Minus size={13} />
                      </button>
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>

        <table className="gl-table summary">
          <thead>
            <tr>
              <th>Product</th>
              <th>m²</th>
              <th>Qty in warehouse</th>
              <th>Actions</th>
              <th>Total sale price</th>
              <th>
                Coefficient{' '}
                <input type="number" step={0.05} min={0.5} value={koef} onChange={(e) => setKoef(Math.max(0.05, Number(e.target.value)))} aria-label="Coefficient (admin only)" />
              </th>
            </tr>
          </thead>
          <tbody>
            {GLASS.filter((g) => rows.some((r) => r.glass === g.code)).map((g) => {
              const its = rows.filter((r) => r.glass === g.code)
              return (
                <tr key={g.code}>
                  <td>{g.name}</td>
                  <td className="num">{its.reduce((s, r) => s + kvm(r) * r.qty, 0).toFixed(3)}</td>
                  <td className="num">{g.inStock}</td>
                  <td>{g.inStock <= 0 && <span className="gl-tag red">Item not in warehouse</span>}</td>
                  <td className="num">{uzs(its.reduce((s, r) => s + rowTotals(r, koef).total, 0))}</td>
                  <td className="num">×{koef}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="gl-sumcard">
        <div className="gl-grid">
          <label>
            Deadline (days)
            <input type="number" min={1} value={days} onChange={(e) => setDays(Number(e.target.value))} />
          </label>
          <span />
          <label>
            Minimum amount
            <input value={uzs(minimum)} disabled />
          </label>
          <label>
            Total m²
            <input value={totalM2.toFixed(3)} disabled />
          </label>
          <label>
            Total perimeter (m)
            <input value={totalPerim.toFixed(2)} disabled />
          </label>
          <label>
            Total price
            <span className="gl-inline">
              <input inputMode="numeric" value={uzs(price)} onChange={(e) => setTotal(Number(e.target.value.replace(/\D/g, '')) || 0)} />
              <em>UZS</em>
            </span>
          </label>
        </div>
        <label className="gl-comment">
          Comments
          <textarea rows={6} value={comment} onChange={(e) => setComment(e.target.value)} />
        </label>
      </div>
      {error && (
        <p className="gl-error" role="alert">
          {error}
        </p>
      )}
      <div className="gl-actions">
        <button type="button" className="gl-btn red" onClick={() => setRows([newRow()])}>
          Back
        </button>
        <button type="button" className="gl-btn primary" onClick={create}>
          Create
        </button>
      </div>

      {svcFor !== null && (
        <Overlay>
          <ServicesModal
            row={rows.find((r) => r.key === svcFor)!}
            onClose={() => setSvcFor(null)}
            onSave={(services) => {
              update(svcFor, { services })
              setSvcFor(null)
            }}
          />
        </Overlay>
      )}
    </div>
  )
}

function ShapeIcon({ shape }: { shape: Shape }) {
  return (
    <svg width="26" height="20" viewBox="0 0 26 20" aria-hidden>
      {shape === 'rect' && <rect x="3" y="3" width="20" height="14" fill="#cfe8f3" stroke="#0A4D68" />}
      {shape === 'circle' && <circle cx="13" cy="10" r="8" fill="#cfe8f3" stroke="#0A4D68" />}
      {shape === 'rhombus' && <path d="M13 2 L23 10 L13 18 L3 10 Z" fill="#cfe8f3" stroke="#0A4D68" />}
      {shape === 'hole' && (
        <>
          <rect x="3" y="3" width="20" height="14" fill="#cfe8f3" stroke="#0A4D68" />
          <circle cx="13" cy="10" r="3" fill="#fff" stroke="#0A4D68" />
        </>
      )}
    </svg>
  )
}

function ServicesModal({ row, onClose, onSave }: { row: Row; onClose: () => void; onSave: (s: Row['services']) => void }) {
  const [tab, setTab] = useState(SERVICE_TABS[0])
  const [sel, setSel] = useState<Row['services']>(row.services)
  const toggle = (code: string) => setSel((s) => (s.some((x) => x.code === code) ? s.filter((x) => x.code !== code) : [...s, { code, qty: 1 }]))
  const preview = { ...row, services: sel }
  return (
    <div className="gl-modal" role="dialog" aria-modal="true" aria-label="Services">
      <div className="gl-dialog">
        <b className="gl-mtitle">Services</b>
        <p className="gl-muted">
          {GLASS.find((g) => g.code === row.glass)?.name} · {row.width}×{row.height} mm · {row.qty} pcs · {(kvm(row) * row.qty).toFixed(3)} m² · perimeter {(perimeter(row) * row.qty).toFixed(2)} m
        </p>
        <div className="gl-tabs">
          {SERVICE_TABS.map((t) => (
            <button key={t} type="button" className={t === tab ? 'on' : undefined} onClick={() => setTab(t)}>
              {t}
            </button>
          ))}
        </div>
        <p className="gl-pk">
          Choose a services package:{' '}
          {PACKAGES.map((p) => (
            <button key={p.name} type="button" onClick={() => setSel(p.codes.map((code) => ({ code, qty: 1 })))}>
              {p.name}
            </button>
          ))}
        </p>
        <table className="gl-table">
          <thead>
            <tr>
              <th />
              <th>Service</th>
              <th>Price per unit</th>
              <th>Unit</th>
              <th>Qty</th>
              <th>Cost</th>
              <th>Select</th>
            </tr>
          </thead>
          <tbody>
            {SERVICES.filter((s) => s.tab === tab).map((s) => {
              const cur = sel.find((x) => x.code === s.code)
              return (
                <tr key={s.code}>
                  <td>
                    <ShapeIcon shape={s.shape} />
                  </td>
                  <td>{s.name}</td>
                  <td className="num">{uzs(s.price)}</td>
                  <td>{s.unit}</td>
                  <td>
                    {s.unit === 'шт' ? (
                      <input type="number" min={1} value={cur?.qty ?? 1} disabled={!cur} onChange={(e) => setSel((arr) => arr.map((x) => (x.code === s.code ? { ...x, qty: Math.max(1, Number(e.target.value)) } : x)))} aria-label={`${s.name} quantity`} />
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="num">{cur ? uzs(serviceCost(row, s, cur.qty, cur.param)) : '—'}</td>
                  <td>
                    <input type="checkbox" checked={!!cur} onChange={() => toggle(s.code)} aria-label={`Select ${s.name}`} />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <div className="gl-row">
          <span className="gl-muted">
            Line total with services: <b>{uzs(rowTotals(preview).total)} UZS</b>
          </span>
          <button type="button" className="gl-btn red" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="gl-btn primary" onClick={() => onSave(sel)}>
            Save
          </button>
        </div>
      </div>
    </div>
  )
}

/* ---------------- Production dashboard ---------------- */

type StatusFilter = keyof typeof STATUS_LABEL | 'all'

function Production({ board, setBoard }: { board: Card[]; setBoard: (fn: (b: Card[]) => Card[]) => void }) {
  const [filter, setFilter] = useState<StatusFilter>('all')
  const [doc, setDoc] = useState('')
  const [detail, setDetail] = useState<number | null>(null)

  // the shop floor keeps working: timers count down, pieces finish, the next one starts
  useEffect(() => {
    const id = window.setInterval(() => {
      setBoard((b) =>
        b.map((c) => {
          let started = false
          const pieces = c.pieces.map((p) => {
            if (p.state !== 'process') return p
            const left = p.left - 6
            if (left > 0) return { ...p, left }
            started = true
            return { ...p, state: 'done' as const, left: 0 }
          })
          if (started) {
            const next = pieces.findIndex((p) => p.state === 'waiting')
            if (next >= 0) pieces[next] = { ...pieces[next], state: 'process', left: pieces[next].timer * 60 }
          }
          return started || pieces.some((p, i) => p !== c.pieces[i]) ? { ...c, pieces } : c
        }),
      )
    }, 1000)
    return () => window.clearInterval(id)
  }, [setBoard])

  const shown = board.filter((c) => (filter === 'all' || cardStatus(c) === filter) && String(c.doc).includes(doc))
  const open = board.find((c) => c.doc === detail)

  return (
    <div className="gl-prod">
      <h3>Dashboard</h3>
      <div className="gl-pfilters">
        <select aria-label="Branch" defaultValue="all">
          <option value="all">All branches</option>
        </select>
        <input value={doc} onChange={(e) => setDoc(e.target.value)} placeholder="Document number" aria-label="Document number" />
        <select aria-label="Worker" defaultValue="">
          <option value="">Worker</option>
        </select>
        <select aria-label="Service type" defaultValue="">
          <option value="">Service type</option>
        </select>
      </div>
      <div className="gl-legend">
        {(Object.keys(STATUS_LABEL) as (keyof typeof STATUS_LABEL)[]).map((k) => (
          <button key={k} type="button" className={filter === k ? 'on' : undefined} onClick={() => setFilter(filter === k ? 'all' : k)}>
            <i className={`st-${k}`} /> {STATUS_LABEL[k]}
          </button>
        ))}
        <button type="button" onClick={() => setFilter('all')}>
          <i className="st-clear" /> Clear all
        </button>
        <span className="sp" />
        <span className="gl-auto">
          <RefreshCcw size={13} aria-hidden /> Live · updates every second
        </span>
      </div>
      <div className="gl-cols">
        {COLUMNS.map((col) => (
          <section key={col} className="gl-col" aria-label={col}>
            <header>{col}</header>
            {shown
              .filter((c) => c.service === col)
              .map((c) => {
                const st = cardStatus(c)
                const n = (s: string) => c.pieces.filter((p) => p.state === s).length
                return (
                  <article key={c.doc} className={`gl-pc st-${st}`}>
                    <div className="gl-row sb">
                      <span>
                        Document number : <b>{c.doc}</b>
                      </span>
                      <i className={`dot st-${st}`} title={STATUS_LABEL[st]} />
                    </div>
                    <div className="gl-pills">
                      <span>{c.service}</span>
                      <span>{c.serviceType}</span>
                    </div>
                    <p>
                      <User size={13} aria-hidden /> Client : {c.client}
                    </p>
                    <p>
                      <Phone size={13} aria-hidden /> Phone : +998 00 000 00 00
                    </p>
                    <p>
                      <User size={13} aria-hidden /> Manager : {c.manager}
                    </p>
                    <p>
                      <Box size={13} aria-hidden /> Product : {c.product}
                    </p>
                    <p>
                      <Maximize size={13} aria-hidden /> Size :{' '}
                      <b>
                        {c.width}x{c.height} - {c.pieces.length} pcs
                      </b>
                    </p>
                    <div className="gl-nums">
                      <span className="gray">
                        Total <b>{c.pieces.length}</b>
                      </span>
                      <span className="green">
                        Completed <b>{n('done')}</b>
                      </span>
                      <span className="blue">
                        In process <b>{n('process')}</b>
                      </span>
                      <span className="yellow">
                        Not started <b>{n('waiting')}</b>
                      </span>
                      <span className="orange">
                        Broken <b>{n('broken')}</b>
                      </span>
                    </div>
                    <div className="gl-done">
                      {completedAmount(c).toFixed(c.unit === 'шт' ? 0 : 2)} {c.unit} Completed
                    </div>
                    <button type="button" className="gl-more" onClick={() => setDetail(c.doc)}>
                      View details
                    </button>
                  </article>
                )
              })}
          </section>
        ))}
      </div>

      {open && (
        <Overlay>
          <div className="gl-modal" role="dialog" aria-modal="true" aria-label={`Service ${open.service}`}>
            <div className="gl-dialog">
              <div className="gl-row sb">
                <b className="gl-mtitle">Service : {open.service}</b>
                <button type="button" className="gl-btn" onClick={() => setDetail(null)}>
                  Close
                </button>
              </div>
              <PiecesTable card={open} />
            </div>
          </div>
        </Overlay>
      )}
    </div>
  )
}

function PiecesTable({ card }: { card: Card }) {
  const sorted = useMemo(() => [...card.pieces].sort((a, b) => Number(b.state === 'process') - Number(a.state === 'process')), [card])
  const tag = { process: ['blue', 'In process'], done: ['green', 'Completed'], broken: ['orange', 'Broken'], waiting: ['yellow', 'Not started'] } as const
  return (
    <table className="gl-table">
      <thead>
        <tr>
          <th>Serial number</th>
          <th>Product name</th>
          <th>Size</th>
          <th>Status</th>
          <th>Timer</th>
        </tr>
      </thead>
      <tbody>
        {sorted.map((p) => (
          <tr key={p.serial}>
            <td>
              <Barcode value={p.serial} />
            </td>
            <td>{card.product}</td>
            <td>
              {card.width} x {card.height}
            </td>
            <td>
              <span className={`gl-tag ${tag[p.state][0]}`}>{tag[p.state][1]}</span>
            </td>
            <td className="num">{p.state === 'process' ? `${Math.floor(p.left / 60)}:${String(p.left % 60).padStart(2, '0')}` : '—'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

// A small CODE128-looking barcode (the real app renders it with JsBarcode)
function Barcode({ value }: { value: string }) {
  const bars = useMemo(() => {
    let x = 0
    const out: { x: number; w: number }[] = []
    for (const ch of value + value) {
      const c = ch.charCodeAt(0)
      for (let b = 0; b < 3; b++) {
        const w = ((c >> b) & 1) + 1
        out.push({ x, w })
        x += w + 1 + ((c >> (b + 3)) & 1)
      }
    }
    return { out, width: x }
  }, [value])
  return (
    <span className="gl-barcode">
      <svg width={bars.width} height="22" viewBox={`0 0 ${bars.width} 22`} aria-hidden>
        {bars.out.map((b, i) => (
          <rect key={i} x={b.x} y="0" width={b.w} height="22" fill="#000" />
        ))}
      </svg>
      <small>{value}</small>
    </span>
  )
}
