'use client'

import { ArrowLeftRight, ArrowUpFromLine, ClipboardList, FlaskConical, LogOut, Moon, PackageCheck, Plus, Scale, Sun, Truck } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { MiniShell, type NavGroup } from '../shell/MiniShell'

// Shapes follow grey-mix (Scale/Shipments, ScalesForm, Labaratory/AddLabaratory). Clients, trucks and coefficients are made up.

const NAV: NavGroup[] = [
  {
    items: [
      { id: 'norms', label: 'Norm recommendations', icon: FlaskConical, live: true },
      { id: 'tests', label: 'Laboratory tests', icon: FlaskConical },
      { id: 'zames', label: 'Production (raw mix)', icon: ClipboardList },
      { id: 'cement', label: 'Production (cement)', icon: ClipboardList },
      { id: 'open', label: 'Open orders', icon: Truck },
      { id: 'transfers', label: 'Transfers', icon: ArrowLeftRight },
      { id: 'sales', label: 'Sales orders', icon: ArrowUpFromLine },
    ],
  },
  {
    title: 'Weighbridge',
    items: [
      { id: 'shipments', label: 'Shipments', icon: Truck, live: true },
      { id: 'receipts', label: 'Goods receipts', icon: PackageCheck },
    ],
  },
]

type Order = { doc: number; client: string; code: string; date: string; manager: string; item: string; price: number; warehouse: string }
const ORDERS: Order[] = [
  { doc: 5120, client: 'Demo Build LLC', code: 'C-0101', date: '17.12.2026', manager: 'Manager A', item: 'Cement CEM II 42.5 (bulk)', price: 1_050, warehouse: 'Silo 2' },
  { doc: 5121, client: 'Sample Construction', code: 'C-0102', date: '17.12.2026', manager: 'Manager B', item: 'Cement CEM I 42.5 (bags 50 kg)', price: 1_180, warehouse: 'Bag store' },
  { doc: 5117, client: 'Test Concrete Plant', code: 'C-0103', date: '16.12.2026', manager: 'Manager A', item: 'Cement CEM II 32.5 (bulk)', price: 960, warehouse: 'Silo 1' },
]
type Shipment = { doc: number; date: string; client: string; qty: number; time: string; manager: string; shift: string; warehouse: string; truck: string }
const SHIPMENTS: Shipment[] = [
  { doc: 8812, date: '17.12.2026', client: 'Demo Build LLC', qty: 24_380, time: '08:42', manager: 'Manager A', shift: 'A', warehouse: 'Silo 2', truck: '01 A 123 BC' },
  { doc: 8811, date: '17.12.2026', client: 'Test Concrete Plant', qty: 31_920, time: '07:55', manager: 'Manager A', shift: 'A', warehouse: 'Silo 1', truck: '10 B 456 DE' },
  { doc: 8810, date: '16.12.2026', client: 'Sample Construction', qty: 20_000, time: '19:12', manager: 'Manager B', shift: 'C', warehouse: 'Bag store', truck: '01 C 789 FG' },
]

const int = (n: number) => Math.round(n).toLocaleString('ru-RU').replace(/ /g, ' ')

export function GreyDemo() {
  const [screen, setScreen] = useState('shipments')
  const [dark, setDark] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const t = useRef<number | undefined>(undefined)
  const flash = (s: string) => {
    setToast(s)
    window.clearTimeout(t.current)
    t.current = window.setTimeout(() => setToast(null), 2800)
  }

  return (
    <MiniShell
      theme={`app-grey${dark ? ' dark' : ''}`}
      brand={
        <span className="gm-brand">
          <b>
            <i>G</i> GREYMIX GROUP
          </b>
          <button type="button" className="gm-theme" aria-label={dark ? 'Light theme' : 'Dark theme'} onClick={() => setDark((d) => !d)}>
            {dark ? <Sun size={15} /> : <Moon size={15} />}
          </button>
        </span>
      }
      groups={NAV}
      active={screen}
      onNav={setScreen}
      header={null}
      sideFoot={
        <>
          <div className="gm-user">
            <i>DO</i>
            <span>
              <b>Demo Operator</b>
              <small>Weighbridge operator · shift A</small>
            </span>
          </div>
          <button type="button" className="gm-end">
            <LogOut size={15} aria-hidden /> End shift
          </button>
        </>
      }
      overlay={toast && <div className="gm-toast" role="status">{toast}</div>}
    >
      {screen === 'shipments' ? <Shipments flash={flash} /> : <Norms flash={flash} />}
    </MiniShell>
  )
}

function PageTitle({ icon, title, action }: { icon: React.ReactNode; title: string; action?: React.ReactNode }) {
  return (
    <div className="gm-title">
      <span className="gm-ico">{icon}</span>
      <h3>{title}</h3>
      <span className="sp" />
      {action}
    </div>
  )
}

