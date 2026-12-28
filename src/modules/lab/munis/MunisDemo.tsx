'use client'

import { BarChart3, Boxes, ChevronDown, ChevronLeft, ChevronRight, HandCoins, Printer, ShoppingBag, UserRound, Users, Wrench } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { MiniShell, Overlay, type NavGroup } from '../shell/MiniShell'

// Shapes follow munis-web (Collectors/All, Collectors/View, Modals/Sales/AddComment, Sales/Reports/SalesReport/Dashboard). All data is made up.

const NAV: NavGroup[] = [
  {
    items: [
      { id: 'stock', label: 'Stock', icon: Boxes },
      { id: 'sales', label: 'Sales', icon: ShoppingBag, live: true },
      { id: 'collectors', label: 'Debt collectors', icon: HandCoins, live: true },
      { id: 'services', label: 'Services', icon: Wrench },
      { id: 'clients', label: 'Clients', icon: UserRound },
      { id: 'reports', label: 'Reports', icon: BarChart3 },
      { id: 'hr', label: 'HR department', icon: Users },
    ],
  },
]

const STATUSES = ['Promised to pay', 'Did not answer', 'Phone switched off', 'Delivered', 'Installed', 'Court ruling issued']
const STATUS_TONE: Record<string, string> = { 'Promised to pay': 'green', 'Did not answer': 'amber', 'Phone switched off': 'red', 'Court ruling issued': 'violet' }

type Comment = { date: string; time: string; role: string; employee: string; status: string; text: string; location: string; callBack: string }
type Debt = {
  sale: number
  branch: string
  date: string
  client: string
  form: string
  total: number
  paid: number
  overdue: number
  days: number
  collector: string
  dept: 'Operator' | 'Local' | 'Law'
  region: string
  comments: Comment[]
}

const c = (date: string, status: string, text: string, callBack = ''): Comment => ({ date, time: '11:20', role: 'Collector', employee: 'Collector A', status, text, location: '', callBack })

const DEBTS: Debt[] = [
  { sale: 40211, branch: 'Branch 1', date: '2026-06-14', client: 'Demo Client One', form: 'Instalment 12 m', total: 14_400_000, paid: 7_200_000, overdue: 1_200_000, days: 18, collector: 'Collector A', dept: 'Operator', region: 'Tashkent', comments: [c('2026-12-10', 'Promised to pay', 'Salary on the 15th, will pay then', '2026-12-15')] },
  { sale: 40177, branch: 'Branch 2', date: '2026-04-02', client: 'Sample Client Two', form: 'Instalment 9 m', total: 9_900_000, paid: 3_300_000, overdue: 3_300_000, days: 76, collector: 'Collector B', dept: 'Local', region: 'Samarkand', comments: [c('2026-12-05', 'Did not answer', 'Called twice'), c('2026-11-28', 'Phone switched off', '')] },
  { sale: 40102, branch: 'Branch 1', date: '2026-01-20', client: 'Test Client Three', form: 'Instalment 12 m', total: 21_600_000, paid: 5_400_000, overdue: 9_000_000, days: 168, collector: 'Collector C', dept: 'Law', region: 'Tashkent', comments: [c('2026-11-30', 'Court ruling issued', 'Case accepted by the court')] },
  { sale: 40240, branch: 'Branch 3', date: '2026-08-09', client: 'Example Client Four', form: 'Instalment 6 m', total: 6_600_000, paid: 4_400_000, overdue: 1_100_000, days: 9, collector: 'Collector A', dept: 'Operator', region: 'Bukhara', comments: [] },
  { sale: 40199, branch: 'Branch 2', date: '2026-05-17', client: 'Mock Client Five', form: 'Instalment 12 m', total: 12_000_000, paid: 5_000_000, overdue: 2_000_000, days: 41, collector: 'Collector B', dept: 'Operator', region: 'Samarkand', comments: [c('2026-12-12', 'Promised to pay', 'Will pay half now, half next week', '2026-12-19')] },
]

