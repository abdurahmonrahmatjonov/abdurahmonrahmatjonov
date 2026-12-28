'use client'

import { ArrowLeft, ArrowLeftRight, Check, ChevronDown, ClipboardList, FileText, Minus, Moon, Package, PackageCheck, Plus, RotateCcw, Scale, Truck, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { MiniShell, Overlay, type NavGroup } from '../shell/MiniShell'
import { ORDERS, RETURN_DRAFT, TARES, kg, r3, type Line, type Order, type ReturnLine, type Status } from './data'

const NAV: NavGroup[] = [
  {
    items: [
      { id: 'picking', label: 'Order picking', icon: Package, live: true },
      { id: 'shipments', label: 'Shipments', icon: Truck },
      { id: 'reports', label: 'Reports', icon: ClipboardList },
      { id: 'returns', label: 'Returns drafts', icon: RotateCcw, live: true },
      { id: 'credit', label: 'Credit memos', icon: FileText },
      { id: 'transfers', label: 'Stock transfers', icon: ArrowLeftRight },
    ],
  },
]

type TareRow = { id: string; qty: number }
type Weighing = { gross: string; tares: TareRow[]; pcs: string }
type LineState = { weighings: Weighing[]; count: string; rejected: string; savedKg?: number }

const newWeighing = (tares: TareRow[] = [{ id: '', qty: 1 }]): Weighing => ({ gross: '', tares: tares.map((t) => ({ ...t })), pcs: '' })
const tareOf = (w: Weighing) => r3(w.tares.reduce((s, t) => s + (TARES.find((x) => x.id === t.id)?.kg ?? 0) * t.qty, 0))
const netOf = (w: Weighing) => r3(Number(w.gross) - tareOf(w))
const lineNet = (st: LineState) => r3(st.weighings.filter((w) => w.gross !== '').reduce((s, w) => s + netOf(w), 0))

export function BarakaDemo() {
  const [screen, setScreen] = useState('picking')
  const [orders, setOrders] = useState<Order[]>(ORDERS)
  const [open, setOpen] = useState<number | null>(null)
  const [returnsOpen, setReturnsOpen] = useState(false)
  const [returnDone, setReturnDone] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const flash = (s: string) => {
    setToast(s)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setToast(null), 2800)
  }
  const order = orders.find((o) => o.doc === open)

  return (
    <MiniShell
      theme="app-baraka"
      brand={
        <b className="ab-logo">
          <span>B</span> Asl Baraka
        </b>
      }
      groups={NAV}
      active={screen}
      onNav={(id) => {
        setScreen(id)
        setOpen(null)
        setReturnsOpen(false)
      }}
      header={
        <>
          <span className="ab-grp">{screen === 'picking' ? 'Order picking' : 'Returns'}</span>
          <span className="sp" />
          <span className="ab-iconbtn" aria-hidden>
            <Moon size={17} />
          </span>
          <span className="ab-user">
            <i>A</i> Admin <ChevronDown size={14} aria-hidden />
          </span>
        </>
      }
      overlay={toast && <div className="ab-toast" role="status">{toast}</div>}
    >
      {screen === 'picking' &&
        (order ? (
          <WeighScreen
            key={order.doc}
            mode="pick"
            title={`№ ${order.doc}`}
            sub={order.client}
            meta={order.store}
            lines={order.lines}
            readOnly={order.status === 'Packed'}
            onBack={() => setOpen(null)}
            onDone={(packed) => {
              setOrders((os) =>
                os.map((o) => {
                  if (o.doc !== order.doc) return o
                  const lines = o.lines.map((l, i) => (packed[i] !== undefined ? { ...l, packedKg: packed[i] } : l))
                  const status: Status = lines.every((l) => l.packedKg !== undefined) ? 'Packed' : 'Packing'
                  return { ...o, lines, status }
                }),
              )
              flash('Picking saved')
              setOpen(null)
            }}
            flash={flash}
          />
        ) : (
          <PickingList orders={orders} onOpen={setOpen} />
        ))}
      {screen === 'returns' &&
        (returnsOpen ? (
          <WeighScreen
            mode="return"
            title="Returns draft"
            sub={RETURN_DRAFT.client}
            meta={`№ ${RETURN_DRAFT.doc} · ${RETURN_DRAFT.date} · ${RETURN_DRAFT.store}`}
            lines={RETURN_DRAFT.lines}
            readOnly={returnDone}
            onBack={() => setReturnsOpen(false)}
            onDone={() => {
              setReturnDone(true)
              setReturnsOpen(false)
              flash('Return document created')
            }}
            flash={flash}
          />
        ) : (
          <ReturnsList done={returnDone} onOpen={() => setReturnsOpen(true)} />
        ))}
    </MiniShell>
  )
}