/* ---------------- Weighbridge ---------------- */

function Shipments({ flash }: { flash: (s: string) => void }) {
  const [rows, setRows] = useState<Shipment[]>(SHIPMENTS)
  const [creating, setCreating] = useState(false)
  if (creating)
    return (
      <ScalesForm
        onCancel={() => setCreating(false)}
        onSave={(s) => {
          setRows((r) => [s, ...r])
          setCreating(false)
          flash(`Shipment №${s.doc} saved · ${int(s.qty)} kg`)
        }}
        flash={flash}
      />
    )
  return (
    <div className="gm-page">
      <PageTitle
        icon={<Truck size={20} />}
        title="Shipments"
        action={
          <button type="button" className="gm-btn primary" onClick={() => setCreating(true)}>
            <Plus size={15} aria-hidden /> Create
          </button>
        }
      />
      <div className="gm-filters">
        <b>Filters</b>
        <div>
          <input type="date" defaultValue="2026-12-16" aria-label="From" />
          <input type="date" defaultValue="2026-12-17" aria-label="To" />
          <select aria-label="Warehouse" defaultValue="">
            <option value="">Warehouse</option>
          </select>
          <select aria-label="Shift" defaultValue="">
            <option value="">Shift</option>
          </select>
          <button type="button" className="gm-btn blue">
            Clear
          </button>
          <button type="button" className="gm-btn">
            Download Excel
          </button>
        </div>
      </div>
      <div className="gm-tablewrap">
        <table className="gm-table">
          <thead>
            <tr>
              <th>Doc No</th>
              <th>Date</th>
              <th>Client</th>
              <th>Quantity</th>
              <th>Scale time</th>
              <th>Sales manager</th>
              <th>Shift</th>
              <th>Warehouse</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((s) => (
              <tr key={s.doc}>
                <td className="b">{s.doc}</td>
                <td>{s.date}</td>
                <td>{s.client}</td>
                <td className="mono">{int(s.qty)} kg</td>
                <td className="mono">{s.time}</td>
                <td>{s.manager}</td>
                <td>{s.shift}</td>
                <td>{s.warehouse}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

type Phase = 'empty' | 'arriving' | 'loaded'

function ScalesForm({ onCancel, onSave, flash }: { onCancel: () => void; onSave: (s: Shipment) => void; flash: (s: string) => void }) {
  const [orderDoc, setOrderDoc] = useState<number | null>(null)
  const order = ORDERS.find((o) => o.doc === orderDoc)
  const [truck, setTruck] = useState('')
  const [driver, setDriver] = useState('')
  const [gross, setGross] = useState<number | null>(null)
  const [tare, setTare] = useState<number | null>(null)
  const [time, setTime] = useState('')
  const [reading, setReading] = useState(0)
  const [phase, setPhase] = useState<Phase>('empty')
  const [busy, setBusy] = useState(false)
  const net = gross !== null && tare !== null ? gross - tare : 0

  // a truck rolls onto the bridge: the display climbs, wobbles, then settles (the real app only reads the last record from the scale proxy)
  const target = useRef(0)
  useEffect(() => {
    target.current = phase === 'empty' ? 0 : phase === 'arriving' ? 14_260 : 14_260 + 24_440
    const id = window.setInterval(() => {
      setReading((r) => {
        const d = target.current - r
        if (Math.abs(d) < 25) return target.current + (target.current ? Math.round((Math.random() - 0.5) * 20) : 0)
        return Math.round(r + d * 0.3)
      })
    }, 90)
    return () => window.clearInterval(id)
  }, [phase])

  const stable = Math.abs(reading - target.current) < 25

  const weigh = () => {
    setBusy(true)
    window.setTimeout(() => {
      setBusy(false)
      if (phase === 'empty') return flash("Couldn't get data from scale, make sure the proxy is running")
      if (!stable) return flash('Weight unstable, please retry')
      const now = new Date()
      setTime(`${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`)
      if (tare === null) {
        setTare(target.current)
        if (!truck) setTruck('01 D 555 XY')
        if (!driver) setDriver('Demo Driver')
        flash('1st weighing done · tare recorded')
      } else {
        setGross(target.current)
        flash('2nd weighing done · gross recorded')
      }
    }, 500)
  }

  const save = () => {
    if (!order) return flash('Select counterparty')
    if (gross === null || tare === null) return flash('Perform both weighings')
    if (!truck.trim()) return flash('Specify transport')
    onSave({ doc: 8813 + Math.floor(Math.random() * 20), date: '17.12.2026', client: order.client, qty: net, time, manager: order.manager, shift: 'A', warehouse: order.warehouse, truck })
  }

  return (
    <div className="gm-page">
      <PageTitle icon={<Scale size={20} />} title="New shipment" />
      <div className="gm-form">
        <section className="gm-copy">
          <b>Copy from order</b>
          <div className="gm-row">
            <select
              value={orderDoc ?? ''}
              aria-label="Open order"
              onChange={(e) => {
                const d = Number(e.target.value) || null
                setOrderDoc(d)
                const o = ORDERS.find((x) => x.doc === d)
                if (o) flash(`Data copied from order №${o.doc}`)
              }}
            >
              <option value="">Select an open order</option>
              {ORDERS.map((o) => (
                <option key={o.doc} value={o.doc}>
                  {o.doc} — {o.client} ({o.date})
                </option>
              ))}
            </select>
            {order && <span className="gm-chip">Order date {order.date}</span>}
          </div>
        </section>

        <div className="gm-grid3">
          {(
            [
              ['Client code', order?.code],
              ['Name', order?.client],
              ['Doc date', '17.12.2026'],
              ['Manager', order?.manager],
              ['Currency', order ? 'UZS' : ''],
              ['Warehouse', order?.warehouse],
            ] as [string, string | undefined][]
          ).map(([k, v]) => (
            <label key={k}>
              <small>{k}</small>
              <input value={v ?? ''} disabled />
            </label>
          ))}
        </div>

        <section className="gm-measure">
          <div className="gm-row sb">
            <b>
              <Scale size={16} aria-hidden /> Measure weight
            </b>
            <span className="gm-row">
              <small>Truck on the bridge:</small>
              {(['empty', 'arriving', 'loaded'] as Phase[]).map((p) => (
                <button key={p} type="button" className={`gm-seg${phase === p ? ' on' : ''}`} onClick={() => setPhase(p)}>
                  {p === 'empty' ? 'None' : p === 'arriving' ? 'Empty truck' : 'Loaded truck'}
                </button>
              ))}
            </span>
          </div>
          <div className="gm-display" aria-live="polite">
            <span className={stable ? 'st' : undefined}>{stable ? 'STABLE' : 'MOTION'}</span>
            <b>{int(reading)}</b>
            <small>kg</small>
          </div>
          <div className="gm-grid3">
            <label>
              <small>Truck number *</small>
              <input value={truck} onChange={(e) => setTruck(e.target.value.toUpperCase())} placeholder="01 A 000 AA" />
            </label>
            <label>
              <small>Driver</small>
              <input value={driver} onChange={(e) => setDriver(e.target.value)} />
            </label>
            <label>
              <small>Weighing time</small>
              <span className="gm-row">
                <input value={time} readOnly />
                <button type="button" className="gm-btn warn" onClick={weigh} disabled={busy}>
                  {busy ? '…' : tare === null ? 'Weigh (tare)' : 'Weigh (gross)'}
                </button>
              </span>
            </label>
            <label>
              <small>Gross kg</small>
              <input value={gross === null ? '' : int(gross)} readOnly />
            </label>
            <label>
              <small>Tare kg</small>
              <input value={tare === null ? '' : int(tare)} readOnly />
            </label>
            <label>
              <small>Net kg</small>
              <span className="gm-net">{gross !== null && tare !== null ? int(net) : '—'}</span>
            </label>
          </div>
        </section>

        <div className="gm-tablewrap">
          <table className="gm-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Qty</th>
                <th>Unit</th>
                <th>Price</th>
                <th>Total</th>
                <th>Warehouse</th>
              </tr>
            </thead>
            <tbody>
              {order ? (
                <tr>
                  <td>{order.item}</td>
                  <td className="mono">{net ? int(net) : '—'}</td>
                  <td>kg</td>
                  <td className="mono">{int(order.price)}</td>
                  <td className="mono b">{net ? int(net * order.price) : '—'}</td>
                  <td>{order.warehouse}</td>
                </tr>
              ) : (
                <tr>
                  <td colSpan={6} className="gm-none">
                    Copy an order to fill the lines
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="gm-row end">
          <button type="button" className="gm-btn" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="gm-btn primary" onClick={save}>
            Save
          </button>
        </div>
      </div>
    </div>
  )
}

/* ---------------- Lab norm recommendation ---------------- */

const COMPONENTS = [
  { key: 'clinker', label: 'Clinker', coef: 12.4, color: '#f97316' },
  { key: 'zames', label: 'Raw mix (zames)', coef: 4.6, color: '#0ea5e9' },
  { key: 'gypsum', label: 'Gypsum', coef: 1.15, color: '#ef4444' },
] as const
type Key = (typeof COMPONENTS)[number]['key']

function Norms({ flash }: { flash: (s: string) => void }) {
  const [mill, setMill] = useState('')
  const [clinkerType, setClinkerType] = useState('')
  const [cementType, setCementType] = useState('')
  const [hz, setHz] = useState<Record<Key, string>>({ clinker: '32', zames: '18', gypsum: '9' })
  const [note, setNote] = useState('')
  const w = (k: Key) => (Number(hz[k]) || 0) * COMPONENTS.find((c) => c.key === k)!.coef
  const total = w('clinker') + w('zames') + w('gypsum')
  const ratio = w('zames') ? w('clinker') / w('zames') : 0
  const missing = [!mill && 'Mill', !clinkerType && 'Clinker type', !cementType && 'Cement type', ...COMPONENTS.filter((c) => !hz[c.key]).map((c) => `${c.label} frequency`), !note.trim() && 'Lab observations'].filter(Boolean) as string[]

  return (
    <div className="gm-page">
      <PageTitle icon={<FlaskConical size={20} />} title="Norm recommendation" />
      <div className="gm-form">
        <div className="gm-grid4">
          <label>
            <small>Mill *</small>
            <select value={mill} onChange={(e) => setMill(e.target.value)}>
              <option value="">Select</option>
              <option>Small mill #1</option>
              <option>Large mill #2</option>
            </select>
          </label>
          <label>
            <small>Clinker type *</small>
            <select value={clinkerType} onChange={(e) => setClinkerType(e.target.value)}>
              <option value="">Select</option>
              <option>Own clinker</option>
              <option>Purchased clinker</option>
            </select>
          </label>
          <label>
            <small>Cement type *</small>
            <select value={cementType} onChange={(e) => setCementType(e.target.value)}>
              <option value="">Select</option>
              <option>CEM I 42.5</option>
              <option>CEM II 42.5</option>
              <option>CEM II 32.5</option>
            </select>
          </label>
          <label>
            <small>Date</small>
            <input type="date" defaultValue="2026-12-17" />
          </label>
        </div>
        <div className="gm-tablewrap">
          <table className="gm-table gm-lab">
            <thead>
              <tr>
                {COMPONENTS.map((c) => (
                  <th key={c.key} colSpan={2}>
                    {c.label.toUpperCase()} <span className={`gm-coef${c.key === 'gypsum' ? ' red' : ''}`}>× {c.coef}</span>
                  </th>
                ))}
              </tr>
              <tr>
                {COMPONENTS.map((c) => [<th key={c.key + 'f'}>Frequency (Hz)</th>, <th key={c.key + 'w'}>Weight / min</th>])}
              </tr>
            </thead>
            <tbody>
              <tr>
                {COMPONENTS.map((c) => [
                  <td key={c.key + 'f'}>
                    <input inputMode="decimal" value={hz[c.key]} aria-label={`${c.label} frequency`} onChange={(e) => setHz((h) => ({ ...h, [c.key]: e.target.value.replace(',', '.') }))} />
                  </td>,
                  <td key={c.key + 'w'} className="mono b">
                    {w(c.key).toFixed(1)} kg
                  </td>,
                ])}
              </tr>
            </tbody>
          </table>
        </div>
        <div className="gm-kpis">
          <div className="gm-kpi" style={{ borderLeftColor: '#f97316' }}>
            <small>Ratio (clinker / raw mix)</small>
            <b>{ratio.toFixed(2)}</b>
          </div>
          <div className="gm-kpi" style={{ borderLeftColor: '#22c55e' }}>
            <small>Total feed</small>
            <b>
              {total.toFixed(1)} <em>kg/min</em>
            </b>
          </div>
        </div>
        <b className="gm-h">1-minute weights %</b>
        <div className="gm-pcts">
          {COMPONENTS.map((c) => {
            const p = total ? (w(c.key) / total) * 100 : 0
            return (
              <div key={c.key} className="gm-pct">
                <span className="gm-row sb">
                  <small>{c.label}</small>
                  <b>{p.toFixed(1)}%</b>
                </span>
                <span className="gm-bar">
                  <i style={{ width: `${p}%`, background: c.color }} />
                </span>
              </div>
            )
          })}
        </div>
        <span className="gm-prop" aria-label="Control sum">
          {COMPONENTS.map((c) => (
            <i key={c.key} style={{ flex: w(c.key) || 0.0001, background: c.color }} />
          ))}
        </span>
        <label>
          <small>Lab observations *</small>
          <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Grinding fineness, SO₃ trend, notes for the mill operator" />
        </label>
        <div className="gm-row end">
          <button
            type="button"
            className="gm-btn primary"
            onClick={() => flash(missing.length ? `Fill all required fields: ${missing.join(', ')}` : `Norm saved for ${mill}: ratio ${ratio.toFixed(2)}, ${total.toFixed(1)} kg/min`)}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  )
}