const sum = (n: number) => Math.round(n).toLocaleString('ru-RU').replace(/ /g, ' ')
const ddmm = (iso: string) => (iso ? iso.split('-').reverse().join('.') : '—')

export function MunisDemo() {
  const [screen, setScreen] = useState('collectors')
  const [toast, setToast] = useState<string | null>(null)
  const t = useRef<number | undefined>(undefined)
  const flash = (s: string) => {
    setToast(s)
    window.clearTimeout(t.current)
    t.current = window.setTimeout(() => setToast(null), 2600)
  }
  return (
    <MiniShell
      theme="app-munis"
      brand={<b className="mu-logo">MUNIS</b>}
      groups={NAV}
      active={screen}
      onNav={setScreen}
      header={
        <>
          <b className="mu-headlogo">MUNIS</b>
          <span className="sp" />
          <span className="mu-lang">
            <i /> Рус
          </span>
          <span className="mu-av">DO</span>
          <span className="mu-name">
            Demo Operator <ChevronDown size={14} aria-hidden />
          </span>
        </>
      }
      overlay={toast && <div className="mu-toast" role="status">{toast}</div>}
    >
      {screen === 'collectors' ? <Collectors flash={flash} /> : <SalesDashboard />}
    </MiniShell>
  )
}

function Tabs({ items, active }: { items: string[]; active: string }) {
  return (
    <div className="mu-tabs" role="tablist">
      {items.map((i) => (
        <span key={i} role="tab" aria-selected={i === active} className={i === active ? 'on' : undefined}>
          {i}
        </span>
      ))}
    </div>
  )
}

/* ---------------- Collectors ---------------- */

