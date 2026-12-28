'use client'

import {
  ArrowLeft,
  BatteryFull,
  Check,
  ChevronDown,
  ChevronRight,
  CircleAlert,
  House,
  Minus,
  Plus,
  ScanLine,
  Search,
  Signal,
  Trash2,
  User,
  Wifi,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  ITEMS,
  LOTS,
  ME,
  MY_WHS,
  PACKS,
  ROLES,
  dmy,
  homeMenu,
  isoDate,
  itemByScan,
  itemOf,
  normalizeScan,
  notReselectSelectedWhs,
  num,
  onHand,
  pad,
  shiftsFor,
  whsName,
  type Lot,
  type PackLine,
  type RoleId,
  type Screen,
  type Shift,
} from './data'
import './ventum.css'

type Toast = { type: 1 | 2; title: string; message?: string; onClose?: () => void }
type Notify = (t: Toast) => void
/** opens the simulated camera; `raw` is what the camera will "read" */
type ScanFn = (raw: string, onRead: (raw: string) => void) => void

const TITLES: Record<Screen, string> = {
  shifts: 'Shifts',
  transfer: 'Create warehouse movement request',
  stock: 'Remaining by warehouses',
  scan: 'Barcode scanning',
}

const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)]

export function VentumDemo() {
  const [tab, setTab] = useState<'home' | 'profile'>('home')
  const [screen, setScreen] = useState<Screen | null>(null)
  const [roles, setRoles] = useState<RoleId[]>([5, 7])
  const [lots, setLots] = useState<Lot[]>(LOTS)
  const [shiftEdits, setShiftEdits] = useState<Record<string, Partial<Shift>>>({})
  const [docNo, setDocNo] = useState(1043)
  const [toast, setToast] = useState<Toast | null>(null)
  const [scanner, setScanner] = useState<{ raw: string; onRead: (raw: string) => void } | null>(null)
  const timer = useRef<number | undefined>(undefined)

  const notify: Notify = (t) => {
    window.clearTimeout(timer.current)
    setToast(t)
    timer.current = window.setTimeout(() => {
      setToast(null)
      t.onClose?.()
    }, 2400)
  }
  const closeToast = () => {
    window.clearTimeout(timer.current)
    const t = toast
    setToast(null)
    t?.onClose?.()
  }
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const scan: ScanFn = (raw, onRead) => setScanner({ raw, onRead })
  const back = () => setScreen(null)

  return (
    <div className="app-ventum vt-stage">
      <div className="vt-phone">
        <div className="vt-screen">
          <StatusBar />
          <div className="vt-body">
            {screen === 'shifts' && <Shifts onBack={back} notify={notify} edits={shiftEdits} setEdits={setShiftEdits} />}
            {screen === 'transfer' && (
              <Transfer onBack={back} notify={notify} scan={scan} lots={lots} setLots={setLots} docNo={docNo} nextDoc={() => setDocNo((n) => n + 1)} />
            )}
            {screen === 'stock' && <Stock onBack={back} scan={scan} lots={lots} />}
            {screen === 'scan' && <ScanPacks onBack={back} scan={scan} />}
            {!screen && tab === 'home' && (
              <Home
                roles={roles}
                onOpen={(s) => (s ? setScreen(s) : notify({ type: 2, title: 'Attention', message: 'This section is not part of the demo.' }))}
              />
            )}
            {!screen && tab === 'profile' && <Profile roles={roles} setRoles={setRoles} notify={notify} />}
          </div>
          {!screen && (
            <nav className="vt-tabs" aria-label="Tabs">
              <button type="button" className={`vt-tab${tab === 'home' ? ' on' : ''}`} onClick={() => setTab('home')} aria-current={tab === 'home' ? 'page' : undefined}>
                <House size={24} strokeWidth={tab === 'home' ? 2.4 : 2} />
                <span>Menu</span>
              </button>
              <button type="button" className={`vt-tab${tab === 'profile' ? ' on' : ''}`} onClick={() => setTab('profile')} aria-current={tab === 'profile' ? 'page' : undefined}>
                <User size={26} strokeWidth={tab === 'profile' ? 2.4 : 2} />
                <span>Profile</span>
              </button>
            </nav>
          )}
          <i className="vt-home-bar" aria-hidden />
          {scanner && (
            <Scanner
              raw={scanner.raw}
              onCancel={() => setScanner(null)}
              onRead={(raw) => {
                setScanner(null)
                scanner.onRead(raw)
              }}
            />
          )}
          {toast && <ToastCard toast={toast} onClose={closeToast} />}
        </div>
      </div>
    </div>
  )
}

/* ---------------- frame ---------------- */

