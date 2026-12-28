'use client'

import { List, X } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { MiniShell, Overlay, type NavGroup } from '../shell/MiniShell'
import { CONTRACTS, PLANS, PRODUCTS, RATE, TODAY, addMonths, allocate, calcPlan, daysBetween, dmy, schedule, toFixed2, usd, type Contract, type Row } from './data'

// The real app has no sidebar: a small button opens a drawer menu. The shell's sidebar is hidden by the theme.
const NAV: NavGroup[] = [{ items: [] }]
const MENU: { label: string; children?: { id: string; label: string; live?: boolean }[]; id?: string }[] = [
  { label: 'Dashboard', id: 'dashboard' },
  { label: 'Sales', children: [{ id: 'sale', label: 'Sale (cash)' }, { id: 'instalment', label: 'Instalment', live: true }] },
  { label: 'Clients', children: [{ id: 'active', label: 'Active clients' }, { id: 'inactive', label: 'Inactive clients' }] },
  { label: 'Collectors', children: [{ id: 'recovery', label: 'Collections', live: true }, { id: 'rep', label: 'Collection report' }, { id: 'sms', label: 'SMS' }] },
  { label: 'Warehouse movement', children: [{ id: 'purchases', label: 'Purchases' }, { id: 'balance', label: 'Stock balance' }] },
  { label: 'Credit calculator', id: 'calc' },
  { label: 'Cash desk', children: [{ id: 'out', label: 'Outgoing payment' }, { id: 'rate', label: 'Dollar rate' }] },
]

const totals = (c: Contract) => {
  const total = c.schedule.reduce((s, r) => s + r.amount, 0)
  const paid = c.schedule.reduce((s, r) => s + r.paid, 0)
  const toDate = c.schedule.filter((r) => r.date <= TODAY).reduce((s, r) => s + r.amount - r.paid, 0)
  const nextUnpaid = c.schedule.find((r) => r.paid < r.amount)
  return { total, paid, debt: toFixed2(total - paid), toDate: toFixed2(Math.max(0, toDate)), monthly: c.schedule[1]?.amount ?? 0, due: nextUnpaid?.date ?? null }
}

export function MacDemo() {
  const [screen, setScreen] = useState<'instalment' | 'create' | 'view' | 'recovery'>('instalment')
  const [contracts, setContracts] = useState<Contract[]>(CONTRACTS)
  const [viewId, setViewId] = useState<number | null>(null)
  const [drawer, setDrawer] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const t = useRef<number | undefined>(undefined)
  const flash = (s: string) => {
    setToast(s)
    window.clearTimeout(t.current)
    t.current = window.setTimeout(() => setToast(null), 2600)
  }
  const back = useRef<'instalment' | 'recovery'>('instalment')
  const open = (id: number, from: 'instalment' | 'recovery') => {
    back.current = from
    setViewId(id)
    setScreen('view')
  }
  const contract = contracts.find((c) => c.id === viewId)

  return (
    <MiniShell
      theme="app-mac"
      brand={null}
      groups={NAV}
      active=""
      onNav={() => {}}
      header={
        <>
          <button type="button" className="mc-menubtn" aria-label="Open menu" aria-expanded={drawer} onClick={() => setDrawer(true)}>
            <List size={14} />
          </button>
          <span className="sp" />
          <span className="mc-av">A</span>
          <b className="mc-name">Admin Demo</b>
        </>
      }
      overlay={
        <>
          {toast && (
            <div className="mc-toast" role="status">
              {toast}
            </div>
          )}
          {drawer && (
            <Drawer
              active={screen === 'view' ? back.current : screen === 'create' ? 'instalment' : screen}
              onPick={(id) => {
                setScreen(id as 'instalment' | 'recovery')
                setDrawer(false)
              }}
              onClose={() => setDrawer(false)}
            />
          )}
        </>
      }
    >
      <div className="mc-card">
        {screen === 'instalment' && <InstalmentList contracts={contracts} onOpen={(id) => open(id, 'instalment')} onAdd={() => setScreen('create')} />}
        {screen === 'create' && (
          <CreateInstalment
            onBack={() => setScreen('instalment')}
            onCreate={(c) => {
              setContracts((cs) => [c, ...cs])
              flash('Instalment created')
              open(c.id, 'instalment')
            }}
          />
        )}
        {screen === 'view' && contract && (
          <ViewContract
            c={contract}
            onBack={() => setScreen(back.current)}
            onChange={(c) => setContracts((cs) => cs.map((x) => (x.id === c.id ? c : x)))}
            onCancel={() => {
              setContracts((cs) => cs.filter((x) => x.id !== contract.id))
              flash('Sale cancelled')
              setScreen(back.current)
            }}
            flash={flash}
          />
        )}
        {screen === 'recovery' && <Recovery contracts={contracts} onOpen={(id) => open(id, 'recovery')} flash={flash} />}
      </div>
    </MiniShell>
  )
}

