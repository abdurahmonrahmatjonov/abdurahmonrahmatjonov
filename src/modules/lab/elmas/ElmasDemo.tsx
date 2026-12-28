'use client'

import {
  Box,
  DollarSign,
  Eye,
  LayoutDashboard,
  Package,
  Plus,
  Printer,
  Save,
  ShoppingCart,
  SquareX,
  Trash2,
  Truck,
  Undo2,
  Users,
  Wallet,
  WalletCards,
  X,
  FilterX,
  Download,
} from 'lucide-react'
import { useMemo, useRef, useState, type ReactNode } from 'react'
import { MiniShell, Overlay, type NavGroup } from '../shell/MiniShell'
import {
  CLIENTS,
  ITEMS,
  ORDERS,
  PROD_ORDERS,
  RATE_UZS,
  RECEIPTS,
  SALESPEOPLE,
  STOCK,
  WAREHOUSES,
  code128,
  itemBy,
  kvmOf,
  num,
  onHandOf,
  orderTotal,
  r3,
  whsName,
  type GoodsReceipt,
  type Item,
  type Order,
  type ProdOrder,
  type Stock,
} from './data'
import './elmas.css'

const NAV: NavGroup[] = [
  {
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'sales', label: 'Sales', icon: ShoppingCart, live: true },
      { id: 'stock', label: 'Stock balances', icon: Box, live: true },
      { id: 'rate', label: 'Rate', icon: DollarSign },
      { id: 'cash', label: 'Cash accounts', icon: WalletCards },
      { id: 'clients', label: 'Clients', icon: Users },
      { id: 'payments', label: 'Payments', icon: Wallet },
      { id: 'transfers', label: 'Stock transfers', icon: Truck },
      { id: 'production', label: 'Production', icon: Package, live: true },
    ],
  },
]

const USER_WHS = '01' // the sales screen is locked to the user's warehouse (getMe.u_Warehouse)
const TODAY = '2026-12-17'
type Flash = (msg: string, bad?: boolean) => void

export function ElmasDemo() {
  const [screen, setScreen] = useState('sales')
  const [lang, setLang] = useState<'uz' | 'ru'>('uz')
  const [stock, setStock] = useState<Stock>(STOCK)
  const [orders, setOrders] = useState<Order[]>(ORDERS)
  const [prod, setProd] = useState<ProdOrder[]>(PROD_ORDERS)
  const [receipts, setReceipts] = useState<GoodsReceipt[]>(RECEIPTS)
  const [toast, setToast] = useState<{ msg: string; bad: boolean } | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const flash: Flash = (msg, bad = false) => {
    setToast({ msg, bad })
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setToast(null), 2800)
  }

  return (
    <MiniShell
      theme="app-elmas"
      brand={
        <b className="el-logo">
          <span aria-hidden>◆</span> ELMAS
        </b>
      }
      groups={NAV}
      active={screen}
      onNav={setScreen}
      header={
        <>
          <b className="el-hlogo">ELMAS</b>
          <span className="sp" />
          <span className="el-lang" role="group" aria-label="Language">
            <i className={lang === 'ru' ? 'r' : undefined} aria-hidden />
            <button type="button" className={lang === 'uz' ? 'on' : undefined} onClick={() => setLang('uz')}>
              Uzb
            </button>
            <button type="button" className={lang === 'ru' ? 'on' : undefined} onClick={() => setLang('ru')}>
              Рус
            </button>
          </span>
          <span className="el-av">D</span>
          <span className="el-user">Demo User</span>
        </>
      }
      overlay={
        toast && (
          <div className={`el-toast${toast.bad ? ' bad' : ''}`} role="status">
            {toast.msg}
          </div>
        )
      }
    >
      {screen === 'sales' && <Sales stock={stock} orders={orders} setOrders={setOrders} flash={flash} />}
      {screen === 'stock' && <Balances stock={stock} flash={flash} />}
      {screen === 'production' && (
        <Production prod={prod} setProd={setProd} receipts={receipts} setReceipts={setReceipts} setStock={setStock} flash={flash} />
      )}
    </MiniShell>
  )
}

/* ---------------- shared bits ---------------- */

function Tabs({ tabs, active, onChange }: { tabs: { id: string; label: string; live?: boolean }[]; active: string; onChange: (id: string) => void }) {
  return (
    <div className="el-tabs" role="tablist">
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={active === t.id}
          className={active === t.id ? 'on' : undefined}
          disabled={!t.live}
          title={t.live ? undefined : `${t.label} (not in this demo)`}
          onClick={() => onChange(t.id)}
        >
          {t.label}
        </button>
      ))}
    </div>
  )
}

function Modal({ title, onClose, wide, children }: { title: ReactNode; onClose: () => void; wide?: boolean; children: ReactNode }) {
  return (
    <Overlay>
      <div className="el-modal" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <div className={`el-dialog${wide ? ' wide' : ''}`} role="dialog" aria-modal="true">
          <div className="el-dhead">
            <b>{title}</b>
            <button type="button" className="el-x" aria-label="Close" onClick={onClose}>
              <X size={16} />
            </button>
          </div>
          {children}
        </div>
      </div>
    </Overlay>
  )
}