function StatusBar() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 15_000)
    return () => window.clearInterval(id)
  }, [])
  return (
    <div className="vt-status">
      <span className="vt-time">{`${pad(now.getHours())}:${pad(now.getMinutes())}`}</span>
      <i className="vt-cam" aria-hidden />
      <span className="vt-sys" aria-label="Signal, Wi-Fi, battery 86%">
        <Signal size={14} strokeWidth={2.4} />
        <Wifi size={14} strokeWidth={2.4} />
        <span className="vt-batt">86</span>
        <BatteryFull size={18} strokeWidth={2} />
      </span>
    </div>
  )
}

function Header({ title, onBack, right }: { title: string; onBack: () => void; right?: ReactNode }) {
  return (
    <header className="vt-header">
      <button type="button" className="vt-back" onClick={onBack} aria-label={`Back from ${title}`}>
        <ArrowLeft size={18} strokeWidth={2.6} />
        <span>{title}</span>
      </button>
      {right}
    </header>
  )
}

function ToastCard({ toast, onClose }: { toast: Toast; onClose: () => void }) {
  return (
    <button type="button" className="vt-toast" role="status" onClick={onClose}>
      <span className={`vt-toast-ico ${toast.type === 1 ? 'ok' : 'bad'}`}>{toast.type === 1 ? <Check size={20} strokeWidth={3} /> : <CircleAlert size={20} strokeWidth={2.6} />}</span>
      <span className="vt-toast-txt">
        <b>{toast.title}</b>
        {toast.message && <small>{toast.message}</small>}
      </span>
    </button>
  )
}

function Sheet({ title, onClose, children, foot }: { title: string; onClose: () => void; children: ReactNode; foot?: ReactNode }) {
  return (
    <div className="vt-sheet-wrap" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" className="vt-backdrop" aria-label="Close" onClick={onClose} />
      <div className="vt-sheet">
        <i className="vt-grip" aria-hidden />
        <div className="vt-sheet-head">
          <b>{title}</b>
          <button type="button" className="vt-icon-btn" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>
        <div className="vt-sheet-body">{children}</div>
        {foot && <div className="vt-sheet-foot">{foot}</div>}
      </div>
    </div>
  )
}

/** components/Item: a white row "label: value", tappable when it opens a picker */
function Field({ label, value, onPress, bad, placeholder = 'Choose' }: { label: string; value: string; onPress?: () => void; bad?: boolean; placeholder?: string }) {
  const body = (
    <>
      <span className="vt-field-l">{label}:</span>
      <span className={`vt-field-v${value ? '' : ' empty'}`}>{value || placeholder}</span>
      {onPress && <ChevronDown size={18} className="vt-field-ico" />}
    </>
  )
  return onPress ? (
    <button type="button" className={`vt-field tap${bad ? ' bad' : ''}`} onClick={onPress}>
      {body}
    </button>
  ) : (
    <div className="vt-field">{body}</div>
  )
}

