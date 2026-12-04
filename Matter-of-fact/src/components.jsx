import { useEffect, useRef, useState } from 'react'
import { li, IC, Flap, usePrinter, Slips, Stamp, Tag, useLinger, Ruler, now } from './objects.jsx'

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/* ================= 01 · Loaders =================
   Progress is a board that counts up and a ruler that fills; the time left is a fact, not a spinner. When it ends, a receipt says what arrived where. */
export function Upload({ auto }) {
  const [p, setP] = useState(auto ? 0.62 : 0)
  const [run, setRun] = useState(false)
  const pr = usePrinter()
  const FILES = 3, MB = 24.6, SECS = 6
  useEffect(() => {
    if (!run) return
    const t0 = performance.now() - p * SECS * 1000
    const id = setInterval(() => {
      const q = Math.min(1, (performance.now() - t0) / (SECS * 1000))
      setP(q)
      if (q >= 1) {
        clearInterval(id); setRun(false)
        pr.print(['UPLOADED', `${FILES} files · ${MB} MB`, 'brief.pdf · photos.zip · notes.md', `${now()} · to /Studio`], { undo: () => setP(0) })
      }
    }, 100)
    return () => clearInterval(id)
  }, [run]) // eslint-disable-line react-hooks/exhaustive-deps
  const done = p >= 1
  const left = Math.ceil((1 - p) * SECS)
  return (
    <div className="ld">
      <div className="ld-board">
        <Flap board text={`${Math.round(p * 100)}%`} len={4} align="right" className="ld-pct" />
        <div className="ld-facts">
          <Flap text={done ? 'UPLOADED' : run ? 'UPLOADING' : p > 0 ? 'PAUSED' : 'READY'} len={9} />
          <Flap text={`${(p * MB).toFixed(1)} OF ${MB} MB`} len={16} />
          <Flap text={done ? 'DONE' : `${left} S LEFT`} len={9} />
        </div>
      </div>
      <Ruler value={p} marks={20} />
      <div className="printer">
        <button type="button" className="btn is-primary" disabled={auto} onClick={() => (done ? setP(0) : setRun((r) => !r))}>
          {li(done ? IC.upload : run ? IC.clock : IC.upload)}<Flap text={done ? 'Upload again' : run ? 'Pause' : p > 0 ? 'Resume' : `Upload ${FILES} files`} len={14} />
        </button>
        <Slips printer={pr} />
      </div>
    </div>
  )
}
export function Waiting() {
  const MSG = ['CONNECTING', 'STILL TRYING', 'SERVER IS SLOW', 'ALMOST THERE']
  const [s, setS] = useState(0)
  useEffect(() => { const id = setInterval(() => setS((x) => x + 1), 1000); return () => clearInterval(id) }, [])
  return (
    <div className="ld-wait">
      <Flap board text={MSG[Math.min(MSG.length - 1, Math.floor(s / 3)) % MSG.length]} len={14} />
      <Flap text={`${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')} WAITED`} len={12} className="dim" />
    </div>
  )
}
export function Steps() {
  const S = ['CHECKING FILES', 'COMPRESSING', 'UPLOADING', 'INDEXING']
  const [i, setI] = useState(0)
  useEffect(() => { const id = setInterval(() => setI((x) => (x + 1) % (S.length + 1)), 1600); return () => clearInterval(id) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="ld-steps">
      <Flap text={i < S.length ? `STEP ${i + 1} OF ${S.length}` : 'ALL STEPS DONE'} len={14} className="dim" />
      <Flap board text={i < S.length ? S[i] : 'READY'} len={14} />
      <span className="seg">{S.map((_, k) => <i key={k} className={k < i ? 'is-done' : k === i ? 'is-now' : ''} />)}</span>
    </div>
  )
}

/* ================= 02 · Badges & tooltips =================
   A badge is a counter on a board: new mail flips it. A tooltip is a tag that swings down from the icon with the name, the consequence and the key. */
export function Inbox() {
  const [n, setN] = useState(12)
  const [last, setLast] = useState(null)
  const FROM = ['Maya · Crit moved to 3 pm', 'Jo · Final files', 'Dan Park · Week 10 brief', 'Ari · lunch?']
  const add = () => { setN((x) => x + 1); setLast(FROM[n % FROM.length]) }
  useEffect(() => { if (!last) return; const t = setTimeout(() => setLast(null), 2600); return () => clearTimeout(t) }, [last, n])
  return (
    <div className="bd">
      <span className="bd-anchor">
        <span className="bd-icon">{li(IC.inbox)}<span className={`badge ${n > 99 ? 'is-wide' : ''}`}><Flap text={n > 99 ? '99+' : String(n)} len={n > 9 ? Math.min(3, String(n).length) : 1} /></span></span>
        <Tag show={!!last}><b>NEW</b><span>{last}</span></Tag>
      </span>
      <div className="row">
        <button type="button" className="btn" onClick={add}>{li(IC.mail)}Receive one</button>
        <button type="button" className="btn is-quiet" onClick={() => setN(0)}>Read all</button>
        <button type="button" className="btn is-quiet" onClick={() => setN(128)}>Flood: 128</button>
      </div>
    </div>
  )
}
export function Tips() {
  const T = [
    { id: 'archive', icon: IC.archive, name: 'Archive', fact: 'moves 3 threads out of Inbox', key: 'E' },
    { id: 'move', icon: IC.move, name: 'Move to', fact: 'opens 6 folders', key: 'V' },
    { id: 'trash', icon: IC.trash, name: 'Delete', fact: '3 threads · undo for 30 days', key: '#' },
    { id: 'star', icon: IC.star, name: 'Star', fact: 'pins them to the top', key: 'S' },
  ]
  const [hot, on, off] = useLinger()
  return (
    <div className="tips" onPointerLeave={off}>
      {T.map((t) => (
        <span key={t.id} className="tip-anchor">
          <button type="button" className="icon-btn" aria-label={`${t.name}, ${t.fact}`} onPointerEnter={() => on(t.id)} onFocus={() => on(t.id)} onBlur={off}>{li(t.icon)}</button>
          <Tag show={hot === t.id}><b>{t.name}</b><span>{t.fact}</span><kbd>{t.key}</kbd></Tag>
        </span>
      ))}
    </div>
  )
}
export function Paid() {
  const [paid, setPaid] = useState(false)
  return (
    <div className="invoice">
      <p className="mono dim">INVOICE #204</p>
      <p className="invoice-amt">$1,280.00</p>
      <p className="dim">Studio rent · December</p>
      <Stamp text="PAID" show={paid} className="invoice-stamp" />
      <button type="button" className="btn" onClick={() => setPaid((x) => !x)}>{paid ? 'Mark unpaid' : 'Mark paid'}</button>
    </div>
  )
}

/* ================= 03 · Selectors =================
   Pointing at a choice flips the board to what it means (date, price). Choosing keeps it there. */
const SHIP = [
  { id: 'std', name: 'Standard', fact: 'ARRIVES THU DEC 10 · FREE' },
  { id: 'exp', name: 'Express', fact: 'ARRIVES MON DEC 7 · $9' },
  { id: 'over', name: 'Overnight', fact: 'ARRIVES TOMORROW · $24' },
]
export function Shipping() {
  const [v, setV] = useState('std')
  const [hot, setHot] = useState(null)
  const show = SHIP.find((s) => s.id === (hot ?? v))
  return (
    <div className="sel">
      <Flap board text={show.fact} len={24} className={hot && hot !== v ? 'is-preview' : ''} />
      <div className="seg-ctl" role="radiogroup" aria-label="Delivery" onPointerLeave={() => setHot(null)}>
        {SHIP.map((s) => (
          <button key={s.id} type="button" role="radio" aria-checked={v === s.id} className={v === s.id ? 'is-sel' : ''}
            onPointerEnter={() => setHot(s.id)} onFocus={() => setHot(s.id)} onBlur={() => setHot(null)} onClick={() => setV(s.id)}
            onKeyDown={(e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); const i = (SHIP.findIndex((x) => x.id === v) + d + SHIP.length) % SHIP.length; setV(SHIP[i].id); e.currentTarget.parentElement.children[i].focus() } }}>
            {s.name}
          </button>
        ))}
      </div>
      <p className="dim small">{hot && hot !== v ? 'Previewing · click to choose' : 'Chosen'}</p>
    </div>
  )
}
export function Checks() {
  const ROWS = [['receipts', 'Email me receipts', 'EVERY ORDER', 'NEVER'], ['digest', 'Weekly digest', 'MONDAYS 9:00', 'OFF'], ['sms', 'Text when shipped', 'TO •• 4821', 'OFF']]
  const [on, setOn] = useState({ receipts: true })
  return (
    <div className="checks">
      {ROWS.map(([id, label, yes, no]) => (
        <label key={id} className={`check ${on[id] ? 'is-on' : ''}`}>
          <input type="checkbox" checked={!!on[id]} onChange={() => setOn((o) => ({ ...o, [id]: !o[id] }))} />
          <span className="check-box">{on[id] && <span className="check-mark">{li(IC.check, 2.5)}</span>}</span>
          <span>{label}</span>
          <Flap text={on[id] ? yes : no} len={12} align="right" className="check-fact" />
        </label>
      ))}
    </div>
  )
}
export function Switch() {
  const [on, setOn] = useState(false)
  return (
    <button type="button" role="switch" aria-checked={on} className={`switch ${on ? 'is-on' : ''}`} onClick={() => setOn((x) => !x)}>
      <span className="switch-track"><span className="switch-knob" /></span>
      <span>Do not disturb</span>
      <Flap text={on ? 'ON · UNTIL 8 AM' : 'OFF · ALERTS ON'} len={15} className="switch-fact" />
    </button>
  )
}