function Drawer({ active, onPick, onClose }: { active: string; onPick: (id: string) => void; onClose: () => void }) {
  const [openGroup, setOpenGroup] = useState<string | null>(active === 'recovery' ? 'Collectors' : 'Sales')
  return (
    <div className="mc-drawer-bg" onClick={onClose}>
      <nav className="mc-drawer" aria-label="Menu" onClick={(e) => e.stopPropagation()}>
        <b>Menu</b>
        {MENU.map((m) =>
          m.children ? (
            <div key={m.label} className="mc-grp">
              <button type="button" className={`mc-mi${openGroup === m.label ? ' open' : ''}`} onClick={() => setOpenGroup(openGroup === m.label ? null : m.label)}>
                {m.label} {openGroup === m.label ? '<' : '>'}
              </button>
              {openGroup === m.label &&
                m.children.map((c) => (
                  <button key={c.id} type="button" className={`mc-mi sub${active === c.id ? ' on' : ''}`} disabled={!c.live} title={c.live ? undefined : 'Not in this demo'} onClick={() => onPick(c.id)}>
                    {c.label}
                  </button>
                ))}
            </div>
          ) : (
            <button key={m.label} type="button" className="mc-mi" disabled title="Not in this demo">
              {m.label}
            </button>
          ),
        )}
        <button type="button" className="mc-mi" onClick={onClose}>
          Close
        </button>
      </nav>
    </div>
  )
}

/* ---------------- Instalment list ---------------- */