/* ---------------- lists ---------------- */

const GROUP_TONE: Record<string, string> = { 'Retail chain': 'blue', Wholesale: 'yellow', 'Sales dept': 'red' }
const STATUS: Record<Status, [string, string]> = { Waiting: ['yellow', 'Waiting'], Packing: ['blue', 'In picking'], Packed: ['green', 'Picked'] }

function PickingList({ orders, onOpen }: { orders: Order[]; onOpen: (doc: number) => void }) {
  return (
    <div className="ab-section">
      <h3>Order picking</h3>
      <p className="ab-muted">Manage picking by sales channel</p>
      <div className="ab-filters">
        <input placeholder="Doc No." aria-label="Doc No." />
        <input placeholder="Client" aria-label="Client" />
        <select aria-label="Group" defaultValue="">
          <option value="">Group</option>
        </select>
        <input type="date" defaultValue="2026-12-17" aria-label="End date" />
      </div>
      <div className="ab-tablewrap">
        <table className="ab-table">
          <thead>
            <tr>
              <th>Doc No.</th>
              <th>Client</th>
              <th>Ship date</th>
              <th>Expeditor</th>
              <th>Store</th>
              <th>Group</th>
              <th>Order status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.doc}>
                <td className="b">{o.doc}</td>
                <td>{o.client}</td>
                <td>{o.shipDate}</td>
                <td>{o.expeditor}</td>
                <td>{o.store}</td>
                <td>
                  <span className={`ab-tag ${GROUP_TONE[o.group]}`}>{o.group}</span>
                </td>
                <td>
                  <span className={`ab-tag ${STATUS[o.status][0]}`}>{STATUS[o.status][1]}</span>
                </td>
                <td>
                  <button type="button" className={`ab-act ${o.status}`} onClick={() => onOpen(o.doc)}>
                    {o.status === 'Waiting' ? 'Start picking' : o.status === 'Packing' ? 'Complete picking' : 'View'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function ReturnsList({ done, onOpen }: { done: boolean; onOpen: () => void }) {
  const d = RETURN_DRAFT
  return (
    <div className="ab-section">
      <h3>Returns drafts</h3>
      <p className="ab-muted">Weigh what the client brought back before the return document is created</p>
      <div className="ab-tablewrap">
        <table className="ab-table">
          <thead>
            <tr>
              <th>Doc No.</th>
              <th>Client</th>
              <th>Date</th>
              <th>Expeditor</th>
              <th>Store</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="b">{d.doc}</td>
              <td>{d.client}</td>
              <td>{d.date}</td>
              <td>{d.expeditor}</td>
              <td>{d.store}</td>
              <td>
                <span className={`ab-tag ${done ? 'green' : 'gold'}`}>{done ? 'Done' : 'Waiting'}</span>
              </td>
              <td>
                <button type="button" className={`ab-act ${done ? 'Packed' : 'Waiting'}`} onClick={onOpen}>
                  {done ? 'View' : 'Weigh'}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}

/* ---------------- weighing screen (picking and returns) ---------------- */

function WeighScreen({
  mode,
  title,
  sub,
  meta,
  lines,
  readOnly,
  onBack,
  onDone,
  flash,
}: {
  mode: 'pick' | 'return'
  title: string
  sub: string
  meta: string
  lines: (Line | ReturnLine)[]
  readOnly: boolean
  onBack: () => void
  onDone: (packed: Record<number, number>) => void
  flash: (s: string) => void
}) {
  const [state, setState] = useState<LineState[]>(() => lines.map(() => ({ weighings: [newWeighing()], count: '', rejected: '0' })))
  const [sel, setSel] = useState(lines.findIndex((l) => l.packedKg === undefined))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [banner, setBanner] = useState<string | null>(null)
  const [reading, setReading] = useState<string | null>(null)
  const [confirm, setConfirm] = useState<number[] | null>(null)
  const isReturn = mode === 'return'

  const upd = (i: number, fn: (s: LineState) => LineState) => setState((ss) => ss.map((s, j) => (j === i ? fn(s) : s)))
  const updW = (i: number, wi: number, fn: (w: Weighing) => Weighing) => upd(i, (s) => ({ ...s, weighings: s.weighings.map((w, k) => (k === wi ? fn(w) : w)), savedKg: undefined }))

  const planOf = (i: number) => {
    const l = lines[i]
    if (!isReturn) return l.plan
    return Math.max(0, (l as ReturnLine).returned - (Number(state[i].rejected) || 0))
  }
  const doneOf = (i: number) => {
    const l = lines[i]
    if (l.packedKg !== undefined) return true
    if (isReturn) return state[i].savedKg !== undefined || planOf(i) === 0
    return false
  }

  // the real app does one GET to a local scale service; here the "scale" holds about what is left to pick plus the tare
  const getWeight = (i: number, wi: number) => {
    const key = `${i}-${wi}`
    setReading(key)
    window.setTimeout(() => {
      setReading(null)
      if (Math.random() < 0.12) return flash('Weight unstable, please retry')
      const l = lines[i]
      const w = state[i].weighings[wi]
      const left = Math.max(0.3, planOf(i) * (l.kind === 'pack' ? l.kgPerUnit ?? 1 : 1) - lineNet(state[i]))
      const portion = state[i].weighings.length > 1 ? left : Math.min(left, Math.max(2, left * 0.6))
      const gross = r3(portion * (0.97 + Math.random() * 0.06) + tareOf(w))
      updW(i, wi, (x) => {
        const next = { ...x, gross: String(gross) }
        if (l.kind === 'pack' && l.kgPerUnit) next.pcs = String(Math.round((gross - tareOf(x)) / l.kgPerUnit))
        return next
      })
    }, 650)
  }

  const validate = () => {
    const errs: Record<string, string> = {}
    let any = false
    lines.forEach((l, i) => {
      if (doneOf(i) && !isReturn) return
      const s = state[i]
      if (l.kind === 'pcs') {
        if (s.count) any = true
        return
      }
      s.weighings.forEach((w, wi) => {
        if (w.gross === '') return
        any = true
        if (netOf(w) <= 0) errs[`${i}-${wi}`] = 'Enter a number greater than 0'
        if (l.kind === 'pack' && !w.pcs) errs[`${i}-${wi}`] = 'Enter quantity, pcs'
      })
    })
    if (isReturn)
      lines.forEach((l, i) => {
        const r = Number(state[i].rejected)
        if (!(r >= 0 && r <= (l as ReturnLine).returned)) errs[`rej-${i}`] = `Value not in range 0 and ${(l as ReturnLine).returned}`
      })
    setErrors(errs)
    if (!any && !isReturn) {
      setBanner('Enter weight for at least one line')
      return false
    }
    setBanner(Object.keys(errs).length ? 'Check the highlighted fields' : null)
    return Object.keys(errs).length === 0
  }

  const resultOf = (i: number) => (lines[i].kind === 'pcs' ? Number(state[i].count) || 0 : lineNet(state[i]))

  const complete = () => {
    if (!validate()) return
    const packed: Record<number, number> = {}
    lines.forEach((l, i) => {
      if (l.packedKg !== undefined) return
      const v = resultOf(i)
      if (v > 0) packed[i] = v
    })
    onDone(packed)
  }

  const saveReturn = () => {
    if (!validate()) return
    setState((ss) => ss.map((s, i) => (resultOf(i) > 0 ? { ...s, savedKg: resultOf(i) } : s)))
    flash('Draft saved')
  }
  const fullyRejected = lines.map((_, i) => i).filter((i) => isReturn && planOf(i) === 0)
  const allSaved = lines.every((_, i) => doneOf(i))
  const accepted = lines.some((_, i) => planOf(i) > 0)

  const pending = lines.filter((_, i) => !doneOf(i)).length
  const totals = state.reduce(
    (t, s, i) => {
      if (lines[i].packedKg !== undefined) return t
      s.weighings.forEach((w) => {
        if (w.gross === '') return
        t.g += Number(w.gross)
        t.t += tareOf(w)
      })
      return t
    },
    { g: 0, t: 0 },
  )
  const packedCount = lines.filter((_, i) => doneOf(i)).length

  return (
    <div className="ab-weigh">
      <div className="ab-whead">
        <button type="button" className="ab-link" onClick={onBack}>
          <ArrowLeft size={14} aria-hidden /> {isReturn ? 'Back to list' : 'Back to orders'}
        </button>
        <div className="ab-row sb">
          <div>
            <h3>
              {title} {isReturn && <span className={`ab-tag ${readOnly ? 'green' : packedCount ? 'blue' : 'gold'}`}>{readOnly ? 'Done' : packedCount ? 'In progress' : 'Waiting'}</span>}
            </h3>
            <b className="ab-client">{sub}</b>
            <small className="ab-muted">{meta}</small>
          </div>
          <div className="ab-prog">
            <small>
              {isReturn ? 'Weighed' : 'Order status'} <b>{packedCount}</b> / {lines.length}
            </small>
            <span>
              <i style={{ width: `${(packedCount / lines.length) * 100}%` }} />
            </span>
          </div>
        </div>
      </div>

      {banner && (
        <p className="ab-banner" role="alert">
          {banner}
        </p>
      )}

      <div className={`ab-grid-h${isReturn ? ' ret' : ''}`} aria-hidden>
        <span>Item</span>
        <span>Gross</span>
        <span>Tare</span>
        <span>Net</span>
        <span>Qty, pcs</span>
        {isReturn && <span>Rejected</span>}
      </div>

      <div className="ab-lines">
        {lines.map((l, i) => {
          const s = state[i]
          if (l.packedKg !== undefined || (readOnly && isReturn))
            return (
              <div key={l.code + i} className="ab-packed">
                <span className="ab-check">
                  <Check size={13} />
                </span>
                <b>{l.name}</b>
                <span className="ab-muted">{l.code}</span>
                <b className="ab-kg">
                  {kg(l.packedKg ?? s.savedKg ?? planOf(i))} {l.kind === 'pcs' ? 'pcs' : 'kg'}
                </b>
              </div>
            )
          const plan = planOf(i)
          const unit = l.kind === 'pcs' ? 'pcs' : 'kg'
          const planKg = l.kind === 'pack' ? plan * (l.kgPerUnit ?? 1) : plan
          const weighed = l.kind === 'pcs' ? Number(s.count) || 0 : lineNet(s)
          const ratio = planKg ? weighed / planKg : 1
          const tone = ratio > 1.05 ? 'bad' : ratio >= 0.95 ? 'ok' : 'sec'
          return (
            <div key={l.code + i} className={`ab-line${sel === i ? ' sel' : ''}`} onClick={() => setSel(i)}>
              <div className="ab-item">
                <span className="ab-idx">{i + 1}</span>
                <div>
                  <b>{l.name}</b>
                  <small className="ab-muted">
                    {l.code} · Plan{' '}
                    <b>
                      {kg(plan)} {l.kind === 'pack' ? `pcs (${kg(planKg)} kg)` : unit}
                    </b>
                    {isReturn && Number(s.rejected) > 0 && <em className="ab-rej"> · Rejected {s.rejected}</em>}
                  </small>
                  {s.savedKg !== undefined && <span className="ab-saved">Saved: {kg(s.savedKg)} {unit}</span>}
                  <div className={`ab-wp ${tone}`}>
                    <span>
                      <i style={{ width: `${Math.min(100, ratio * 100)}%` }} />
                    </span>
                    <small>
                      Weighed {kg(weighed)} / {kg(planKg)} {unit} · {weighed > planKg ? <em>+{kg(weighed - planKg)} over</em> : `left ${kg(planKg - weighed)}`}
                    </small>
                  </div>
                </div>
              </div>

              {l.kind === 'pcs' ? (
                <div className="ab-pcsonly">
                  <small className="ab-muted">Quantity in pieces only — no weighing needed</small>
                  <input inputMode="numeric" value={s.count} onChange={(e) => upd(i, (x) => ({ ...x, count: e.target.value.replace(/\D/g, ''), savedKg: undefined }))} placeholder="pcs" aria-label={`${l.name} quantity`} />
                </div>
              ) : (
                <div className="ab-ws">
                  {s.weighings.map((w, wi) => {
                    const net = netOf(w)
                    const err = errors[`${i}-${wi}`]
                    const expected = l.kind === 'pack' && w.pcs ? Number(w.pcs) * (l.kgPerUnit ?? 0) : null
                    const off = expected !== null && w.gross !== '' && Math.abs(net - expected) > expected * 0.05
                    return (
                      <div key={wi} className="ab-w">
                        <span className={`ab-gross${err ? ' err' : ''}`}>
                          <input
                            inputMode="decimal"
                            value={w.gross}
                            placeholder="0.000"
                            aria-label="Gross, kg"
                            onChange={(e) => {
                              const v = e.target.value.replace(',', '.')
                              updW(i, wi, (x) => ({ ...x, gross: v, pcs: l.kind === 'pack' && l.kgPerUnit && v ? String(Math.round((Number(v) - tareOf(x)) / l.kgPerUnit)) : x.pcs }))
                            }}
                          />
                          <em>kg</em>
                          <button type="button" className="ab-scale" title="Get weight" aria-label="Get weight from the scale" onClick={(e) => { e.stopPropagation(); getWeight(i, wi) }}>
                            {reading === `${i}-${wi}` ? <span className="ab-spin" /> : <Scale size={17} />}
                          </button>
                        </span>
                        <TarePicker
                          rows={w.tares}
                          onChange={(tares) => updW(i, wi, (x) => ({ ...x, tares }))}
                        />
                        <span className={`ab-net${w.gross !== '' && net <= 0 ? ' bad' : ''}`}>
                          {w.gross === '' ? '—' : `${kg(net)} kg`}
                          {tareOf(w) > 0 && <small>Tare −{kg(tareOf(w))}</small>}
                        </span>
                        <span className="ab-pcs">
                          {l.kind === 'pack' ? (
                            <>
                              <input
                                inputMode="numeric"
                                value={w.pcs}
                                placeholder="pcs"
                                aria-label="Quantity, pcs"
                                className={err === 'Enter quantity, pcs' ? 'err' : undefined}
                                onChange={(e) => {
                                  const pcs = e.target.value.replace(/\D/g, '')
                                  updW(i, wi, (x) => ({ ...x, pcs, gross: pcs ? String(r3(Number(pcs) * (l.kgPerUnit ?? 0) + tareOf(x))) : x.gross }))
                                }}
                              />
                              {expected !== null && <small className={off ? 'warn' : undefined}>{off ? '⚠ ' : ''}Expected ≈ {kg(expected)} kg</small>}
                            </>
                          ) : (
                            <span className="ab-muted">—</span>
                          )}
                        </span>
                        {s.weighings.length > 1 && (
                          <button type="button" className="ab-x" aria-label="Remove weighing" onClick={() => upd(i, (x) => ({ ...x, weighings: x.weighings.filter((_, k) => k !== wi) }))}>
                            <X size={14} />
                          </button>
                        )}
                        {err && <small className="ab-err">{err}</small>}
                      </div>
                    )
                  })}
                  <div className="ab-row">
                    <button type="button" className="ab-add" onClick={() => upd(i, (x) => ({ ...x, weighings: [...x.weighings, newWeighing(x.weighings[x.weighings.length - 1].tares)] }))}>
                      <Plus size={13} aria-hidden /> Add weighing
                    </button>
                    {s.weighings.length > 1 && <b className="ab-total">Total {kg(lineNet(s))} kg</b>}
                  </div>
                </div>
              )}

              {isReturn && (
                <label className={`ab-rejin${errors[`rej-${i}`] ? ' err' : ''}`}>
                  <small>Rejected</small>
                  <input inputMode="decimal" value={s.rejected} onChange={(e) => upd(i, (x) => ({ ...x, rejected: e.target.value.replace(',', '.') }))} aria-label={`${l.name} rejected`} />
                  {errors[`rej-${i}`] && <small className="ab-err">{errors[`rej-${i}`]}</small>}
                </label>
              )}
            </div>
          )
        })}
      </div>

      {!readOnly && (pending > 0 || isReturn) && (
        <div className="ab-foot">
          <span>
            {isReturn ? `Weighed ${packedCount} / ${lines.length}` : `Remaining to pick: ${pending}`} · Total: Gross {kg(totals.g)} − Tare {kg(totals.t)} = Net <b>{kg(totals.g - totals.t)} kg</b>
          </span>
          {isReturn ? (
            <span className="ab-row">
              <button type="button" className="ab-done" onClick={saveReturn}>
                Save
              </button>
              {allSaved && (
                <button
                  type="button"
                  className="ab-done sec"
                  disabled={!accepted}
                  title={accepted ? undefined : 'Nothing accepted — document cannot be created'}
                  onClick={() => (fullyRejected.length ? setConfirm(fullyRejected) : onDone({}))}
                >
                  Add
                </button>
              )}
            </span>
          ) : (
            <button type="button" className="ab-done" onClick={complete}>
              <PackageCheck size={16} aria-hidden /> Complete picking
            </button>
          )}
        </div>
      )}

      {confirm && (
        <Overlay>
          <div className="ab-modal" role="dialog" aria-modal="true" aria-label="Create document?">
            <div className="ab-dialog">
              <b>Create document?</b>
              <p>Fully rejected lines won&apos;t be included and will be removed from the draft:</p>
              <ul>
                {confirm.map((i) => (
                  <li key={i}>{lines[i].name}</li>
                ))}
              </ul>
              <div className="ab-row end">
                <button type="button" className="ab-btn" onClick={() => setConfirm(null)}>
                  No
                </button>
                <button type="button" className="ab-btn primary" onClick={() => { setConfirm(null); onDone({}) }}>
                  Yes
                </button>
              </div>
            </div>
          </div>
        </Overlay>
      )}
    </div>
  )
}

function TarePicker({ rows, onChange }: { rows: TareRow[]; onChange: (r: TareRow[]) => void }) {
  const total = rows.reduce((s, t) => s + (TARES.find((x) => x.id === t.id)?.kg ?? 0) * t.qty, 0)
  return (
    <div className="ab-tare">
      {rows.map((t, k) => (
        <span key={k} className="ab-tr">
          <select value={t.id} aria-label="Tare type" onChange={(e) => onChange(rows.map((x, j) => (j === k ? { ...x, id: e.target.value } : x)))}>
            <option value="">Tare…</option>
            {TARES.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name} · {x.kg} kg
              </option>
            ))}
          </select>
          <span className="ab-step">
            <button type="button" aria-label="Fewer" disabled={!t.id} onClick={() => onChange(rows.map((x, j) => (j === k ? { ...x, qty: Math.max(1, x.qty - 1) } : x)))}>
              <Minus size={12} />
            </button>
            <b>{t.qty}</b>
            <button type="button" aria-label="More" disabled={!t.id} onClick={() => onChange(rows.map((x, j) => (j === k ? { ...x, qty: x.qty + 1 } : x)))}>
              <Plus size={12} />
            </button>
          </span>
        </span>
      ))}
      <span className="ab-row">
        <button type="button" className="ab-addt" aria-label="Add tare row" onClick={() => onChange([...rows, { id: '', qty: 1 }])}>
          <Plus size={12} />
        </button>
        {rows.length > 1 && <small className="ab-muted">= {kg(total)} kg</small>}
      </span>
    </div>
  )
}