/* ================= 04 · Sliders =================
   The thumb carries a tag with the value; the board under it says what that value costs. */
function Slider({ value, onChange, min = 0, max = 100, step = 1, label, tag, marks = 10 }) {
  const [drag, setDrag] = useState(false)
  const p = (value - min) / (max - min)
  return (
    <div className={`sl ${drag ? 'is-drag' : ''}`} style={{ '--p': p, '--marks': marks }}>
      <span className="sl-track"><span className="sl-fill" /><span className="ruler-ticks" /></span>
      <span className="sl-thumb"><Tag show place="above"><Flap text={tag} len={6} align="center" steps={1} stagger={6} /></Tag></span>
      <input type="range" min={min} max={max} step={step} value={value} aria-label={label} onChange={(e) => onChange(+e.target.value)}
        onPointerDown={() => setDrag(true)} onPointerUp={() => setDrag(false)} onBlur={() => setDrag(false)} />
    </div>
  )
}
export function Quality() {
  const [q, setQ] = useState(80)
  const mb = (2 + (q / 100) ** 2 * 40).toFixed(1), secs = Math.round(2 + (q / 100) ** 2 * 18)
  return (
    <div className="slq">
      <p className="label">Export quality</p>
      <Slider value={q} onChange={setQ} label="Export quality" tag={String(q)} />
      <div className="slq-facts">
        <span><i>SIZE</i><Flap board text={`${mb} MB`} len={7} align="right" /></span>
        <span><i>TIME</i><Flap board text={`${secs} S`} len={4} align="right" /></span>
        <span><i>GOOD FOR</i><Flap board text={q >= 90 ? 'PRINT' : q >= 60 ? 'SCREEN' : 'PREVIEW'} len={7} /></span>
      </div>
    </div>
  )
}
export function Remind() {
  const STOPS = [['5 MIN', '14:07'], ['15 MIN', '14:17'], ['1 HOUR', '15:02'], ['TONIGHT', '20:00'], ['TOMORROW', 'THU 9:00']]
  const [i, setI] = useState(2)
  return (
    <div className="slq">
      <p className="label">Remind me in</p>
      <Slider value={i} onChange={setI} min={0} max={4} label="Remind me in" tag={STOPS[i][0].split(' ')[0]} marks={4} />
      <Flap board text={`${STOPS[i][0]} · AT ${STOPS[i][1]}`} len={20} />
    </div>
  )
}