/** formatNumberInput: spaced thousands, a dot for decimals, at most 3 of them */
const fmtIn = (n: number) => {
  if (!n) return ''
  const [i, d] = String(r3(n)).split('.')
  return i.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (d ? `.${d}` : '')
}
const parse = (s: string) => Number(s.replace(/\s/g, '').replace(',', '.'))

function NumIn({ value, onChange, disabled, suffix, bad, label }: { value: number; onChange: (v: number) => void; disabled?: boolean; suffix?: string; bad?: boolean; label: string }) {
  const [draft, setDraft] = useState<string | null>(null)
  return (
    <span className={`el-in${bad ? ' bad' : ''}${disabled ? ' dis' : ''}`}>
      <input
        inputMode="decimal"
        aria-label={label}
        disabled={disabled}
        value={draft ?? fmtIn(value)}
        onFocus={() => setDraft(fmtIn(value))}
        onChange={(e) => {
          const raw = e.target.value.replace(/[^\d\s.,]/g, '')
          setDraft(raw)
          const v = parse(raw)
          if (Number.isFinite(v)) onChange(v)
        }}
        onBlur={() => setDraft(null)}
      />
      {suffix && <em>{suffix}</em>}
    </span>
  )
}

/* ---------------- Sales: orders list, add order, receipt ---------------- */