function Collectors({ flash }: { flash: (s: string) => void }) {
  const [debts, setDebts] = useState<Debt[]>(DEBTS)
  const [dept, setDept] = useState('')
  const [selected, setSelected] = useState<number[]>([])
  const [open, setOpen] = useState<number | null>(null)
  const rows = debts.filter((d) => !dept || d.dept === dept)
  const idx = rows.findIndex((d) => d.sale === open)

  if (open !== null && idx >= 0)
    return (
      <ClientCard
        d={rows[idx]}
        onBack={() => setOpen(null)}
        onStep={(dir) => {
          const next = rows[idx + dir]
          if (!next) return flash(dir > 0 ? 'There is no next record' : 'There is no previous record')
          setOpen(next.sale)
        }}
        onComment={(cm) => {
          setDebts((ds) => ds.map((x) => (x.sale === open ? { ...x, comments: [cm, ...x.comments] } : x)))
          flash('Comment added')
        }}
      />
    )

  return (
    <div className="mu-page">
      <Tabs items={['All collectors', 'Online', 'Offline', 'Court', 'Auto-payments', 'Settings', 'Reports']} active="All collectors" />
      <div className="mu-card">
        <div className="mu-filters">
          <select aria-label="Branch" defaultValue="">
            <option value="">Branch</option>
          </select>
          <input placeholder="Sale #" aria-label="Sale number" />
          <input placeholder="Client" aria-label="Client" />
          <select aria-label="Collector department" value={dept} onChange={(e) => setDept(e.target.value)}>
            <option value="">Collector department</option>
            <option value="Operator">Operator</option>
            <option value="Local">Local</option>
            <option value="Law">Law</option>
          </select>
          <span className="sp" />
          <button type="button" className="mu-btn green" onClick={() => flash('Debtors distributed between collectors')}>
            Distribute
          </button>
          <button type="button" className="mu-btn" disabled={!selected.length} onClick={() => { flash(`Manager changed for ${selected.length} sale(s)`); setSelected([]) }}>
            Change manager
          </button>
          <button type="button" className="mu-btn yellow" onClick={() => flash('Excel file prepared (demo)')}>
            Excel
          </button>
        </div>
        <div className="mu-tablewrap">
          <table className="mu-table">
            <thead>
              <tr>
                <th>
                  <input type="checkbox" aria-label="Select all" checked={selected.length === rows.length && rows.length > 0} onChange={(e) => setSelected(e.target.checked ? rows.map((r) => r.sale) : [])} />
                </th>
                <th>Branch</th>
                <th>Sale #</th>
                <th>Date</th>
                <th>Client</th>
                <th>Payment form</th>
                <th>Contract total</th>
                <th>Paid</th>
                <th>Debt</th>
                <th>Overdue amount</th>
                <th>Days overdue</th>
                <th>Collector</th>
                <th>Department</th>
                <th>Phone status</th>
                <th>Call back</th>
                <th>Region</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((d) => {
                const last = d.comments[0]
                const sel = selected.includes(d.sale)
                return (
                  <tr key={d.sale} className={sel ? 'sel' : undefined} onClick={() => setOpen(d.sale)}>
                    <td onClick={(e) => e.stopPropagation()}>
                      <input type="checkbox" aria-label={`Select sale ${d.sale}`} checked={sel} onChange={(e) => setSelected((s) => (e.target.checked ? [...s, d.sale] : s.filter((x) => x !== d.sale)))} />
                    </td>
                    <td>{d.branch}</td>
                    <td className="b">{d.sale}</td>
                    <td>{ddmm(d.date)}</td>
                    <td className="client">{d.client}</td>
                    <td>{d.form}</td>
                    <td className="num">{sum(d.total)}</td>
                    <td className="num">{sum(d.paid)}</td>
                    <td className="num b">{sum(d.total - d.paid)}</td>
                    <td className="num red">{sum(d.overdue)}</td>
                    <td className={`num ${d.days > 90 ? 'red b' : ''}`}>{d.days}</td>
                    <td>{d.collector}</td>
                    <td>{d.dept}</td>
                    <td>{last ? <span className={`mu-st ${STATUS_TONE[last.status] ?? 'gray'}`}>{last.status}</span> : '—'}</td>
                    <td>{last?.callBack ? ddmm(last.callBack) : '—'}</td>
                    <td>{d.region}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function ClientCard({ d, onBack, onStep, onComment }: { d: Debt; onBack: () => void; onStep: (dir: number) => void; onComment: (c: Comment) => void }) {
  const [adding, setAdding] = useState(false)
  return (
    <div className="mu-page">
      <div className="mu-sticky">
        <div className="mu-row sb">
          <span className="mu-row">
            <b className="mu-cname">{d.client}</b>
            <button type="button" className="mu-btn yellow" onClick={onBack}>
              Back
            </button>
          </span>
          <span className="mu-row">
            <button type="button" className="mu-btn" onClick={() => setAdding(true)}>
              Add comment
            </button>
            <button type="button" className="mu-btn ghost" onClick={() => onStep(-1)}>
              <ChevronLeft size={14} aria-hidden /> Previous
            </button>
            <button type="button" className="mu-btn ghost" onClick={() => onStep(1)}>
              Next <ChevronRight size={14} aria-hidden />
            </button>
            <b>{d.collector}</b>
          </span>
        </div>
        <div className="mu-row">
          {['Demand letter', 'Claim', 'Claim + penalty', 'Lawsuit claim'].map((p) => (
            <button key={p} type="button" className="mu-print">
              <Printer size={13} aria-hidden /> {p}
            </button>
          ))}
        </div>
      </div>
      <Tabs items={['Sale', 'Client', 'Sent SMS', 'Segment']} active="Sale" />
      <div className="mu-card mu-terms">
        {(
          [
            ['Sale #', String(d.sale)],
            ['Payment form', d.form],
            ['Contract total', `${sum(d.total)} sum`],
            ['Paid', `${sum(d.paid)} sum`],
            ['Debt', `${sum(d.total - d.paid)} sum`],
            ['Overdue now', `${sum(d.overdue)} sum · ${d.days} days`],
          ] as [string, string][]
        ).map(([k, v]) => (
          <div key={k}>
            <small>{k}</small>
            <b>{v}</b>
          </div>
        ))}
      </div>
      <div className="mu-card">
        <b className="mu-ct">Comments</b>
        <div className="mu-tablewrap">
          <table className="mu-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Time</th>
                <th>Role</th>
                <th>Employee</th>
                <th>Status</th>
                <th>Comment</th>
                <th>Location</th>
                <th>Call back</th>
              </tr>
            </thead>
            <tbody>
              {d.comments.map((cm, i) => (
                <tr key={i} className="static">
                  <td>{ddmm(cm.date)}</td>
                  <td>{cm.time}</td>
                  <td>{cm.role}</td>
                  <td>{cm.employee}</td>
                  <td>
                    <span className={`mu-st ${STATUS_TONE[cm.status] ?? 'gray'}`}>{cm.status}</span>
                  </td>
                  <td className="wrap">{cm.text || '—'}</td>
                  <td>{cm.location || '—'}</td>
                  <td>{ddmm(cm.callBack)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {d.comments.length === 0 && <p className="mu-empty">No comments yet</p>}
        </div>
      </div>
      {adding && (
        <Overlay>
          <AddComment
            sale={d.sale}
            onClose={() => setAdding(false)}
            onApply={(cm) => {
              onComment(cm)
              setAdding(false)
            }}
          />
        </Overlay>
      )}
    </div>
  )
}

function AddComment({ sale, onClose, onApply }: { sale: number; onClose: () => void; onApply: (c: Comment) => void }) {
  const [status, setStatus] = useState('')
  const [location, setLocation] = useState('')
  const [callBack, setCallBack] = useState('')
  const [text, setText] = useState('')
  return (
    <div className="mu-modal" role="dialog" aria-modal="true" aria-label="Add comment">
      <div className="mu-dialog">
        <h4>Add comment</h4>
        <label>
          Date
          <input value="17.12.2026" disabled />
        </label>
        <label>
          Salesperson
          <input value="Demo Operator" disabled />
        </label>
        <label>
          Contract #
          <input value={sale} disabled />
        </label>
        <label>
          Status
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Select status</option>
            {STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          Location
          <input value={location} onChange={(e) => setLocation(e.target.value)} />
        </label>
        <label>
          Call back
          <input type="date" value={callBack} onChange={(e) => setCallBack(e.target.value)} />
        </label>
        <label>
          Comment
          <textarea rows={4} value={text} onChange={(e) => setText(e.target.value)} />
        </label>
        <div className="mu-row end">
          <button type="button" className="mu-btn red" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="mu-btn green"
            disabled={!status}
            onClick={() => onApply({ date: '2026-12-17', time: new Date().toTimeString().slice(0, 5), role: 'Operator', employee: 'Demo Operator', status, text, location, callBack })}
          >
            Apply
          </button>
        </div>
      </div>
    </div>
  )
}

/* ---------------- Sales report dashboard ---------------- */

const BRANCHES = ['Branch 1', 'Branch 2', 'Branch 3', 'Branch 4', 'Branch 5', 'Branch 6']
const SERIES = [
  { key: 'cash', label: 'Cash', color: '#3B82F6' },
  { key: 'inst', label: 'Instalment', color: '#10B981' },
  { key: 'fund', label: 'Fund', color: '#F59E0B' },
] as const
type SKey = (typeof SERIES)[number]['key']

function seeded(seed: number) {
  let s = seed
  return () => ((s = (s * 9301 + 49297) % 233280) / 233280)
}

function SalesDashboard() {
  const [period, setPeriod] = useState<'month' | 'quarter'>('month')
  const [branch, setBranch] = useState('')
  const data = useMemo(() => {
    const r = seeded(period === 'month' ? 7 : 19)
    const k = period === 'month' ? 1 : 3
    return BRANCHES.map((b) => ({
      b,
      cash: (120 + r() * 160) * 1e6 * k,
      inst: (200 + r() * 260) * 1e6 * k,
      fund: (40 + r() * 90) * 1e6 * k,
      plan: { cash: 70 + r() * 45, inst: 60 + r() * 55, fund: 50 + r() * 60 },
    }))
  }, [period])
  const shown = branch ? data.filter((d) => d.b === branch) : data
  const tot = (k: SKey) => shown.reduce((s, d) => s + d[k], 0)
  const all = tot('cash') + tot('inst') + tot('fund')
  const avgPlan = shown.reduce((s, d) => s + (d.plan.cash + d.plan.inst + d.plan.fund) / 3, 0) / shown.length
  const best = [...shown].sort((a, b) => b.cash + b.inst + b.fund - (a.cash + a.inst + a.fund))[0]
  const weakest = [...shown].sort((a, b) => a.plan.inst - b.plan.inst)[0]

  return (
    <div className="mu-page">
      <Tabs items={['Sales', 'Reserve invoices', 'Returns', 'Sales report', 'Delivery & installation']} active="Sales report" />
      <div className="mu-card mu-filters">
        <select value={period} onChange={(e) => setPeriod(e.target.value as 'month' | 'quarter')} aria-label="Period">
          <option value="month">01.12.2026 – 17.12.2026</option>
          <option value="quarter">01.10.2026 – 17.12.2026</option>
        </select>
        <select value={branch} onChange={(e) => setBranch(e.target.value)} aria-label="Branch">
          <option value="">All branches</option>
          {BRANCHES.map((b) => (
            <option key={b}>{b}</option>
          ))}
        </select>
      </div>
      <div className="mu-kpis">
        <div>
          <small>Total net sales</small>
          <b>{sum(all / 1e6)}M</b>
          <em className="gray">{shown.length} branches</em>
        </div>
        <div>
          <small>Total instalment sales</small>
          <b>{sum(tot('inst') / 1e6)}M</b>
          <em className="green">sum</em>
        </div>
        <div>
          <small>Total fund sales</small>
          <b>{sum(tot('fund') / 1e6)}M</b>
          <em className="yellow">sum</em>
        </div>
        <div>
          <small>Average plan completion</small>
          <b className="blue">{avgPlan.toFixed(1)}%</b>
          <em className="gray">all 3 types</em>
        </div>
        <div>
          <small>Cash share</small>
          <b>{((tot('cash') / all) * 100).toFixed(1)}%</b>
          <em className="gray">of total sales</em>
        </div>
      </div>
      <div className="mu-charts">
        <div className="mu-card">
          <ChartHead title="Total net sales breakdown (sum)" />
          <StackedBars data={shown} />
        </div>
        <div className="mu-card">
          <ChartHead title="Plan completion % — all 3 types" />
          <Lines data={shown} />
        </div>
      </div>
      <div className="mu-card">
        <b className="mu-ct">Analysis conclusions</b>
        <div className="mu-insights">
          <div className="green">
            <b>Best branch: {best.b}</b>
            <p>{sum((best.cash + best.inst + best.fund) / 1e6)}M sum of net sales in the period.</p>
          </div>
          <div className="red">
            <b>Instalment plan behind in {weakest.b}</b>
            <p>Only {weakest.plan.inst.toFixed(0)}% of the instalment plan is done. Check the call-center lead flow.</p>
          </div>
          <div className="orange">
            <b>Fund sales are the smallest share</b>
            <p>{((tot('fund') / all) * 100).toFixed(1)}% of all sales come through the fund.</p>
          </div>
          <div className="blue">
            <b>Cash vs instalment</b>
            <p>Instalments bring {(tot('inst') / tot('cash')).toFixed(2)}× the cash revenue, so collections matter for cash flow.</p>
          </div>
        </div>
      </div>
    </div>
  )
}

function ChartHead({ title }: { title: string }) {
  return (
    <div className="mu-row sb">
      <b className="mu-chartt">{title}</b>
      <span className="mu-legend">
        {SERIES.map((s) => (
          <span key={s.key}>
            <i style={{ background: s.color }} /> {s.label}
          </span>
        ))}
      </span>
    </div>
  )
}

type Datum = { b: string; cash: number; inst: number; fund: number; plan: Record<SKey, number> }

function StackedBars({ data }: { data: Datum[] }) {
  const [hover, setHover] = useState<number | null>(null)
  const W = 460
  const H = 240
  const pad = { l: 40, r: 8, t: 10, b: 46 }
  const max = Math.max(...data.map((d) => d.cash + d.inst + d.fund)) * 1.1
  const bw = ((W - pad.l - pad.r) / data.length) * 0.56
  const y = (v: number) => pad.t + (H - pad.t - pad.b) * (1 - v / max)
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => max * f)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mu-svg" role="img" aria-label="Net sales by branch, stacked by payment type">
      {ticks.map((tk) => (
        <g key={tk}>
          <line x1={pad.l} x2={W - pad.r} y1={y(tk)} y2={y(tk)} stroke="#f0f0f0" strokeDasharray="3 3" />
          <text x={pad.l - 6} y={y(tk) + 3} fontSize="10" textAnchor="end" fill="#888">
            {Math.round(tk / 1e6)}M
          </text>
        </g>
      ))}
      {data.map((d, i) => {
        const x = pad.l + ((W - pad.l - pad.r) / data.length) * (i + 0.5) - bw / 2
        let acc = 0
        return (
          <g key={d.b} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
            {SERIES.map((s, si) => {
              const v = d[s.key]
              const top = y(acc + v)
              const h = y(acc) - top
              acc += v
              return si === SERIES.length - 1 ? (
                <path key={s.key} d={`M${x},${top + h} V${top + 3} Q${x},${top} ${x + 3},${top} H${x + bw - 3} Q${x + bw},${top} ${x + bw},${top + 3} V${top + h} Z`} fill={s.color} opacity={hover === null || hover === i ? 1 : 0.5} />
              ) : (
                <rect key={s.key} x={x} y={top} width={bw} height={h} fill={s.color} opacity={hover === null || hover === i ? 1 : 0.5} />
              )
            })}
            <text x={x + bw / 2} y={H - pad.b + 14} fontSize="10" fill="#666" textAnchor="end" transform={`rotate(-45 ${x + bw / 2} ${H - pad.b + 14})`}>
              {d.b}
            </text>
            {hover === i && (
              <text x={x + bw / 2} y={y(acc) - 6} fontSize="10.5" fontWeight="700" textAnchor="middle" fill="#111">
                {sum(acc / 1e6)}M
              </text>
            )}
          </g>
        )
      })}
    </svg>
  )
}

function Lines({ data }: { data: Datum[] }) {
  const W = 460
  const H = 240
  const pad = { l: 36, r: 12, t: 12, b: 46 }
  const y = (v: number) => pad.t + (H - pad.t - pad.b) * (1 - v / 120)
  const x = (i: number) => pad.l + ((W - pad.l - pad.r) / Math.max(1, data.length - 1)) * i
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mu-svg" role="img" aria-label="Plan completion by branch">
      {[0, 30, 60, 90, 120].map((v) => (
        <g key={v}>
          <line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} stroke="#f0f0f0" strokeDasharray="3 3" />
          <text x={pad.l - 6} y={y(v) + 3} fontSize="10" textAnchor="end" fill="#888">
            {v}%
          </text>
        </g>
      ))}
      {SERIES.map((s) => (
        <g key={s.key}>
          <path d={data.map((d, i) => `${i ? 'L' : 'M'}${data.length === 1 ? W / 2 : x(i)},${y(d.plan[s.key])}`).join(' ')} fill="none" stroke={s.color} strokeWidth="2" />
          {data.map((d, i) => (
            <circle key={d.b} cx={data.length === 1 ? W / 2 : x(i)} cy={y(d.plan[s.key])} r="3" fill="#fff" stroke={s.color} strokeWidth="2">
              <title>
                {d.b} · {s.label}: {d.plan[s.key].toFixed(1)}%
              </title>
            </circle>
          ))}
        </g>
      ))}
      {data.map((d, i) => (
        <text key={d.b} x={data.length === 1 ? W / 2 : x(i)} y={H - pad.b + 14} fontSize="10" fill="#666" textAnchor="end" transform={`rotate(-45 ${data.length === 1 ? W / 2 : x(i)} ${H - pad.b + 14})`}>
          {d.b}
        </text>
      ))}
    </svg>
  )
}