function InstalmentList({ contracts, onOpen, onAdd }: { contracts: Contract[]; onOpen: (id: number) => void; onAdd: () => void }) {
  const [q, setQ] = useState('')
  const [imei, setImei] = useState('')
  const rows = contracts.filter((c) => c.client.toLowerCase().includes(q.toLowerCase()) && c.imei.includes(imei))
  return (
    <>
      <h3 className="mc-title">Instalment</h3>
      <div className="mc-filters">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Client" aria-label="Client" />
        <input value={imei} onChange={(e) => setImei(e.target.value)} placeholder="IMEI" aria-label="IMEI" />
        <input type="date" aria-label="Date from" />
        <button type="button" className="mc-btn">
          Search
        </button>
        <span className="sp" />
        <button type="button" className="mc-btn" onClick={onAdd}>
          + Add
        </button>
      </div>
      <div className="mc-tablewrap">
        <table className="mc-table">
          <thead>
            <tr>
              <th>Client code</th>
              <th>Client name</th>
              <th>IMEI</th>
              <th>Product</th>
              <th>Protection account</th>
              <th>Debt to date</th>
              <th>Total debt</th>
              <th>Monthly payment</th>
              <th>Sale date</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => {
              const t = totals(c)
              return (
                <tr key={c.id} onClick={() => onOpen(c.id)} tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && onOpen(c.id)}>
                  <td>{c.clientCode}</td>
                  <td className="ink">{c.client}</td>
                  <td>…{c.imei.slice(-6)}</td>
                  <td>{c.product}</td>
                  <td>{c.icloud}</td>
                  <td className={t.toDate > 0 ? 'red' : undefined}>{usd(t.toDate)}</td>
                  <td>{usd(t.debt)}</td>
                  <td>{usd(t.monthly)}</td>
                  <td>{dmy(c.saleDate)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {rows.length === 0 && <p className="mc-empty">No information!</p>}
      </div>
    </>
  )
}

/* ---------------- Create instalment ---------------- */

function CreateInstalment({ onBack, onCreate }: { onBack: () => void; onCreate: (c: Contract) => void }) {
  const [warehouse, setWarehouse] = useState('')
  const [client, setClient] = useState('New Demo Client')
  const [product, setProduct] = useState(0)
  const [cost, setCost] = useState(PRODUCTS[0].cost)
  const [first, setFirst] = useState(200)
  const [months, setMonths] = useState(6)
  const [rows, setRows] = useState<Row[] | null>(null)
  const [tried, setTried] = useState(false)
  const plan = PLANS.find((p) => p.months === months)!
  const calc = calcPlan(cost, first, months, plan.percent)
  const price = rows ? toFixed2(rows.reduce((s, r) => s + r.amount, 0)) : calc.price

  const calculate = () => setRows(schedule(TODAY, first, months, calc.monthly))
  const reset = () => setRows(null)

  return (
    <>
      <h3 className="mc-title">Add instalment</h3>
      <div className="mc-form">
        <label className={tried && !warehouse ? 'bad' : undefined}>
          Warehouse
          <select value={warehouse} onChange={(e) => setWarehouse(e.target.value)}>
            <option value="">Select warehouse</option>
            <option>Main store</option>
            <option>Branch 2</option>
          </select>
          {tried && !warehouse && <small>Please select a warehouse. Required field.</small>}
        </label>
        <label>
          Client
          <input value={client} onChange={(e) => setClient(e.target.value)} />
        </label>
        <label>
          Product
          <select
            value={product}
            onChange={(e) => {
              const i = Number(e.target.value)
              setProduct(i)
              setCost(PRODUCTS[i].cost)
              reset()
            }}
          >
            {PRODUCTS.map((p, i) => (
              <option key={p.imei} value={i}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          IMEI
          <input value={PRODUCTS[product].imei} readOnly />
        </label>
        <label>
          Guarantor
          <input placeholder="Guarantor's name" />
        </label>
        <label>
          Cost price (USD)
          <input inputMode="decimal" value={cost} onChange={(e) => { setCost(Number(e.target.value) || 0); reset() }} />
        </label>
        <label>
          First payment (USD)
          <input inputMode="decimal" value={first} onChange={(e) => { setFirst(Number(e.target.value) || 0); reset() }} />
        </label>
        <label>
          Month
          <select value={months} onChange={(e) => { setMonths(Number(e.target.value)); reset() }}>
            {PLANS.map((p) => (
              <option key={p.months} value={p.months}>
                {p.months} oy · +{p.percent}%
              </option>
            ))}
          </select>
        </label>
        <label>
          Price
          <input value={usd(price)} readOnly className="ro" />
        </label>
      </div>
      <p className="mc-formula">
        ({usd(cost)} − {usd(first)}) × {(1 + plan.percent / 100).toFixed(2)} = <b>{usd(calc.financed)}</b> over {months} months → <b>{usd(calc.monthly)}</b> a month
      </p>
      <div className="mc-row">
        <button type="button" className="mc-btn" onClick={calculate}>
          Calculate
        </button>
      </div>
      {rows && (
        <div className="mc-tablewrap narrow">
          <table className="mc-table">
            <thead>
              <tr>
                <th>N</th>
                <th>Date</th>
                <th>Payment</th>
                <th>Paid</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={r.n}>
                  <td>{r.n}</td>
                  <td>
                    <input
                      type="date"
                      value={r.date}
                      aria-label={`Date of payment ${r.n}`}
                      onChange={(e) => setRows((rs) => rs!.map((x, j) => (j < i ? x : { ...x, date: j === i ? e.target.value : addMonths(e.target.value, j - i) })))}
                    />
                  </td>
                  <td>
                    {i <= 1 ? (
                      <input
                        inputMode="decimal"
                        value={r.amount}
                        aria-label={i === 0 ? 'First payment' : 'Monthly payment'}
                        onChange={(e) => {
                          const v = Number(e.target.value) || 0
                          setRows((rs) => rs!.map((x, j) => (i === 0 ? (j === 0 ? { ...x, amount: v } : x) : j >= 1 ? { ...x, amount: v } : x)))
                        }}
                      />
                    ) : (
                      usd(r.amount)
                    )}
                  </td>
                  <td>{usd(r.paid)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="mc-row end">
        <button type="button" className="mc-btn red" onClick={onBack}>
          Back
        </button>
        <button
          type="button"
          className="mc-btn"
          disabled={!rows}
          onClick={() => {
            setTried(true)
            if (!warehouse || !rows) return
            onCreate({
              id: 1300 + Math.floor(Math.random() * 90),
              clientCode: 'C01300',
              client,
              phone: '+998 90 000-00-00',
              product: PRODUCTS[product].name,
              imei: PRODUCTS[product].imei,
              icloud: 'demo@icloud.test',
              saleDate: TODAY,
              schedule: rows.filter((r) => r.amount > 0),
              payments: [],
              collector: 'Collector A',
              score: 'New',
              promised: null,
              comment: '',
            })
          }}
        >
          Create
        </button>
      </div>
    </>
  )
}

/* ---------------- Contract view + payment ---------------- */

function ViewContract({ c, onBack, onChange, onCancel, flash }: { c: Contract; onBack: () => void; onChange: (c: Contract) => void; onCancel: () => void; flash: (s: string) => void }) {
  const [pay, setPay] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const [receipt, setReceipt] = useState<number | null>(null)
  const t = totals(c)
  const fields: [string, string][] = [
    ['Full name', c.client],
    ['Product', c.product],
    ['IMEI', c.imei],
    ['Current price', usd(t.total)],
    ['iCloud', c.icloud],
    ['Comment', c.comment || '—'],
  ]
  return (
    <>
      <h3 className="mc-title">Instalment № {c.id}</h3>
      <div className="mc-fields">
        {fields.map(([k, v]) => (
          <div key={k}>
            <small>{k}</small>
            <span>{v}</span>
          </div>
        ))}
      </div>
      <hr className="mc-hr" />
      <div className="mc-row sb">
        <b className="mc-h">Payments</b>
        <span className="mc-row">
          <span>Rate: {RATE.toLocaleString('ru-RU').replace(/ /g, ' ')} UZS</span>
          <span>
            Debt: <b className="red">{usd(t.debt)}</b>
          </span>
          <button type="button" className="mc-btn red" onClick={() => setConfirm(true)}>
            Cancel sale
          </button>
          <button type="button" className="mc-btn pay" disabled={t.debt <= 0} onClick={() => setPay(true)}>
            Pay
          </button>
        </span>
      </div>
      <div className="mc-two">
        <div className="mc-tablewrap">
          <b className="mc-sub">Payment plan</b>
          <table className="mc-table">
            <thead>
              <tr>
                <th>N</th>
                <th>Date</th>
                <th>Payment</th>
                <th>Paid</th>
              </tr>
            </thead>
            <tbody>
              {c.schedule.map((r) => (
                <tr key={r.n} className={r.paid >= r.amount ? 'paid' : r.date <= TODAY ? 'late' : undefined}>
                  <td>{r.n}</td>
                  <td>{dmy(r.date)}</td>
                  <td>{usd(r.amount)}</td>
                  <td>{usd(r.paid)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mc-tablewrap">
          <b className="mc-sub">Actual payments</b>
          <table className="mc-table">
            <thead>
              <tr>
                <th>N</th>
                <th>Date</th>
                <th>Paid</th>
                <th>Rate</th>
                <th>Account</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {c.payments.map((p) => (
                <tr key={p.n}>
                  <td>{p.n}</td>
                  <td>{dmy(p.date)}</td>
                  <td>{usd(p.amount)}</td>
                  <td>{p.rate.toLocaleString('ru-RU').replace(/ /g, ' ')}</td>
                  <td>{p.account}</td>
                  <td>
                    <button type="button" className="mc-pill" onClick={() => setReceipt(p.n)}>
                      download
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {c.payments.length === 0 && <p className="mc-empty">No information!</p>}
        </div>
      </div>
      <div className="mc-row">
        <button type="button" className="mc-btn red" onClick={onBack}>
          Back
        </button>
      </div>

      {pay && (
        <Overlay>
          <PaymentModal
            debt={t.debt}
            onClose={() => setPay(false)}
            onPay={(amount, account, rate, sms) => {
              const n = c.payments.length + 1
              onChange({ ...c, schedule: allocate(c.schedule, amount), payments: [...c.payments, { n, date: TODAY, amount, rate, account }] })
              setPay(false)
              flash(`Payment completed successfully!${sms ? ' SMS sent to the client.' : ''}`)
            }}
          />
        </Overlay>
      )}
      {confirm && (
        <Overlay>
          <div className="mc-modal" role="dialog" aria-modal="true" aria-label="Cancel sale">
            <div className="mc-dialog sm">
              <b>Cancel this sale?</b>
              <p>The device goes back to stock and the payment plan is closed.</p>
              <div className="mc-row end">
                <button type="button" className="mc-btn ghost" onClick={() => setConfirm(false)}>
                  No
                </button>
                <button type="button" className="mc-btn red" onClick={onCancel}>
                  Yes
                </button>
              </div>
            </div>
          </div>
        </Overlay>
      )}
      {receipt !== null && (
        <Overlay>
          <Receipt c={c} n={receipt} onClose={() => setReceipt(null)} />
        </Overlay>
      )}
    </>
  )
}

function PaymentModal({ debt, onClose, onPay }: { debt: number; onClose: () => void; onPay: (usd: number, account: string, rate: number, sms: boolean) => void }) {
  const [rate, setRate] = useState(RATE)
  const [v, setV] = useState({ usd: '', usdCard: '', uzs: '', payme: '', terminal: '' })
  const [sms, setSms] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const n = (s: string) => Number(s.replace(/\s/g, '')) || 0
  const total = toFixed2(n(v.usd) + n(v.usdCard) + (n(v.uzs) + n(v.payme) + n(v.terminal)) / (rate || 1))
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement>) => setV((x) => ({ ...x, [k]: e.target.value }))
  const submit = () => {
    if (Math.abs(rate - RATE) > 501) return setError(`You cannot enter a dollar rate more than 500 above or below ${RATE}.`)
    if (total <= 0) return setError('Enter a payment amount')
    if (total > debt) return setError('Payment amount exceeds the total debt')
    const account = n(v.usd) ? 'USD cash' : n(v.usdCard) ? 'USD card' : n(v.uzs) ? 'UZS cash' : n(v.payme) ? 'Payme / Click' : 'Terminal'
    onPay(total, account, rate, sms)
  }
  return (
    <div className="mc-modal" role="dialog" aria-modal="true" aria-label="Add payment">
      <div className="mc-dialog">
        <div className="mc-row sb">
          <b className="mc-h">Add payment</b>
          <button type="button" className="mc-x" aria-label="Close" onClick={onClose}>
            <X size={16} />
          </button>
        </div>
        <div className="mc-pgrid">
          <label>
            Date
            <input type="date" defaultValue={TODAY} />
          </label>
          <label>
            Rate
            <input inputMode="numeric" value={rate} onChange={(e) => setRate(Number(e.target.value) || 0)} />
          </label>
          <label>
            USD cash
            <input inputMode="decimal" value={v.usd} onChange={set('usd')} placeholder="0" />
          </label>
          <label>
            Accessory cash desk (USD card)
            <input inputMode="decimal" value={v.usdCard} onChange={set('usdCard')} placeholder="0" />
          </label>
          <label>
            UZS cash
            <input inputMode="numeric" value={v.uzs} onChange={set('uzs')} placeholder="0" />
          </label>
          <label>
            Payme / Click card
            <input inputMode="numeric" value={v.payme} onChange={set('payme')} placeholder="0" />
          </label>
          <label>
            Terminal
            <input inputMode="numeric" value={v.terminal} onChange={set('terminal')} placeholder="0" />
          </label>
        </div>
        <p className="mc-total">
          Total payment amount: <b>{usd(total)}</b> <small>· debt {usd(debt)}</small>
        </p>
        <label className="mc-check">
          <input type="checkbox" checked={sms} onChange={(e) => setSms(e.target.checked)} /> Send SMS
        </label>
        {error && (
          <p className="mc-error" role="alert">
            {error}
          </p>
        )}
        <div className="mc-row end">
          <button type="button" className="mc-btn ghost" onClick={onClose}>
            No
          </button>
          <button type="button" className="mc-btn" onClick={submit}>
            Yes
          </button>
        </div>
      </div>
    </div>
  )
}

function Receipt({ c, n, onClose }: { c: Contract; n: number; onClose: () => void }) {
  const p = c.payments.find((x) => x.n === n)!
  return (
    <div className="mc-modal" role="dialog" aria-modal="true" aria-label="Receipt">
      <div className="mc-dialog">
        <div className="mc-receipt">
          <div className="mc-row sb">
            <b>№ {c.id}-{p.n}</b>
            <small>
              {dmy(p.date)} · Instalment {p.n}
            </small>
          </div>
          <h4>Credit payment receipt</h4>
          {(
            [
              ['Payer', c.client],
              ['Phone', c.phone],
              ['Product', c.product],
              ['Amount', `${usd(p.amount)} = ${Math.round(p.amount * p.rate).toLocaleString('ru-RU').replace(/ /g, ' ')} UZS`],
              ['Received by', 'Admin Demo'],
              ['Signature', ''],
            ] as [string, string][]
          ).map(([k, val]) => (
            <div key={k} className="mc-rrow">
              <small>{k}</small>
              <span>{val}</span>
            </div>
          ))}
        </div>
        <div className="mc-row end">
          <button type="button" className="mc-btn ghost" onClick={onClose}>
            Close
          </button>
          <button type="button" className="mc-btn" onClick={onClose}>
            Download PDF
          </button>
        </div>
      </div>
    </div>
  )
}

/* ---------------- Collections ---------------- */

function Recovery({ contracts, onOpen, flash }: { contracts: Contract[]; onOpen: (id: number) => void; flash: (s: string) => void }) {
  const [status, setStatus] = useState<'all' | 'paid' | 'unpaid'>('all')
  const rows = useMemo(
    () =>
      contracts
        .map((c) => {
          const t = totals(c)
          const overdue = c.schedule.find((r) => r.date <= TODAY && r.paid < r.amount)
          const days = overdue ? daysBetween(overdue.date, TODAY) : 0
          const tone = !overdue ? 'paid' : days < 60 ? 'r1' : days < 150 ? 'r2' : 'r3'
          return { c, t, days, tone, due: overdue?.date ?? t.due }
        })
        .filter((r) => (status === 'all' ? true : status === 'paid' ? r.tone === 'paid' : r.tone !== 'paid'))
        .sort((a, b) => b.days - a.days),
    [contracts, status],
  )
  return (
    <>
      <h3 className="mc-title">Collection schedule</h3>
      <div className="mc-filters">
        <input placeholder="Client" aria-label="Client" />
        <input placeholder="IMEI" aria-label="IMEI" />
        <select value={status} onChange={(e) => setStatus(e.target.value as typeof status)} aria-label="Payment status">
          <option value="all">All</option>
          <option value="paid">Paid</option>
          <option value="unpaid">Unpaid</option>
        </select>
        <select aria-label="Collector" defaultValue="">
          <option value="">Collector</option>
        </select>
        <button type="button" className="mc-btn">
          Search
        </button>
      </div>
      <div className="mc-legend">
        <span>
          <i className="r1" /> &lt; 60 days
        </span>
        <span>
          <i className="r2" /> &lt; 150 days
        </span>
        <span>
          <i className="r3" /> &gt; 150 days
        </span>
        <span>
          <i className="paid" /> paid this month
        </span>
      </div>
      <div className="mc-tablewrap">
        <table className="mc-table rec">
          <thead>
            <tr>
              <th>Client code</th>
              <th>Client name</th>
              <th>Product</th>
              <th>Instalment due</th>
              <th>Debt to date</th>
              <th>Total debt</th>
              <th>Due date</th>
              <th>Collector</th>
              <th>Status</th>
              <th>Promised date</th>
              <th>Last comment</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ c, t, tone, due }) => (
              <tr key={c.id} className={tone} onClick={() => onOpen(c.id)} tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && onOpen(c.id)}>
                <td>{c.clientCode}</td>
                <td>{c.client}</td>
                <td>{c.product.split(' · ')[0]}</td>
                <td>{usd(t.monthly)}</td>
                <td>{usd(t.toDate)}</td>
                <td>{usd(t.debt)}</td>
                <td>{due ?? '—'}</td>
                <td>{c.collector}</td>
                <td>{c.score}</td>
                <td>{c.promised ?? '—'}</td>
                <td>{c.comment || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mc-row end">
        <button type="button" className="mc-btn wide" onClick={() => flash('New debtors distributed between collectors')}>
          Distribute new debtors
        </button>
        <button type="button" className="mc-btn wide" onClick={() => flash('All debtors distributed between collectors')}>
          Distribute all debtors
        </button>
      </div>
    </>
  )
}