/* ================= 05 · List =================
   A board of rows. Sorting flips the letters in place, rows never jump. Picking a row hangs its details; removing one prints a receipt with undo. */
const CRITS = [
  { t: '09:30', who: 'MAYA LIN', room: '204', st: 'ON TIME' }, { t: '10:15', who: 'JO PARK', room: '118', st: 'DELAYED' },
  { t: '11:00', who: 'ARI SOTO', room: '204', st: 'ON TIME' }, { t: '13:30', who: 'BEN WEI', room: '310', st: 'BOARDING' }, { t: '14:45', who: 'KAI EDO', room: '118', st: 'ON TIME' },
]
export function Board() {
  const [rows, setRows] = useState(CRITS)
  const [by, setBy] = useState('t')
  const [pick, setPick] = useState(null)
  const pr = usePrinter()
  const sorted = [...rows].sort((a, b) => (a[by] < b[by] ? -1 : a[by] > b[by] ? 1 : 0))
  const remove = (r) => {
    const before = rows
    setRows((x) => x.filter((y) => y !== r)); setPick(null)
    pr.print(['REMOVED', `${r.who} · ${r.t} · RM ${r.room}`, now()], { undo: () => setRows(before) })
  }
  return (
    <div className="lst">
      <div className="lst-sort" role="group" aria-label="Sort by">
        {[['t', 'Time'], ['who', 'Name'], ['room', 'Room']].map(([k, l]) => <button key={k} type="button" className={by === k ? 'is-sel' : ''} aria-pressed={by === k} onClick={() => setBy(k)}>{l}</button>)}
      </div>
      <div className="lst-board" role="list">
        <div className="lst-row is-head" aria-hidden="true"><span>TIME</span><span>STUDENT</span><span>ROOM</span><span>STATUS</span></div>
        {Array.from({ length: CRITS.length }, (_, i) => {
          const r = sorted[i]
          return (
            <div key={i} className={`lst-row ${r && pick === r ? 'is-pick' : ''}`} role="listitem">
              <button type="button" className="lst-hit" disabled={!r} onClick={() => setPick(pick === r ? null : r)} aria-label={r ? `${r.who}, ${r.t}, room ${r.room}, ${r.st}` : 'empty'} />
              <Flap board text={r?.t ?? ''} len={5} /><Flap board text={r?.who ?? ''} len={9} /><Flap board text={r?.room ?? ''} len={3} />
              <Flap board text={r?.st ?? ''} len={8} className={r?.st === 'DELAYED' ? 'is-warn' : r?.st === 'BOARDING' ? 'is-accent' : ''} />
              {r && pick === r && (
                <span className="lst-tag"><Tag show place="right"><b>{r.who.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())}</b><span>Thesis crit · 30 min · Room {r.room}</span>
                  <span className="row"><button type="button" className="btn is-small is-danger" onClick={() => remove(r)}>Remove</button></span></Tag></span>
              )}
            </div>
          )
        })}
      </div>
      <div className="printer is-left"><Slips printer={pr} /></div>
    </div>
  )
}