function Sales({ stock, orders, setOrders, flash }: { stock: Stock; orders: Order[]; setOrders: (fn: (o: Order[]) => Order[]) => void; flash: Flash }) {
  const [tab, setTab] = useState('orders')
  const [adding, setAdding] = useState(false)
  const [receipt, setReceipt] = useState<Order | null>(null)
  const [client, setClient] = useState('')
  const [docNum, setDocNum] = useState('')
  const [fresh, setFresh] = useState<number | null>(null)
  const list = orders.filter((o) => o.client.toLowerCase().includes(client.toLowerCase()) && String(o.docNum).includes(docNum.trim()))

  return (
    <div className="el-page">
      <Tabs
        tabs={[
          { id: 'orders', label: 'Sales order', live: true },
          { id: 'invoices', label: 'Sales' },
          { id: 'returns', label: 'Returns' },
          { id: 'reports', label: 'Reports' },
        ]}
        active={tab}
        onChange={setTab}
      />
      <section className="el-card">
        <div className="el-filters">
          <label>
            Client
            <input value={client} onChange={(e) => setClient(e.target.value)} placeholder="Search client" />
          </label>
          <label>
            Document number
            <input value={docNum} onChange={(e) => setDocNum(e.target.value)} inputMode="numeric" />
          </label>
          <label>
            Warehouse
            <select value={USER_WHS} disabled>
              <option value={USER_WHS}>{whsName(USER_WHS)}</option>
            </select>
          </label>
          <span className="el-facts">
            <button type="button" className="el-btn" onClick={() => {
                setClient('')
                setDocNum('')
              }} title="Clear filters">
              <FilterX size={15} aria-hidden /> Clear
            </button>
            <button type="button" className="el-btn sec" onClick={() => setAdding(true)}>
              <Plus size={15} aria-hidden /> Add
            </button>
          </span>
        </div>
        <div className="el-scroll">
          <table className="el-table">
            <thead>
              <tr>
                <th>Document number</th>
                <th>Client</th>
                <th>Date</th>
                <th>Document total</th>
                <th>Discount</th>
                <th>Sales manager</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.map((o) => {
                const total = orderTotal(o)
                return (
                  <tr key={o.docNum} className={fresh === o.docNum ? 'fresh' : undefined}>
                    <td>{o.docNum}</td>
                    <td>{o.client}</td>
                    <td>{o.date.split('-').reverse().join('.')}</td>
                    <td className="num">
                      {num(total * (1 - o.discount / 100), 2)} {o.currency}
                    </td>
                    <td>{o.discount ? `${num(o.discount, 2)}%` : '—'}</td>
                    <td>{o.slp}</td>
                    <td>
                      <button type="button" className="el-btn sec icon" aria-label={`Receipt for order ${o.docNum}`} onClick={() => setReceipt(o)}>
                        <Printer size={15} />
                      </button>
                    </td>
                  </tr>
                )
              })}
              {list.length === 0 && (
                <tr>
                  <td colSpan={7} className="el-empty">
                    No data
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
      {adding && (
        <AddOrder
          stock={stock}
          nextNum={Math.max(...orders.map((o) => o.docNum)) + 1}
          onClose={() => setAdding(false)}
          flash={flash}
          onSave={(o) => {
            setOrders((os) => [o, ...os])
            setFresh(o.docNum)
            setAdding(false)
            flash(`Successfully created · order ${o.docNum}`)
          }}
        />
      )}
      {receipt && <Receipt order={receipt} onClose={() => setReceipt(null)} flash={flash} />}
    </div>
  )
}

type Line = { key: number; code: string; price: number; pcs: number; metr: number; qty: number }
let lineKey = 1
const emptyLine = (): Line => ({ key: lineKey++, code: '', price: 0, pcs: 0, metr: 0, qty: 0 })

function AddOrder({ stock, nextNum, onClose, onSave, flash }: { stock: Stock; nextNum: number; onClose: () => void; onSave: (o: Order) => void; flash: Flash }) {
  const [client, setClient] = useState('')
  const [currency, setCurrency] = useState<'USD' | 'UZS'>('USD')
  const [date, setDate] = useState(TODAY)
  const [car, setCar] = useState('')
  const [slp, setSlp] = useState('')
  const [comments, setComments] = useState('')
  const [pct, setPct] = useState(0)
  const [lines, setLines] = useState<Line[]>(() => [
    { key: lineKey++, code: 'CP-2030-LT', price: 9.5, pcs: 2, metr: 6, qty: 12 },
    emptyLine(),
  ])
  const [tried, setTried] = useState(false)

  const cur = currency === 'UZS' ? RATE_UZS : 1
  const docTotal = lines.reduce((s, l) => s + l.qty * l.price || 0, 0)
  const discAmount = (pct * docTotal) / 100
  const onHand = (code: string) => onHandOf(stock, USER_WHS, code)

  const patch = (key: number, fn: (l: Line, i: Item) => Line) =>
    setLines((ls) =>
      ls.map((l) => {
        const it = itemBy(l.code)
        return l.key === key && it ? fn(l, it) : l
      }),
    )
  // the three linked inputs from Modals/Sales/Add: pieces, metres and m² each drive the other two
  const edit = {
    pcs: (v: number) => (l: Line, i: Item): Line => ({ ...l, pcs: v, qty: kvmOf(i) * v, metr: (kvmOf(i) * v) / i.eni }),
    metr: (v: number) => (l: Line, i: Item): Line => ({ ...l, metr: v, qty: v * i.eni, pcs: (v * i.eni) / kvmOf(i) }),
    qty: (v: number) => (l: Line, i: Item): Line => ({ ...l, qty: v, pcs: v / kvmOf(i) || 0, metr: v / i.eni || 0 }),
  }
  const pick = (key: number, code: string) => {
    const it = itemBy(code)
    setLines((ls) => ls.map((l) => (l.key === key ? (it ? { ...l, code, price: r3(it.priceKvm * cur), pcs: 0, metr: 0, qty: 0 } : { ...emptyLine(), key }) : l)))
  }
  const switchCurrency = (c: 'USD' | 'UZS') => {
    const k = c === currency ? 1 : c === 'UZS' ? RATE_UZS : 1 / RATE_UZS
    setCurrency(c)
    setLines((ls) => ls.map((l) => ({ ...l, price: c === 'UZS' ? Math.round(l.price * k) : r3(l.price * k) })))
  }

  const notWhole = (l: Line) => itemBy(l.code)?.type === 'Donalik' && l.pcs > 0 && !Number.isInteger(r3(l.pcs))
  const exceeded = (l: Line, slack: number) => !!l.code && l.qty > onHand(l.code) + slack
  const lineBad = (l: Line) => !l.code || !l.qty || !l.price || !l.pcs || notWhole(l) || exceeded(l, 0.1)
  const invalid = !client || !date || !currency || lines.length === 0 || lines.some(lineBad)

  const submit = () => {
    setTried(true)
    if (invalid) return flash('Error! Please fill in all required fields.', true)
    onSave({
      docNum: nextNum,
      client: CLIENTS.find((c) => c.code === client)!.name,
      date,
      currency,
      rate: RATE_UZS,
      slp: slp || '—',
      discount: r3(pct),
      lines: lines.map((l) => ({ code: l.code, qty: r3(l.qty), pcs: r3(l.pcs), price: l.price })),
    })
  }

  const used = new Set(lines.map((l) => l.code))

  return (
    <Modal title="New sales order" onClose={onClose} wide>
      <div className="el-form">
        <label className={tried && !client ? 'bad' : undefined}>
          Client *
          <select value={client} onChange={(e) => setClient(e.target.value)}>
            <option value="">Select client</option>
            {CLIENTS.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Warehouse *
          <select value={USER_WHS} disabled>
            <option value={USER_WHS}>{whsName(USER_WHS)}</option>
          </select>
        </label>
        <label>
          Currency *
          <select value={currency} onChange={(e) => switchCurrency(e.target.value as 'USD' | 'UZS')}>
            <option value="USD">US Dollar</option>
            <option value="UZS">Uzbek sum</option>
          </select>
        </label>
        <label>
          Date *
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <label>
          Car number
          <input value={car} onChange={(e) => setCar(e.target.value)} placeholder="01 A 000 AA" />
        </label>
        <label>
          Rate
          <input value={num(RATE_UZS)} disabled />
        </label>
        <label>
          Discount percent
          <NumIn label="Discount percent" value={pct} suffix="%" onChange={(v) => setPct(Math.min(100, v))} />
        </label>
        <label>
          Discount amount
          <NumIn label="Discount amount" value={discAmount} suffix={currency} onChange={(v) => setPct(docTotal ? (v / docTotal) * 100 : 0)} />
        </label>
        <label>
          Sales manager
          <select value={slp} onChange={(e) => setSlp(e.target.value)}>
            <option value="">Select</option>
            {SALESPEOPLE.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
      </div>
      <label className="el-comment">
        Comments
        <textarea rows={2} value={comments} onChange={(e) => setComments(e.target.value)} />
      </label>

      <div className="el-scroll">
        <table className="el-table lines">
          <thead>
            <tr>
              <th>Item name</th>
              <th>Price (m²)</th>
              <th>Pieces</th>
              <th>Metre</th>
              <th>m²</th>
              <th>On hand</th>
              <th>Line total</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((l) => {
              const it = itemBy(l.code)
              const oh = l.code ? onHand(l.code) : 0
              return (
                <tr key={l.key}>
                  <td>
                    <select value={l.code} onChange={(e) => pick(l.key, e.target.value)} aria-label="Item" className={tried && !l.code ? 'bad' : undefined}>
                      <option value="">Search items...</option>
                      {ITEMS.filter((i) => i.code === l.code || !used.has(i.code)).map((i) => (
                        <option key={i.code} value={i.code}>
                          {i.name}
                        </option>
                      ))}
                    </select>
                    {it && (
                      <small className="el-sub">
                        {it.type === 'Donalik' ? 'By piece' : 'Roll, by metre'} · {it.eni} × {it.boyi} m
                      </small>
                    )}
                  </td>
                  <td>
                    <NumIn label="Price per m²" value={l.price} disabled={!it} suffix={currency} bad={tried && !!it && !l.price} onChange={(v) => setLines((ls) => ls.map((x) => (x.key === l.key ? { ...x, price: v } : x)))} />
                  </td>
                  <td>
                    <NumIn label="Pieces" value={l.pcs} disabled={!it || it.type === 'Metrlik'} suffix="pcs" bad={notWhole(l) || (tried && !!it && !l.pcs)} onChange={(v) => patch(l.key, edit.pcs(v))} />
                    {notWhole(l) && <span className="el-err">Pieces must be a whole number</span>}
                  </td>
                  <td>
                    <NumIn label="Metre" value={l.metr} disabled={!it || it.type === 'Donalik'} suffix="m" onChange={(v) => patch(l.key, edit.metr(v))} />
                  </td>
                  <td>
                    <NumIn label="Square metres" value={l.qty} disabled={!it} suffix="m²" bad={exceeded(l, 0.01) || (tried && !!it && !l.qty)} onChange={(v) => patch(l.key, edit.qty(v))} />
                    {exceeded(l, 0.01) && <span className="el-err">Quantity exceeds the available stock</span>}
                  </td>
                  <td className="num">{it ? (it.type === 'Donalik' ? `${num(oh / kvmOf(it))} pcs` : `${num(oh / it.eni)} m`) : ''}</td>
                  <td className="num b">
                    {num(Math.round(l.qty * l.price * 100) / 100, 2) || 0} {currency}
                  </td>
                  <td>
                    <button type="button" className="el-btn pri icon" aria-label="Remove row" onClick={() => setLines((ls) => ls.filter((x) => x.key !== l.key))}>
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <div className="el-row sb">
        <button type="button" className="el-btn sec" onClick={() => setLines((ls) => [...ls, emptyLine()])}>
          <Plus size={15} aria-hidden /> Add new row
        </button>
        <span className="el-totals">
          <span className="el-tag blue">
            Total without discount: {num(docTotal, 2)} {currency}
          </span>
          <span className="el-tag blue">
            Total with discount: {num(docTotal - discAmount, 2)} {currency}
          </span>
        </span>
      </div>
      <div className="el-row end">
        <button type="button" className="el-btn pri" onClick={onClose}>
          <Undo2 size={15} aria-hidden /> Back
        </button>
        <button type="button" className="el-btn sec" onClick={submit}>
          <Save size={15} aria-hidden /> Add
        </button>
      </div>
    </Modal>
  )
}

/** PrintChek: every amount in sum, USD lines times the doc rate */
function Receipt({ order, onClose, flash }: { order: Order; onClose: () => void; flash: Flash }) {
  const k = order.currency === 'USD' ? order.rate : 1
  const total = orderTotal(order) * (1 - order.discount / 100)
  const infos = [
    ['Invoice number', order.docNum],
    ['Shop', whsName(USER_WHS)],
    ['Date', `${order.date} 10:24:00`],
    ['Work hours', '08:00 - 22:00'],
    ['Salesman', 'Demo User'],
    ['Client', order.client],
  ]
  return (
    <Modal title="Receipt" onClose={onClose}>
      <div className="el-receipt">
        {infos.map(([t, v]) => (
          <p key={t}>
            <b>{t} :</b> {v}
          </p>
        ))}
        <hr />
        {order.lines.map((l, i) => (
          <div key={i} className="el-rline">
            <b>
              {i + 1}. {itemBy(l.code)?.name}
            </b>
            <span>
              <span>
                {num(l.qty)} m² x {num(l.price * k, 0)} SUM
              </span>
              <i aria-hidden />
              <span>{num(l.qty * l.price * k, 0)} SUM</span>
            </span>
          </div>
        ))}
        {order.discount > 0 && (
          <div className="el-rline">
            <span>
              <span>Discount {num(order.discount, 2)}%</span>
              <i aria-hidden />
              <span>−{num((orderTotal(order) * order.discount * k) / 100, 0)} SUM</span>
            </span>
          </div>
        )}
        <hr />
        <div className="el-rline">
          <span className="b">
            <span>Total</span>
            <i aria-hidden />
            <span>{num(total * k, 0)} SUM</span>
          </span>
        </div>
        <hr />
        <p className="el-thanks">Thank you for your purchase!</p>
      </div>
      <div className="el-row end">
        <button type="button" className="el-btn sec" onClick={() => flash('Receipt PDF ready · 100 mm roll')}>
          <Download size={15} aria-hidden /> Download receipt
        </button>
      </div>
    </Modal>
  )
}

/* ---------------- Stock balances (Reports: item/details) ---------------- */

function Balances({ stock, flash }: { stock: Stock; flash: Flash }) {
  const blank = { code: '', name: '', batch: '', quality: '', size: '', design: '' }
  const [f, setF] = useState(blank)
  const [whs, setWhs] = useState(USER_WHS)
  const [view, setView] = useState<Item | null>(null)
  const has = (a: string, b: string) => a.toLowerCase().includes(b.trim().toLowerCase())

  const rows = ITEMS.filter((i) => stock[whs]?.[i.code]?.length).filter(
    (i) =>
      has(i.code, f.code) &&
      has(i.name, f.name) &&
      has(i.quality, f.quality) &&
      has(i.size, f.size) &&
      has(i.design, f.design) &&
      (!f.batch.trim() || stock[whs][i.code].some((b) => has(b.batch, f.batch))),
  )
  const totalKvm = rows.reduce((s, i) => s + onHandOf(stock, whs, i.code), 0)
  const totalPcs = rows.reduce((s, i) => s + onHandOf(stock, whs, i.code) / kvmOf(i), 0)
  const field = (k: keyof typeof blank, label: string) => (
    <label>
      {label}
      <input value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
    </label>
  )

  return (
    <div className="el-page">
      <section className="el-card">
        <div className="el-filters">
          {field('code', 'Item code')}
          {field('name', 'Item name')}
          {field('batch', 'Batch number')}
          <label>
            Warehouse
            <select value={whs} onChange={(e) => setWhs(e.target.value)}>
              {WAREHOUSES.map((w) => (
                <option key={w.code} value={w.code}>
                  {w.name}
                </option>
              ))}
            </select>
          </label>
          {field('quality', 'Quality')}
          {field('size', 'Size')}
          {field('design', 'Design code')}
          <span className="el-facts">
            <button type="button" className="el-btn" onClick={() => setF(blank)}>
              <FilterX size={15} aria-hidden /> Clear
            </button>
          </span>
        </div>
        <div className="el-row end">
          <button type="button" className="el-btn sec" onClick={() => flash(`Stock report PDF · ${whsName(whs)} · ${rows.length} items`)}>
            <Download size={15} aria-hidden /> Download PDF
          </button>
        </div>
        <div className="el-row end">
          <span className="el-tag blue">Total (m²) : {num(totalKvm)} kv.m</span>
          <span className="el-tag blue">Total (pcs) : {num(totalPcs)} pcs</span>
        </div>
        <div className="el-scroll">
          <table className="el-table">
            <thead>
              <tr>
                <th>Item name</th>
                <th>Quality</th>
                <th>Design code</th>
                <th>Size</th>
                <th>On hand (pcs)</th>
                <th>On hand (m)</th>
                <th>Price per m²</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((i) => {
                const oh = onHandOf(stock, whs, i.code)
                return (
                  <tr key={i.code}>
                    <td className="l">
                      {i.name}
                      <small className="el-sub">{i.code}</small>
                    </td>
                    <td>{i.quality}</td>
                    <td>{i.design}</td>
                    <td>{i.size}</td>
                    <td className="num">{num(oh / kvmOf(i))} pcs</td>
                    <td className="num">{num(oh / i.eni)} m</td>
                    <td className="num">{num(i.priceKvm, 2)}</td>
                    <td>
                      <button type="button" className="el-btn icon" aria-label={`Batches of ${i.name}`} onClick={() => setView(i)}>
                        <Eye size={15} />
                      </button>
                    </td>
                  </tr>
                )
              })}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={8} className="el-empty">
                    No data
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
      {view && (
        <Modal title={`${view.name} · ${whsName(whs)}`} onClose={() => setView(null)}>
          <div className="el-scroll">
            <table className="el-table">
              <thead>
                <tr>
                  <th>Batch number</th>
                  <th>Quantity (m²)</th>
                  <th>Quantity (pcs)</th>
                  <th>Quantity (m)</th>
                </tr>
              </thead>
              <tbody>
                {(stock[whs][view.code] ?? []).map((b) => (
                  <tr key={b.batch}>
                    <td className="mono">{b.batch}</td>
                    <td className="num">{num(b.qty)}</td>
                    <td className="num">{num(b.qty / kvmOf(view))}</td>
                    <td className="num">{num(b.qty / view.eni)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Modal>
      )}
    </div>
  )
}

/* ---------------- Production: orders, receive, goods receipt, barcode labels ---------------- */

/** originalPickQty = divideWithPrecision(plannedQty, u_TotalKvm) */
const pcsOf = (qty: number, code: string) => {
  const it = itemBy(code)
  return it ? r3(qty / kvmOf(it)) : 0
}
const STATUS = { R: 'Released', C: 'Completed' }

function Production({
  prod,
  setProd,
  receipts,
  setReceipts,
  setStock,
  flash,
}: {
  prod: ProdOrder[]
  setProd: (fn: (p: ProdOrder[]) => ProdOrder[]) => void
  receipts: GoodsReceipt[]
  setReceipts: (fn: (r: GoodsReceipt[]) => GoodsReceipt[]) => void
  setStock: (fn: (s: Stock) => Stock) => void
  flash: Flash
}) {
  const [tab, setTab] = useState('orders')
  const [editing, setEditing] = useState(false)
  const [sel, setSel] = useState<Record<number, number>>({}) // docEntry → receiving pieces
  const [open, setOpen] = useState<GoodsReceipt | null>(null)
  const batchSeq = useRef(70)

  const remainPcs = (o: ProdOrder) => r3(pcsOf(o.planned, o.code) - pcsOf(o.done, o.code))
  const kvm = (o: ProdOrder) => kvmOf(itemBy(o.code)!)
  const selected = prod.filter((o) => o.docEntry in sel)

  const toggle = (o: ProdOrder, on: boolean) =>
    setSel((s) => {
      const n = { ...s }
      if (on) n[o.docEntry] = remainPcs(o)
      else delete n[o.docEntry]
      return n
    })

  const receive = () => {
    if (!selected.length || selected.some((o) => r3(sel[o.docEntry] * kvm(o)) === 0)) return flash('Error! Please fill in the quantity for all lines', true)
    const docNum = Math.max(...receipts.map((r) => r.docNum)) + 1
    const lines = selected.map((o) => ({ code: o.code, qty: r3(sel[o.docEntry] * kvm(o)), batch: `EL2612-${String(batchSeq.current++).padStart(4, "0")}`, whs: o.whs }))
    const doc: GoodsReceipt = { docEntry: docNum, docNum, date: TODAY, whs: selected[0].whs, lines: lines.map(({ code, qty, batch }) => ({ code, qty, batch })) }
    setProd((ps) =>
      ps.map((o) => {
        if (!(o.docEntry in sel)) return o
        const done = r3(o.done + sel[o.docEntry] * kvm(o))
        return { ...o, done, status: done >= o.planned ? 'C' : 'R' }
      }),
    )
    setStock((s) => {
      const n: Stock = { ...s }
      for (const l of lines) n[l.whs] = { ...n[l.whs], [l.code]: [...(n[l.whs]?.[l.code] ?? []), { batch: l.batch, qty: l.qty }] }
      return n
    })
    setReceipts((r) => [doc, ...r])
    setSel({})
    setEditing(false)
    flash(`Successfully created · goods receipt ${docNum}`)
    setTab('goods')
    setOpen(doc)
  }

  const visible = editing ? prod.filter((o) => o.status === 'R') : prod

  return (
    <div className="el-page">
      <Tabs
        tabs={[
          { id: 'orders', label: 'Production orders', live: true },
          { id: 'goods', label: 'Produced goods', live: true },
        ]}
        active={tab}
        onChange={(t) => {
          setTab(t)
          setEditing(false)
          setSel({})
        }}
      />
      {tab === 'orders' ? (
        <section className="el-card">
          {editing && (
            <div className="el-picked">
              <div className="el-row sb">
                <b>Selected documents ({selected.length})</b>
                {selected.length > 0 && (
                  <button type="button" className="el-link" onClick={() => setSel({})}>
                    Clear all <Trash2 size={13} aria-hidden />
                  </button>
                )}
              </div>
              {selected.length ? (
                <div className="el-chips">
                  {selected.map((o) => (
                    <span key={o.docEntry}>
                      #{o.docNum}
                      <button type="button" aria-label={`Remove ${o.docNum}`} onClick={() => toggle(o, false)}>
                        <SquareX size={15} />
                      </button>
                    </span>
                  ))}
                </div>
              ) : (
                <p className="el-none">Nothing selected</p>
              )}
            </div>
          )}
          <div className="el-row end">
            <button
              type="button"
              className="el-btn sec"
              disabled={editing && !selected.length}
              onClick={() => (editing ? receive() : setEditing(true))}
            >
              {editing ? <Save size={15} aria-hidden /> : <Plus size={15} aria-hidden />}
              {editing ? 'Save' : 'Receive production orders'}
            </button>
            {editing && (
              <button type="button" className="el-btn pri" onClick={() => {
                  setEditing(false)
                  setSel({})
                }}>
                <X size={15} aria-hidden /> Cancel
              </button>
            )}
          </div>
          <div className="el-scroll">
            <table className="el-table">
              <thead>
                {editing ? (
                  <tr>
                    <th />
                    <th>Document number</th>
                    <th>Item</th>
                    <th>Remaining (pcs)</th>
                    <th>Client</th>
                    <th>Receiving (pcs)</th>
                    <th>Receiving (m²)</th>
                    <th>Remaining (m²)</th>
                    <th>Planned (m²)</th>
                    <th>Completed (m²)</th>
                  </tr>
                ) : (
                  <tr>
                    <th>Document number</th>
                    <th>Date</th>
                    <th>Item</th>
                    <th>Client</th>
                    <th>Planned (m²)</th>
                    <th>Planned (pcs)</th>
                    <th>Completed (m²)</th>
                    <th>Completed (pcs)</th>
                    <th>Remaining (m²)</th>
                    <th>Remaining (pcs)</th>
                    <th>Rejected (m²)</th>
                    <th>Warehouse</th>
                    <th>Status</th>
                  </tr>
                )}
              </thead>
              <tbody>
                {visible.map((o) => {
                  const name = itemBy(o.code)?.name
                  const on = o.docEntry in sel
                  if (editing)
                    return (
                      <tr key={o.docEntry} className={on ? 'picked' : undefined}>
                        <td>
                          <input type="checkbox" checked={on} onChange={(e) => toggle(o, e.target.checked)} aria-label={`Select ${o.docNum}`} />
                        </td>
                        <td>{o.docNum}</td>
                        <td className="l">{name}</td>
                        <td className="num">{num(remainPcs(o))}</td>
                        <td>{o.client}</td>
                        <td>
                          {on ? (
                            <NumIn label="Receiving pieces" value={sel[o.docEntry]} suffix="pcs" bad={!sel[o.docEntry]} onChange={(v) => setSel((s) => ({ ...s, [o.docEntry]: v }))} />
                          ) : (
                            num(remainPcs(o))
                          )}
                        </td>
                        <td className="num b">{on ? num(r3(sel[o.docEntry] * kvm(o))) : num(r3(o.planned - o.done))}</td>
                        <td className="num">{num(r3(o.planned - o.done))}</td>
                        <td className="num">{num(o.planned)}</td>
                        <td className="num">{num(o.done)}</td>
                      </tr>
                    )
                  return (
                    <tr key={o.docEntry}>
                      <td>{o.docNum}</td>
                      <td>{o.date.split('-').reverse().join('.')}</td>
                      <td className="l">{name}</td>
                      <td>{o.client}</td>
                      <td className="num">{num(o.planned)}</td>
                      <td className="num">{num(pcsOf(o.planned, o.code))}</td>
                      <td className="num">{num(o.done)}</td>
                      <td className="num">{num(pcsOf(o.done, o.code))}</td>
                      <td className="num">{num(r3(o.planned - o.done))}</td>
                      <td className="num">{num(remainPcs(o))}</td>
                      <td className="num">{num(o.rejected)}</td>
                      <td>{whsName(o.whs)}</td>
                      <td>
                        <span className={`el-tag ${o.status === 'C' ? 'green' : 'blue'}`}>{STATUS[o.status]}</span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <section className="el-card">
          <div className="el-scroll">
            <table className="el-table">
              <thead>
                <tr>
                  <th>Document number</th>
                  <th>Date</th>
                  <th>Warehouse</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {receipts.map((r) => (
                  <tr key={r.docEntry}>
                    <td>{r.docNum}</td>
                    <td>{r.date.split('-').reverse().join('.')}</td>
                    <td>{whsName(r.whs)}</td>
                    <td>
                      <span className="el-acts">
                        <button type="button" className="el-btn pri icon" aria-label={`View ${r.docNum}`} onClick={() => setOpen(r)}>
                          <Eye size={15} />
                        </button>
                        <button type="button" className="el-btn sec icon" aria-label={`Waybill for ${r.docNum}`} onClick={() => flash(`Waybill for ${r.docNum} opens as a PDF`)}>
                          <Truck size={15} />
                        </button>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      {open && <ReceiptView key={open.docEntry} doc={open} onClose={() => setOpen(null)} flash={flash} />}
    </div>
  )
}

type PrintLine = { code: string; qty: number; batch: string; printQty: number }

/** ViewProductionGoods: the first print click shows the print-quantity column, the second one prints */
function ReceiptView({ doc, onClose, flash }: { doc: GoodsReceipt; onClose: () => void; flash: Flash }) {
  const [lines, setLines] = useState<PrintLine[]>(() =>
    doc.lines.map((l) => ({ ...l, printQty: Math.max(1, Math.floor(l.qty / kvmOf(itemBy(l.code)!))) })),
  )
  const [isPrint, setIsPrint] = useState(false)
  const [labels, setLabels] = useState<PrintLine[] | null>(null)

  const print = (which: PrintLine[]) => {
    if (!isPrint) return setIsPrint(true)
    if (which.some((l) => !Number.isInteger(l.printQty) || l.printQty < 1 || l.printQty > 500)) return flash('Error! Print quantity must be a whole number from 1 to 500', true)
    setLabels(which)
  }

  return (
    <>
      <Modal title={`Document number : ${doc.docNum}`} onClose={onClose} wide>
        <div className="el-row sb">
          <div className="el-infos">
            <label>
              Date
              <input value={doc.date} disabled />
            </label>
            <label>
              Warehouse
              <input value={whsName(doc.whs)} disabled />
            </label>
          </div>
          <button type="button" className="el-btn sec" onClick={() => print(lines)}>
            <Printer size={15} aria-hidden /> Print all
          </button>
        </div>
        {isPrint && <p className="el-hint">Check the print quantity, then press print again.</p>}
        <div className="el-scroll">
          <table className="el-table">
            <thead>
              <tr>
                <th>№</th>
                <th>Item</th>
                <th>Quantity (m²)</th>
                <th>Quantity (pcs)</th>
                <th>Batch number</th>
                <th>Actions</th>
                {isPrint && <th>Print quantity</th>}
              </tr>
            </thead>
            <tbody>
              {lines.map((l, i) => {
                const it = itemBy(l.code)!
                return (
                  <tr key={l.batch}>
                    <td>{i + 1}</td>
                    <td className="l">{it.name}</td>
                    <td className="num">{num(l.qty)}</td>
                    <td className="num">{num(l.qty / kvmOf(it))}</td>
                    <td className="mono">{l.batch}</td>
                    <td>
                      <button type="button" className="el-btn sec icon" aria-label={`Print labels for ${it.name}`} onClick={() => print([l])}>
                        <Printer size={15} />
                      </button>
                    </td>
                    {isPrint && (
                      <td>
                        <NumIn
                          label="Print quantity"
                          value={l.printQty}
                          bad={!Number.isInteger(l.printQty) || l.printQty < 1}
                          onChange={(v) => setLines((ls) => ls.map((x) => (x.batch === l.batch ? { ...x, printQty: v } : x)))}
                        />
                      </td>
                    )}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Modal>
      {labels && <Labels lines={labels} onClose={() => setLabels(null)} flash={flash} />}
    </>
  )
}

const MAX_SHOWN = 12

/** PrintBarCode: an 80 × 40 mm label per piece with quality, design, size and a CODE128 of the batch */
function Labels({ lines, onClose, flash }: { lines: PrintLine[]; onClose: () => void; flash: Flash }) {
  const all = lines.flatMap((l) => Array.from({ length: l.printQty }, (_, i) => ({ ...l, n: i })))
  const shown = all.slice(0, MAX_SHOWN)
  return (
    <Modal title={`Barcode labels · ${all.length}`} onClose={onClose} wide>
      <div className="el-labels">
        {shown.map((l) => (
          <Label key={`${l.batch}-${l.n}`} line={l} />
        ))}
      </div>
      {all.length > MAX_SHOWN && <p className="el-hint">+ {all.length - MAX_SHOWN} more labels in the print job</p>}
      <div className="el-row end">
        <button
          type="button"
          className="el-btn sec"
          onClick={() => {
            flash(`${all.length} labels sent to the printer · 80 × 40 mm`)
            onClose()
          }}
        >
          <Printer size={15} aria-hidden /> Print
        </button>
      </div>
    </Modal>
  )
}

function Label({ line }: { line: PrintLine }) {
  const it = itemBy(line.code)!
  // bar widths to [x, width] pairs: even entries are bars, odd ones are gaps
  const { rects, total } = useMemo(() => {
    const widths = code128(line.batch)
    const out: [number, number][] = []
    let at = 0
    widths.forEach((w, i) => {
      if (i % 2 === 0) out.push([at, w])
      at += w
    })
    return { rects: out, total: at }
  }, [line.batch])
  return (
    <div className="el-label" aria-label={`Label ${line.batch}`}>
      <b className="q">{it.quality}</b>
      <div className="el-lrow">
        <span>
          <small>Design:</small> <b>{it.design}</b>
        </span>
        <span>
          <small>Size:</small> <b className="sz">{it.size}</b>
        </span>
      </div>
      <div className="el-bc">
        <svg viewBox={`0 0 ${total} 40`} preserveAspectRatio="none" aria-hidden>
          {rects.map(([x, w]) => (
            <rect key={x} x={x} y={0} width={w} height={40} />
          ))}
        </svg>
        <small>{line.batch}</small>
      </div>
    </div>
  )
}