function Scanner({ raw, onRead, onCancel }: { raw: string; onRead: (raw: string) => void; onCancel: () => void }) {
  const [hit, setHit] = useState(false)
  useEffect(() => {
    const a = window.setTimeout(() => {
      setHit(true)
      try {
        navigator.vibrate?.(100)
      } catch {
        /* no vibration on desktop */
      }
    }, 1150)
    const b = window.setTimeout(() => onRead(raw), 1500)
    return () => {
      window.clearTimeout(a)
      window.clearTimeout(b)
    }
    // the scan runs once per opening
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <div className="vt-cam-view" role="dialog" aria-label="Camera">
      <div className={`vt-cam-frame${hit ? ' hit' : ''}`}>
        <i className="vt-cam-code" aria-hidden />
        {!hit && <i className="vt-laser" aria-hidden />}
      </div>
      <p className="vt-cam-hint" aria-live="polite">
        {hit ? `Read ${raw}` : 'Point the camera at a barcode'}
      </p>
      <button type="button" className="vt-btn" onClick={onCancel}>
        Go back
      </button>
    </div>
  )
}

/* ---------------- tabs ---------------- */

function Home({ roles, onOpen }: { roles: RoleId[]; onOpen: (s: Screen | null) => void }) {
  const cards = homeMenu(roles)
  return (
    <div className="vt-scroll">
      <div className="vt-logo" aria-label="Ventum">
        <i aria-hidden />
        VENTUM
      </div>
      <ul className="vt-menu">
        {cards.map((c) => (
          <li key={c.key}>
            <button type="button" className={`vt-card-btn${c.path ? '' : ' off'}`} onClick={() => onOpen(c.path)}>
              <span>{c.title}</span>
              {c.path && <ChevronRight size={20} />}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Profile({ roles, setRoles, notify }: { roles: RoleId[]; setRoles: (r: RoleId[]) => void; notify: Notify }) {
  const toggle = (id: RoleId) => {
    if (roles.includes(id)) {
      if (roles.length === 1) return notify({ type: 2, title: 'Attention', message: 'A user keeps at least one role.' })
      setRoles(roles.filter((r) => r !== id))
    } else setRoles([...roles, id])
  }
  return (
    <div className="vt-scroll vt-pad">
      <div className="vt-profile">
        <span className="vt-avatar" aria-hidden>
          {ME.firstName[0]}
          {ME.lastName[0]}
        </span>
        <b>{ME.firstName}</b>
        <b>{ME.lastName}</b>
      </div>
      <dl className="vt-kv">
        <div>
          <dt>ID :</dt>
          <dd>{ME.employeeId}</dd>
        </div>
        <div>
          <dt>Position :</dt>
          <dd>{ME.jobTitle}</dd>
        </div>
        <div>
          <dt>Warehouse :</dt>
          <dd>{ME.uWarehouse}</dd>
        </div>
        <div>
          <dt>RoleID :</dt>
          <dd>{roles.join(', ')}</dd>
        </div>
      </dl>
      <p className="vt-label">Roles (demo switch)</p>
      <div className="vt-roles">
        {ROLES.map((r) => (
          <button key={r.id} type="button" className={`vt-role${roles.includes(r.id) ? ' on' : ''}`} aria-pressed={roles.includes(r.id)} onClick={() => toggle(r.id)}>
            <span className="vt-role-id">{r.id}</span>
            {r.name}
            {roles[0] === r.id && <small>first</small>}
          </button>
        ))}
      </div>
      <p className="vt-note">The Menu merges the cards of every role. If the first role is Supplier, barcode scanning is hidden.</p>
      <button type="button" className="vt-btn ghost" onClick={() => notify({ type: 2, title: 'Attention', message: 'Log out is off in the demo.' })}>
        Log out
      </button>
    </div>
  )
}

/* ---------------- shifts: Smena/SmenaCalendarList + SmenaDetails ---------------- */

const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/

function Shifts({ onBack, notify, edits, setEdits }: { onBack: () => void; notify: Notify; edits: Record<string, Partial<Shift>>; setEdits: (fn: (e: Record<string, Partial<Shift>>) => Record<string, Partial<Shift>>) => void }) {
  const today = isoDate(new Date())
  const [date, setDate] = useState(today)
  const [open, setOpen] = useState<Shift | null>(null)
  const d = new Date(`${date}T00:00:00`)
  const year = d.getFullYear()
  const month = d.getMonth()
  const shifts = shiftsFor(date).map((s) => ({ ...s, ...edits[`${date}:${s.lineId}`] }))

  const changeMonth = (dir: 1 | -1) => setDate(isoDate(new Date(year, month + dir, 1)))
  const offset = (new Date(year, month, 1).getDay() + 6) % 7
  const days = new Date(year, month + 1, 0).getDate()

  if (open) {
    return (
      <ShiftDetails
        shift={open}
        date={date}
        onBack={() => setOpen(null)}
        notify={notify}
        onSave={(s) => setEdits((e) => ({ ...e, [`${date}:${s.lineId}`]: { active: s.active, checkin: s.checkin, checkout: s.checkout } }))}
      />
    )
  }

  return (
    <>
      <Header title="Shifts" onBack={onBack} />
      <div className="vt-scroll">
        <div className="vt-cal">
          <div className="vt-cal-head">
            <button type="button" className="vt-icon-btn" onClick={() => changeMonth(-1)} aria-label="Previous month">
              <ArrowLeft size={18} />
            </button>
            <span className="vt-cal-title">
              {MONTHS[month]} {year}
              <small>{dmy(date)}</small>
            </span>
            <button type="button" className="vt-icon-btn" onClick={() => changeMonth(1)} aria-label="Next month">
              <ArrowLeft size={18} style={{ transform: 'rotate(180deg)' }} />
            </button>
          </div>
          <div className="vt-cal-grid" role="grid">
            {WEEK.map((w) => (
              <span key={w} className="vt-cal-w">
                {w}
              </span>
            ))}
            {Array.from({ length: offset }, (_, i) => (
              <span key={`e${i}`} />
            ))}
            {Array.from({ length: days }, (_, i) => {
              const iso = `${year}-${pad(month + 1)}-${pad(i + 1)}`
              return (
                <button
                  key={iso}
                  type="button"
                  className={`vt-day${iso === today ? ' today' : ''}${iso === date ? ' sel' : ''}`}
                  onClick={() => setDate(iso)}
                  aria-pressed={iso === date}
                  aria-label={dmy(iso)}
                >
                  {i + 1}
                </button>
              )
            })}
          </div>
        </div>
        <div className="vt-list">
          {shifts.length === 0 && <p className="vt-empty">No shifts on this day</p>}
          {shifts.map((s) => (
            <button key={s.lineId} type="button" className={`vt-shift ${s.active ? 'on' : 'off'}`} onClick={() => setOpen(s)}>
              <span className="vt-shift-top">
                <b>{s.name}</b>
                <small>
                  {s.crew} · {s.active ? 'On' : 'Off'}
                </small>
              </span>
              <span className="vt-shift-col">
                <small>Start time</small>
                <b>{s.checkin}</b>
              </span>
              <span className="vt-shift-col">
                <small>End time</small>
                <b>{s.checkout}</b>
              </span>
            </button>
          ))}
        </div>
      </div>
    </>
  )
}

function ShiftDetails({ shift, date, onBack, onSave, notify }: { shift: Shift; date: string; onBack: () => void; onSave: (s: Shift) => void; notify: Notify }) {
  const [data, setData] = useState(shift)
  const [loading, setLoading] = useState(false)
  const badIn = !TIME.test(data.checkin)
  const badOut = !TIME.test(data.checkout)

  const save = () => {
    if (badIn || badOut) return notify({ type: 2, title: 'Attention', message: 'Enter the time as HH:MM, for example 08:00.' })
    setLoading(true)
    window.setTimeout(() => {
      setLoading(false)
      onSave(data)
      // ToastModal onClose={goBack}: the screen closes when the success toast does
      notify({ type: 1, title: 'Successfully completed', message: `${data.name}, ${dmy(date)}`, onClose: onBack })
    }, 600)
  }

  return (
    <>
      <Header title="Shift" onBack={onBack} />
      <div className="vt-scroll vt-pad">
        <p className="vt-label">
          {data.name} · {dmy(date)}
        </p>
        <div className="vt-field">
          <span className="vt-field-l">Shift on</span>
          <span className="vt-field-v" />
          <button type="button" role="switch" aria-checked={data.active} className={`vt-switch${data.active ? ' on' : ''}`} onClick={() => setData({ ...data, active: !data.active })}>
            <i />
            <span className="vt-sr">Shift on</span>
          </button>
        </div>
        <label className="vt-field">
          <span className="vt-field-l">Start time:</span>
          <input className={`vt-input${badIn ? ' bad' : ''}`} inputMode="numeric" value={data.checkin} onChange={(e) => setData({ ...data, checkin: e.target.value })} />
        </label>
        <label className="vt-field">
          <span className="vt-field-l">End time:</span>
          <input className={`vt-input${badOut ? ' bad' : ''}`} inputMode="numeric" value={data.checkout} onChange={(e) => setData({ ...data, checkout: e.target.value })} />
        </label>
        <button type="button" className="vt-btn" onClick={save} disabled={loading}>
          {loading ? <i className="vt-spin" aria-label="Saving" /> : 'Save'}
        </button>
      </div>
    </>
  )
}

/* ---------------- stock transfer: StockTransfers/AddStockTransfersDirectly ---------------- */

type Line = { key: number; itemCode: string; qty: string; lot: string | null; serials: string[] }
type Picker = 'from' | 'to' | 'item' | { lineKey: number } | null

let lineKey = 1

function moveLot(lots: Lot[], itemCode: string, lot: string | null, from: string, to: string, qty: number): Lot[] {
  const same = (l: Lot, whs: string) => l.itemCode === itemCode && l.whs === whs && l.lot === lot
  let out = lots.map((l) => (same(l, from) ? { ...l, qty: l.qty - qty } : l))
  const i = out.findIndex((l) => same(l, to))
  out = i >= 0 ? out.map((l, j) => (j === i ? { ...l, qty: l.qty + qty } : l)) : [...out, { itemCode, whs: to, lot, qty }]
  return out.filter((l) => l.qty > 0)
}

function Transfer({
  onBack,
  notify,
  scan,
  lots,
  setLots,
  docNo,
  nextDoc,
}: {
  onBack: () => void
  notify: Notify
  scan: ScanFn
  lots: Lot[]
  setLots: (l: Lot[]) => void
  docNo: number
  nextDoc: () => void
}) {
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [lines, setLines] = useState<Line[]>([])
  const [picker, setPicker] = useState<Picker>(null)
  const [tried, setTried] = useState(false)
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState<{ no: number; from: string; to: string; lines: number; units: string } | null>(null)
  const [query, setQuery] = useState('')

  const myWhs = MY_WHS.join(',')
  const lotsOf = (itemCode: string) => lots.filter((l) => l.itemCode === itemCode && l.whs === from)
  const available = (l: Line) => {
    const item = itemOf(l.itemCode)
    if (item.manSerNum === 'Y') return lotsOf(l.itemCode).length
    if (item.manBtchNum === 'Y' && l.lot) return lots.find((x) => x.itemCode === l.itemCode && x.whs === from && x.lot === l.lot)?.qty ?? 0
    return onHand(lots, l.itemCode, from)
  }
  const qtyOf = (l: Line) => (itemOf(l.itemCode).manSerNum === 'Y' ? l.serials.length : Number(l.qty))

  const lineError = (l: Line): string | null => {
    const item = itemOf(l.itemCode)
    if (item.manSerNum === 'Y' && l.serials.length === 0) return 'Choose serial numbers'
    if (item.manBtchNum === 'Y' && !l.lot) return 'Choose a batch number'
    const q = qtyOf(l)
    if (!(q > 0)) return 'Quantity must be greater than 0'
    if (q > available(l)) return `Only ${num(available(l))} ${item.ugpName} ${l.lot ? 'in this batch' : 'in stock'}`
    return null
  }

  const patch = (key: number, fn: (l: Line) => Line) => setLines((ls) => ls.map((l) => (l.key === key ? fn(l) : l)))

  const addItem = (itemCode: string, viaScan: boolean) => {
    const item = itemOf(itemCode)
    const existing = lines.find((l) => l.itemCode === itemCode)
    if (existing && item.manSerNum === 'N') {
      patch(existing.key, (l) => ({ ...l, qty: String((Number(l.qty) || 0) + 1) }))
      if (viaScan) notify({ type: 1, title: item.itemName, message: 'Quantity +1' })
      return
    }
    const batches = lotsOf(itemCode)
    const line: Line = {
      key: lineKey++,
      itemCode,
      qty: item.manSerNum === 'Y' ? '0' : '1',
      // a single batch in the source warehouse is picked for you
      lot: item.manBtchNum === 'Y' && batches.length === 1 ? batches[0].lot : null,
      serials: [],
    }
    setLines((ls) => [...ls, line])
    if (viaScan) notify({ type: 1, title: item.itemName, message: item.manSerNum === 'Y' ? 'Added. Choose serial numbers.' : 'Added to the request' })
  }

  const doScan = () => {
    if (!from) return notify({ type: 2, title: 'Attention', message: 'Choose "From warehouse" first: items come from it.' })
    const inStock = ITEMS.filter((i) => onHand(lots, i.itemCode, from) > 0)
    if (!inStock.length) return notify({ type: 2, title: 'Attention', message: 'This warehouse is empty.' })
    scan(pick(inStock).barcode, (raw) => {
      const item = itemByScan(raw)
      if (!item) return notify({ type: 2, title: 'Attention', message: `No product with barcode ${normalizeScan(raw)}` })
      addItem(item.itemCode, true)
    })
  }

  const chooseWhs = (side: 'from' | 'to', code: string) => {
    setPicker(null)
    if (side === 'to') return setTo(code)
    if (code !== from && lines.length) {
      setLines([])
      notify({ type: 2, title: 'Attention', message: 'Lines cleared: items come from the source warehouse.' })
    }
    setFrom(code)
  }

  const openTracking = (l: Line) => {
    const item = itemOf(l.itemCode)
    if (item.manSerNum === 'N' && item.manBtchNum === 'N') {
      return notify({ type: 2, title: 'Error', message: 'This product has no batch number selection.' })
    }
    setPicker({ lineKey: l.key })
  }

  const formError = !from ? 'Choose "From warehouse".' : !to ? 'Choose "To warehouse".' : from === to ? 'The two warehouses must differ.' : lines.length === 0 ? 'Scan or add at least one item.' : null
  const firstLineError = lines.map(lineError).find(Boolean) ?? null

  const submit = () => {
    setTried(true)
    const err = formError ?? firstLineError
    if (err) return notify({ type: 2, title: 'Attention', message: err })
    setLoading(true)
    window.setTimeout(() => {
      let next = lots
      for (const l of lines) {
        const item = itemOf(l.itemCode)
        if (item.manSerNum === 'Y') l.serials.forEach((s) => (next = moveLot(next, l.itemCode, s, from, to, 1)))
        else next = moveLot(next, l.itemCode, item.manBtchNum === 'Y' ? l.lot : null, from, to, Number(l.qty))
      }
      setLots(next)
      setLoading(false)
      setDone({ no: docNo, from, to, lines: lines.length, units: lines.map((l) => `${num(qtyOf(l))} ${itemOf(l.itemCode).ugpName}`).join(' · ') })
      nextDoc()
      notify({ type: 1, title: 'Successfully completed' })
    }, 900)
  }

  const reset = () => {
    setDone(null)
    setLines([])
    setFrom('')
    setTo('')
    setTried(false)
  }

  if (done) {
    return (
      <>
        <Header title={TITLES.transfer} onBack={onBack} />
        <div className="vt-scroll vt-pad vt-done">
          <span className="vt-done-ico">
            <Check size={40} strokeWidth={3} />
          </span>
          <b>Request #{done.no} created</b>
          <p>
            {whsName(done.from)} → {whsName(done.to)}
          </p>
          <p className="vt-muted">
            {done.lines} {done.lines === 1 ? 'line' : 'lines'}: {done.units}
          </p>
          <p className="vt-note">Stock moved between warehouses. Open “Remaining by warehouses” to see it.</p>
          <button type="button" className="vt-btn" onClick={reset}>
            New request
          </button>
          <button type="button" className="vt-btn ghost" onClick={onBack}>
            Back to menu
          </button>
        </div>
      </>
    )
  }

  const trackLine = picker && typeof picker === 'object' ? lines.find((l) => l.key === picker.lineKey) : undefined
  const whsChoices = picker === 'from' ? notReselectSelectedWhs(myWhs, to) : picker === 'to' ? notReselectSelectedWhs(myWhs, from) : ''
  const hidden = picker === 'from' ? to : picker === 'to' ? from : ''

  return (
    <>
      <Header title={TITLES.transfer} onBack={onBack} />
      <div className="vt-scroll vt-pad">
        <Field label="Date" value={dmy(isoDate(new Date()))} />
        <Field label="From warehouse" value={from ? `${from} · ${whsName(from)}` : ''} onPress={() => setPicker('from')} bad={tried && !from} />
        <Field label="To warehouse" value={to ? `${to} · ${whsName(to)}` : ''} onPress={() => setPicker('to')} bad={tried && !to} />

        <div className="vt-row2">
          <button type="button" className="vt-btn scan" onClick={doScan}>
            <ScanLine size={20} /> Scan
          </button>
          <button
            type="button"
            className="vt-btn ghost"
            onClick={() => (from ? setPicker('item') : notify({ type: 2, title: 'Attention', message: 'Choose "From warehouse" first: items come from it.' }))}
          >
            <Plus size={18} /> Add item
          </button>
        </div>

        {lines.length === 0 ? (
          <p className={`vt-empty${tried ? ' bad' : ''}`}>No lines yet. Scan a barcode or add an item.</p>
        ) : (
          <ol className="vt-lines">
            {lines.map((l, i) => {
              const item = itemOf(l.itemCode)
              const err = tried || l.qty === '0' || Number(l.qty) > available(l) ? lineError(l) : null
              const serial = item.manSerNum === 'Y'
              const tracked = serial || item.manBtchNum === 'Y'
              return (
                <li key={l.key} className={`vt-line${err ? ' bad' : ''}`}>
                  <div className="vt-line-top">
                    <span className="vt-line-no">{i + 1}</span>
                    <span className="vt-line-name">
                      <b>{item.itemName}</b>
                      <small>
                        {item.itemCode} · {item.barcode}
                      </small>
                    </span>
                    <button type="button" className="vt-icon-btn del" onClick={() => setLines((ls) => ls.filter((x) => x.key !== l.key))} aria-label={`Remove ${item.itemName}`}>
                      <Trash2 size={18} />
                    </button>
                  </div>
                  <div className="vt-line-mid">
                    <div className="vt-stepper" aria-label="Quantity">
                      <button
                        type="button"
                        disabled={serial || Number(l.qty) <= 0}
                        onClick={() => patch(l.key, (x) => ({ ...x, qty: String(Math.max(0, (Number(x.qty) || 0) - 1)) }))}
                        aria-label="Less"
                      >
                        <Minus size={18} />
                      </button>
                      <input
                        value={serial ? String(l.serials.length) : l.qty}
                        readOnly={serial}
                        inputMode="decimal"
                        aria-label={`Quantity of ${item.itemName}`}
                        onChange={(e) => patch(l.key, (x) => ({ ...x, qty: e.target.value.replace(/[^\d.]/g, '') }))}
                      />
                      <button
                        type="button"
                        disabled={serial || Number(l.qty) >= available(l)}
                        onClick={() => patch(l.key, (x) => ({ ...x, qty: String((Number(x.qty) || 0) + 1) }))}
                        aria-label="More"
                      >
                        <Plus size={18} />
                      </button>
                    </div>
                    <span className="vt-uom">{item.ugpName}</span>
                    <button type="button" className={`vt-batch${tracked ? '' : ' none'}${tried && tracked && !l.lot && !l.serials.length ? ' bad' : ''}`} onClick={() => openTracking(l)}>
                      <small>{serial ? 'Serial number' : 'Batch number'}</small>
                      <span>{serial ? (l.serials.length ? l.serials.join(', ') : 'Choose') : tracked ? l.lot ?? 'Choose' : '—'}</span>
                    </button>
                  </div>
                  <p className={`vt-line-hint${err ? ' bad' : ''}`}>{err ?? `Available: ${num(available(l))} ${item.ugpName}`}</p>
                </li>
              )
            })}
          </ol>
        )}

        <button type="button" className="vt-btn" onClick={submit} disabled={loading}>
          {loading ? <i className="vt-spin" aria-label="Saving" /> : 'Add'}
        </button>
      </div>

      {(picker === 'from' || picker === 'to') && (
        <Sheet title={picker === 'from' ? 'From warehouse' : 'To warehouse'} onClose={() => setPicker(null)}>
          <ul className="vt-options">
            {whsChoices.split(',').map((code) => (
              <li key={code}>
                <button type="button" className={(picker === 'from' ? from : to) === code ? 'on' : ''} onClick={() => chooseWhs(picker, code)}>
                  <span className="vt-code">{code}</span>
                  {whsName(code)}
                  {(picker === 'from' ? from : to) === code && <Check size={18} />}
                </button>
              </li>
            ))}
          </ul>
          <p className="vt-note">
            Only your warehouses ({myWhs}).{hidden ? ` ${whsName(hidden)} is hidden: it is already the ${picker === 'from' ? 'destination' : 'source'}.` : ''}
          </p>
        </Sheet>
      )}

      {picker === 'item' && (
        <Sheet title={`Items in ${whsName(from)}`} onClose={() => setPicker(null)}>
          <input className="vt-input wide" placeholder="Search by name or code" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search items" />
          <ul className="vt-options">
            {ITEMS.filter((i) => onHand(lots, i.itemCode, from) > 0 && `${i.itemName} ${i.itemCode}`.toLowerCase().includes(query.toLowerCase())).map((i) => (
              <li key={i.itemCode}>
                <button
                  type="button"
                  onClick={() => {
                    addItem(i.itemCode, false)
                    setPicker(null)
                  }}
                >
                  <span className="vt-opt-main">
                    {i.itemName}
                    <small>{i.itemCode}</small>
                  </span>
                  <span className="vt-qty">
                    {num(onHand(lots, i.itemCode, from))} {i.ugpName}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </Sheet>
      )}

      {trackLine && (
        <TrackingSheet
          line={trackLine}
          lots={lotsOf(trackLine.itemCode)}
          onClose={() => setPicker(null)}
          onPick={(patchLine) => {
            patch(trackLine.key, (x) => ({ ...x, ...patchLine }))
            setPicker(null)
          }}
        />
      )}
    </>
  )
}

/** MultiSelectBatchNumbers / MultiSelectSerialNumbers, cut down: one batch, or several serials */
function TrackingSheet({ line, lots, onClose, onPick }: { line: Line; lots: Lot[]; onClose: () => void; onPick: (p: Partial<Line>) => void }) {
  const item = itemOf(line.itemCode)
  const serial = item.manSerNum === 'Y'
  const [chosen, setChosen] = useState<string[]>(line.serials)

  if (!serial) {
    return (
      <Sheet title={`Batch number · ${item.itemName}`} onClose={onClose}>
        <ul className="vt-options">
          {lots.map((l) => (
            <li key={l.lot}>
              <button type="button" className={line.lot === l.lot ? 'on' : ''} onClick={() => onPick({ lot: l.lot })}>
                <span className="vt-opt-main">{l.lot}</span>
                <span className="vt-qty">
                  {num(l.qty)} {item.ugpName}
                </span>
                {line.lot === l.lot && <Check size={18} />}
              </button>
            </li>
          ))}
        </ul>
        <p className="vt-note">The quantity cannot be more than the batch holds.</p>
      </Sheet>
    )
  }
  return (
    <Sheet
      title={`Serial number · ${item.itemName}`}
      onClose={onClose}
      foot={
        <button type="button" className="vt-btn" onClick={() => onPick({ serials: chosen })}>
          Choose {chosen.length || ''}
        </button>
      }
    >
      <ul className="vt-options">
        {lots.map((l) => {
          const on = chosen.includes(l.lot!)
          return (
            <li key={l.lot}>
              <button type="button" className={on ? 'on' : ''} aria-pressed={on} onClick={() => setChosen((c) => (on ? c.filter((x) => x !== l.lot) : [...c, l.lot!]))}>
                <span className={`vt-check${on ? ' on' : ''}`}>{on && <Check size={14} strokeWidth={3} />}</span>
                <span className="vt-opt-main">{l.lot}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </Sheet>
  )
}

/* ---------------- stock: Reports/WarehouseBalances ---------------- */

function Stock({ onBack, scan, lots }: { onBack: () => void; scan: ScanFn; lots: Lot[] }) {
  const [input, setInput] = useState('')
  const [whs, setWhs] = useState('')
  const [picking, setPicking] = useState(false)

  const rows = useMemo(() => {
    const q = input.trim().toLowerCase()
    const codes = whs ? [whs] : MY_WHS
    return codes.flatMap((code) =>
      ITEMS.filter((i) => !q || `${i.itemName} ${i.itemCode} ${i.barcode}`.toLowerCase().includes(q))
        .map((i) => {
          const qty = onHand(lots, i.itemCode, code)
          // sales orders reserve finished goods only
          const ordered = code === '03' ? Math.min(qty, i.onOrder) : 0
          return { item: i, code, qty, ordered, available: qty - ordered }
        })
        .filter((r) => r.qty > 0),
    )
  }, [input, whs, lots])

  return (
    <>
      <Header title={TITLES.stock} onBack={onBack} />
      <div className="vt-scroll vt-pad">
        <div className="vt-search">
          <div className="vt-search-box">
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Product name, code or barcode" aria-label="Search products" />
            {input && (
              <button type="button" className="vt-icon-btn" onClick={() => setInput('')} aria-label="Clear">
                <X size={18} />
              </button>
            )}
            <button type="button" className="vt-icon-btn" aria-label="Scan a barcode" onClick={() => scan(pick(ITEMS).barcode, (raw) => setInput(normalizeScan(raw)))}>
              <ScanLine size={18} />
            </button>
          </div>
          <button type="button" className="vt-search-btn" aria-label="Search">
            <Search size={20} />
          </button>
        </div>
        <Field label="Warehouse" value={whs ? `${whs} · ${whsName(whs)}` : 'All my warehouses'} onPress={() => setPicking(true)} />

        <div className="vt-table" role="table" aria-label="Stock">
          <div className="vt-tr head" role="row">
            <span role="columnheader">Product</span>
            <span role="columnheader">In stock</span>
            <span role="columnheader">Sales order</span>
            <span role="columnheader">Allowed</span>
          </div>
          {rows.map((r) => (
            <div key={`${r.code}-${r.item.itemCode}`} className="vt-tr" role="row">
              <span role="cell" className="vt-td-name">
                {r.item.itemName}
                <small>
                  {r.item.itemCode} · {whsName(r.code)}
                </small>
              </span>
              <span role="cell">
                {num(r.qty)} <small>{r.item.ugpName}</small>
              </span>
              <span role="cell">{num(r.ordered)}</span>
              <span role="cell" className={r.available === 0 ? 'zero' : ''}>
                {num(r.available)}
              </span>
            </div>
          ))}
          {rows.length === 0 && <p className="vt-empty">Nothing found</p>}
        </div>
        <p className="vt-note">{rows.length} rows</p>
      </div>
      {picking && (
        <Sheet title="Warehouse" onClose={() => setPicking(false)}>
          <ul className="vt-options">
            {['', ...MY_WHS].map((code) => (
              <li key={code || 'all'}>
                <button
                  type="button"
                  className={whs === code ? 'on' : ''}
                  onClick={() => {
                    setWhs(code)
                    setPicking(false)
                  }}
                >
                  {code && <span className="vt-code">{code}</span>}
                  {code ? whsName(code) : 'All my warehouses'}
                  {whs === code && <Check size={18} />}
                </button>
              </li>
            ))}
          </ul>
        </Sheet>
      )}
    </>
  )
}

/* ---------------- ScanBarCode: read a pack, show its production movement ---------------- */

function ScanPacks({ onBack, scan }: { onBack: () => void; scan: ScanFn }) {
  const [loading, setLoading] = useState(false)
  const [pack, setPack] = useState<PackLine[] | null>(null)

  const start = () => {
    const p = pick(PACKS)
    scan(p[0].packName, () => {
      setLoading(true)
      window.setTimeout(() => {
        setLoading(false)
        setPack(p)
      }, 600)
    })
  }

  return (
    <>
      <Header title={TITLES.scan} onBack={onBack} />
      <div className="vt-scroll vt-pad">
        <p className="vt-label">Scanning</p>
        <button type="button" className="vt-field tap vt-scan-field" onClick={start}>
          <ScanLine size={20} />
          <span className="vt-field-v empty">Tap to scan a pack label</span>
        </button>
        {loading && <i className="vt-spin big" aria-label="Loading" />}
        <p className="vt-note">Each pack label carries a pack number. Scanning it shows where the pack moved in production.</p>
      </div>
      {pack && (
        <Sheet
          title={`Pack ${pack[0].packName}`}
          onClose={() => setPack(null)}
          foot={
            <button type="button" className="vt-btn" onClick={() => setPack(null)}>
              Go back
            </button>
          }
        >
          {pack.map((p, i) => (
            <dl key={i} className="vt-pack">
              <div>
                <dt>№</dt>
                <dd>{i + 1}</dd>
              </div>
              <div>
                <dt>Type</dt>
                <dd>{p.type}</dd>
              </div>
              <div>
                <dt>Product name</dt>
                <dd>{p.itemName}</dd>
              </div>
              <div>
                <dt>Batch number</dt>
                <dd>{p.batch}</dd>
              </div>
              <div>
                <dt>Date</dt>
                <dd>{dmy(p.date)}</dd>
              </div>
              <div>
                <dt>Issued by</dt>
                <dd>{p.issuedBy}</dd>
              </div>
              <div>
                <dt>Received by</dt>
                <dd>{p.receivedBy}</dd>
              </div>
              <div>
                <dt>Product code</dt>
                <dd>{p.itemCode}</dd>
              </div>
              <div>
                <dt>Quantity</dt>
                <dd>{p.qty}</dd>
              </div>
              <div>
                <dt>Raw material batch</dt>
                <dd>{p.rawBatch}</dd>
              </div>
            </dl>
          ))}
        </Sheet>
      )}
    </>
  )
}