/* ================= 06 · Menus =================
   The menu is a ticket. Pointing at an item flips its consequence onto the stub; choosing tears the ticket and prints a receipt. */
const MENU = [
  { id: 'dup', icon: IC.copy, name: 'Duplicate', fact: 'MAKES "BRIEF COPY"', done: ['DUPLICATED', 'Brief copy · in /Studio'] },
  { id: 'move', icon: IC.move, name: 'Move to…', fact: '6 FOLDERS', done: ['MOVED', 'Brief · to /Archive 2026'] },
  { id: 'share', icon: IC.link, name: 'Copy link', fact: 'ANYONE AT ARTCENTER', done: ['LINK COPIED', 'Anyone at ArtCenter can view'] },
  { id: 'del', icon: IC.trash, name: 'Delete', fact: '2.4 MB · UNDO 30 DAYS', done: ['DELETED', 'Brief · 2.4 MB · in Trash 30 days'], danger: true },
]
export function Ticket() {
  const [open, setOpen] = useState(false)
  const [hot, setHot] = useState(0)
  const pr = usePrinter()
  const list = useRef(null)
  useEffect(() => { if (open) list.current?.querySelectorAll('[role=menuitem]')[hot]?.focus() }, [open, hot])
  const choose = (m) => { setOpen(false); pr.print([m.done[0], m.done[1], now()], { tone: m.danger ? 'danger' : undefined, undo: () => {} }) }
  return (
    <div className="mn">
      <div className="file-card"><span className="file-ic">{li(IC.file)}</span><span><b>Brief</b><br /><span className="dim small">Edited 5 min ago · 2.4 MB</span></span>
        <span className="mn-anchor printer">
          <button type="button" className="icon-btn" aria-haspopup="menu" aria-expanded={open} aria-label="More actions" onClick={() => { setOpen((o) => !o); setHot(0) }}>{li(IC.more)}</button>
          {open && (
            <div className="ticket" role="menu" ref={list} onKeyDown={(e) => {
              const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]
              if (d) { e.preventDefault(); setHot((h) => (h + d + MENU.length) % MENU.length) }
              if (e.key === 'Escape') setOpen(false)
            }}>
              {MENU.map((m, i) => (
                <button key={m.id} type="button" role="menuitem" tabIndex={i === hot ? 0 : -1} className={`ticket-item ${m.danger ? 'is-danger' : ''} ${i === hot ? 'is-hot' : ''}`}
                  onPointerEnter={() => setHot(i)} onClick={() => choose(m)}>{li(m.icon)}{m.name}</button>
              ))}
              <div className="ticket-stub"><Flap text={MENU[hot].fact} len={21} /></div>
            </div>
          )}
          <Slips printer={pr} />
        </span>
      </div>
    </div>
  )
}

/* ================= 07 · Toolbars =================
   Pointing at a tool draws a dimension line down to what it will change, with the count. Using it says what it did on the toolbar's own board. */
const TOOLS = [
  { id: 'b', icon: IC.bold, name: 'Bold', key: '⌘B', did: 'BOLDED' }, { id: 'i', icon: IC.italic, name: 'Italic', key: '⌘I', did: 'ITALICIZED' },
  { id: 'l', icon: IC.link, name: 'Link', key: '⌘K', did: 'LINKED' }, { id: 'q', icon: IC.quote, name: 'Quote', key: '⌘⇧9', did: 'QUOTED' },
]
export function Editor() {
  const [hot, setHot] = useState(null)
  const [fx, setFx] = useState({})
  const [msg, setMsg] = useState('3 WORDS SELECTED')
  const box = useRef(null), sel = useRef(null)
  const [geo, setGeo] = useState(null)
  const measure = (id) => {
    const b = box.current?.getBoundingClientRect(), s = sel.current?.getBoundingClientRect(), t = box.current?.querySelector(`[data-tool="${id}"]`)?.getBoundingClientRect()
    if (!b || !s || !t) return setGeo(null)
    setGeo({ x: t.left + t.width / 2 - b.left, y0: t.bottom - b.top + 4, y1: s.top - b.top - 4, sx: s.left - b.left, sw: s.width })
  }
  const use = (t) => { setFx((f) => ({ ...f, [t.id]: !f[t.id] })); setMsg(`${fx[t.id] ? 'UN' : ''}${t.did} 3 WORDS`) }
  return (
    <div className="ed" ref={box} onPointerLeave={() => setHot(null)}>
      <div className="ed-bar" role="toolbar" aria-label="Formatting">
        {TOOLS.map((t) => (
          <button key={t.id} data-tool={t.id} type="button" className={`icon-btn ${fx[t.id] ? 'is-on' : ''}`} aria-pressed={!!fx[t.id]} aria-label={`${t.name}, ${t.key}`}
            onPointerEnter={() => { setHot(t.id); measure(t.id) }} onFocus={() => { setHot(t.id); measure(t.id) }} onBlur={() => setHot(null)} onClick={() => use(t)}>{li(t.icon)}</button>
        ))}
        <span className="ed-sep" />
        <Flap text={msg} len={21} className="ed-msg" />
      </div>
      <p className="ed-text">The final review is on <span ref={sel} className={`ed-sel ${fx.b ? 'fx-b' : ''} ${fx.i ? 'fx-i' : ''} ${fx.l ? 'fx-l' : ''} ${fx.q ? 'fx-q' : ''}`}>Thursday at noon</span> in room 204. Bring printed boards and the prototype on a laptop.</p>
      {hot && geo && (
        <span className="dim-line" aria-hidden="true" style={{ left: geo.x, top: geo.y0, height: Math.max(8, geo.y1 - geo.y0) }}>
          <span className="dim-label">{TOOLS.find((t) => t.id === hot).name.toUpperCase()} · 3 WORDS · {TOOLS.find((t) => t.id === hot).key}</span>
        </span>
      )}
      {hot && geo && <span className="dim-span" aria-hidden="true" style={{ left: geo.sx, top: geo.y1, width: geo.sw }} />}
    </div>
  )
}

/* ================= 08 · Buttons =================
   Hover flips the label to the consequence; pressing prints a receipt. A destructive button measures what it will remove and stamps when it is done. */
export function SendBtn() {
  const [st, setSt] = useState('idle')
  const [hov, setHov] = useState(false)
  const pr = usePrinter()
  const go = async () => {
    if (st !== 'idle') return
    setSt('sending'); await sleep(900); setSt('sent')
    pr.print(['SENT', 'to Maya, Jo and Ari', `${now()} · 3 attachments`], { undo: () => setSt('idle') })
    await sleep(2200); setSt('idle')
  }
  const label = st === 'sending' ? 'Sending…' : st === 'sent' ? 'Sent' : hov ? 'Send to 3' : 'Send'
  return (
    <span className="printer">
      <button type="button" className="btn is-primary" onPointerEnter={() => setHov(true)} onPointerLeave={() => setHov(false)} onFocus={() => setHov(true)} onBlur={() => setHov(false)} onClick={go}>
        {li(st === 'sent' ? IC.check : IC.send)}<Flap text={label} len={9} />
      </button>
      <Slips printer={pr} />
    </span>
  )
}
export function DeleteBtn() {
  const [hov, setHov] = useState(false)
  const [gone, setGone] = useState(false)
  const pr = usePrinter()
  return (
    <span className="del">
      <span className="printer">
        <button type="button" className="btn is-danger" disabled={gone} onPointerEnter={() => setHov(true)} onPointerLeave={() => setHov(false)} onFocus={() => setHov(true)} onBlur={() => setHov(false)}
          onClick={() => { setGone(true); setHov(false); pr.print(['DELETED', '12 files · 24 MB', `${now()} · in Trash 30 days`], { tone: 'danger', undo: () => setGone(false) }) }}>
          {li(IC.trash)}<Flap text={gone ? 'Deleted' : hov ? 'Delete 24 MB' : 'Delete 12 files'} len={15} />
        </button>
        <Slips printer={pr} />
      </span>
      <span className={`del-meter ${hov ? 'is-on' : ''}`} aria-hidden="true"><Ruler value={24} max={64} tone="danger" marks={8} label="24 of 64 MB freed" /></span>
      <Stamp text="DELETED" tone="danger" show={gone} className="del-stamp" />
    </span>
  )
}
export function CopyBtn() {
  const [c, setC] = useState(false)
  useEffect(() => { if (!c) return; const t = setTimeout(() => setC(false), 1800); return () => clearTimeout(t) }, [c])
  return <button type="button" className="btn is-quiet" onClick={() => { setC(true); navigator.clipboard?.writeText(location.href).catch(() => {}) }}>{li(c ? IC.check : IC.link)}<Flap text={c ? 'Copied' : 'Copy link'} len={9} /></button>
}

/* ================= 09 · Navigation =================
   The sidebar's counts are flaps; pointing at one says what it counts. A board at the top says where you are. */
const NAV = [
  { id: 'inbox', icon: IC.inbox, name: 'Inbox', n: '12', more: '12 NEW' }, { id: 'drafts', icon: IC.draft, name: 'Drafts', n: '3', more: '3 OPEN' },
  { id: 'sent', icon: IC.send, name: 'Sent', n: '', more: 'LAST 14:02' }, { id: 'arch', icon: IC.archive, name: 'Archive', n: '', more: '2,140' },
]
const TABS = [{ id: 'home', icon: IC.home, name: 'Home' }, { id: 'mail', icon: IC.mail, name: 'Mail', n: '12' }, { id: 'docs', icon: IC.file, name: 'Docs' }, { id: 'me', icon: IC.user, name: 'You' }]
export function Sidebar() {
  const [v, setV] = useState('inbox')
  const [hot, setHot] = useState(null)
  const cur = NAV.find((x) => x.id === v)
  return (
    <nav className="nav" aria-label="Mail">
      <div className="nav-where"><span className="dim small mono">YOU ARE IN</span><Flap board text={cur.name.toUpperCase()} len={7} /></div>
      {NAV.map((it) => (
        <button key={it.id} type="button" className={`nav-item ${v === it.id ? 'is-sel' : ''}`} aria-current={v === it.id ? 'page' : undefined}
          onPointerEnter={() => setHot(it.id)} onPointerLeave={() => setHot(null)} onFocus={() => setHot(it.id)} onBlur={() => setHot(null)} onClick={() => setV(it.id)}>
          {li(it.icon)}<span>{it.name}</span><Flap text={hot === it.id ? it.more : it.n} len={10} align="right" className="nav-n" />
        </button>
      ))}
    </nav>
  )
}
export function TabBar() {
  const [v, setV] = useState('mail')
  return (
    <div className="tabs" role="tablist">
      {TABS.map((t) => (
        <button key={t.id} type="button" role="tab" aria-selected={v === t.id} className={v === t.id ? 'is-sel' : ''} onClick={() => setV(t.id)}>
          <span className="tabs-ic">{li(t.icon)}{t.n && <span className="badge is-small">{t.n}</span>}</span><span>{t.name}</span>
        </button>
      ))}
    </div>
  )
}

/* ================= 10 · Text input =================
   The field counts on a board as you type, checks, and stamps the answer. Submitting prints a receipt of what you entered. */
const TAKEN = ['ben', 'admin', 'maya', 'dan']
export function SignUp() {
  const [name, setName] = useState('')
  const [st, setSt] = useState('empty')
  const [pw, setPw] = useState('')
  const pr = usePrinter(5200)
  useEffect(() => {
    if (!name) { setSt('empty'); return }
    if (!/^[a-z0-9_]{3,20}$/i.test(name)) { setSt('bad'); return }
    setSt('check')
    const t = setTimeout(() => setSt(TAKEN.includes(name.toLowerCase()) ? 'taken' : 'free'), 700)
    return () => clearTimeout(t)
  }, [name])
  const score = Math.min(4, (pw.length >= 8) + (pw.length >= 12) + /[0-9]/.test(pw) + /[^a-z0-9]/i.test(pw))
  const crack = ['INSTANTLY', '2 MINUTES', '3 DAYS', '40 YEARS', '1,000+ YEARS'][score]
  const ok = st === 'free' && score >= 2
  return (
    <form className="ti" onSubmit={(e) => { e.preventDefault(); if (ok) pr.print(['ACCOUNT CREATED', `@${name.toLowerCase()}`, `password: ${'•'.repeat(pw.length)}`, now()], { undo: () => { setName(''); setPw('') } }) }}>
      <label className="field">
        <span className="label">Username</span>
        <span className={`field-box is-${st}`}>
          <span className="field-at">@</span>
          <input value={name} onChange={(e) => setName(e.target.value.slice(0, 20))} placeholder="yourname" autoComplete="off" spellCheck={false} aria-describedby="u-fact" />
          <Flap text={`${name.length}/20`} len={5} align="right" className="field-count" />
        </span>
        <span className="field-fact" id="u-fact">
          <Flap text={{ empty: '3 TO 20 LETTERS OR DIGITS', bad: 'LETTERS, DIGITS AND _ ONLY', check: 'CHECKING…', taken: 'SOMEONE HAS IT', free: 'IT IS YOURS' }[st]} len={26} />
          {st === 'free' && <Stamp text="AVAILABLE" className="field-stamp" />}
          {st === 'taken' && <Stamp text="TAKEN" tone="danger" className="field-stamp" />}
        </span>
      </label>
      <label className="field">
        <span className="label">Password</span>
        <span className="field-box"><input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="8 or more" autoComplete="new-password" /></span>
        <Ruler value={pw ? score + 1 : 0} max={5} marks={5} tone={score >= 2 ? 'accent' : 'danger'} />
        <span className="field-fact"><Flap text={pw ? `TO CRACK: ${crack}` : 'LONGER IS STRONGER'} len={24} /></span>
      </label>
      <span className="printer"><button type="submit" className="btn is-primary" disabled={!ok}>{li(IC.user)}<Flap text={ok ? `Create @${name.toLowerCase()}` : 'Create account'} len={26} /></button><Slips printer={pr} /></span>
    </form>
  )
}
export function Search() {
  const ALL = ['Brief.pdf', 'Board crit notes', 'Bold type tests', 'Budget 2026', 'Book cover v3', 'Booking · Room 204']
  const [q, setQ] = useState('')
  const hits = q ? ALL.filter((x) => x.toLowerCase().includes(q.toLowerCase())) : []
  return (
    <label className="field">
      <span className="field-box">{li(IC.search)}<input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search files" aria-label="Search files" />
        <Flap text={q ? `${hits.length} FOUND` : ''} len={8} align="right" className="field-count" /></span>
    </label>
  )
}
