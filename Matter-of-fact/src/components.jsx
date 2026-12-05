import { useEffect, useRef, useState } from 'react'
import { li, IC, Flap, Fact, usePrinter, Slips, Stamp, Tag, useLinger, Ruler, now, Reels } from './objects.jsx'

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/* One concept, ten formats. Every component tells you what will happen before you act and what happened after,
   but each one says it in the format its own information calls for. The reason for each format is written above it. */

/* ================= 01 · Loaders · pump counter =================
   A fuel pump is the most trusted progress display in daily life: two wheels count together, what you got and what it
   costs, and a fixed rate is printed under them. An upload has the same three facts: MB sent, seconds left, and the rate
   that ties them. So the readout is counter wheels. The last wheel spins at the speed of the transfer, so you can see
   the rate, and the seconds wheel turns backwards because time is running out. A carry rolls the next wheel, as on a
   real counter. The ruler under it keeps the share of the whole in view. Nothing in it is decoration: stop the motion and
   every number is still there. When it ends, the place you were watching becomes the answer: what arrived and where. */
const FILES = [['brief.pdf', '1.2 MB'], ['photos.zip', '22.9 MB'], ['notes.md', '0.5 MB']]
export function Upload({ auto }) {
  const [p, setP] = useState(auto ? 0.62 : 0)
  const [run, setRun] = useState(false)
  const MB = 24.6, SECS = 6
  useEffect(() => {
    if (!run) return
    const t0 = performance.now() - p * SECS * 1000
    let id
    const tick = () => {
      const q = Math.min(1, (performance.now() - t0) / (SECS * 1000))
      setP(q)
      if (q >= 1) setRun(false); else id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [run]) // eslint-disable-line react-hooks/exhaustive-deps
  const done = p >= 1
  const sent = p * MB
  const left = (1 - p) * SECS
  const state = done ? 'Uploaded' : run ? 'Uploading' : p > 0 ? 'Paused' : 'Ready'
  return (
    <div className={`ld pump ${run ? 'is-run' : ''}`}>
      <div className="pump-face">
        <div className="pump-win is-main">
          <span className="pump-k">Sent</span>
          <span className="pump-v"><Reels value={sent} int={2} dec={1} label={`${sent.toFixed(1)} MB sent`} /><small>MB</small></span>
          <span className="pump-of">of {MB} MB</span>
        </div>
        <div className="pump-win">
          <span className="pump-k">Left</span>
          <span className="pump-v"><Reels value={left} int={1} dec={0} label={`${Math.ceil(left)} seconds left`} /><small>s</small></span>
        </div>
        <div className="pump-rate">
          <span className="pump-k">Rate</span>
          <span className="pump-r">{(MB / SECS).toFixed(1)} MB/s</span>
        </div>
      </div>
      <Ruler value={p} marks={20} />
      <span className="ld-facts" aria-live="polite">
        <b><Fact text={state} faces={['Uploading']} /></b>
        <span><Fact text={done ? `${now()} · to /Studio` : `${Math.round(p * 100)}% · 3 files`} faces={['00:00 · to /Studio', '100% · 3 files']} live={run} /></span>
      </span>
      {done
        ? <ul className="ld-done" role="status">{FILES.map(([n, sz]) => <li key={n}>{li(IC.check, 2)}<span>{n}</span><span className="dim">{sz}</span></li>)}</ul>
        : <p className="ld-list dim">{FILES.map(([n]) => n).join(' · ')}</p>}
      <div className="row">
        <button type="button" className="btn is-primary" disabled={auto} onClick={() => (done ? setP(0) : setRun((r) => !r))}>
          {li(done ? IC.back : run ? IC.clock : IC.upload)}<Fact text={done ? 'Undo upload' : run ? 'Pause' : p > 0 ? 'Resume' : 'Upload 3 files'} faces={['Upload 3 files']} />
        </button>
      </div>
    </div>
  )
}
// waiting has no percent to show, so it says why it is waiting and for how long, and gets more honest as time passes
export function Waiting() {
  const MSG = ['Connecting to the server', 'Still trying, the server is slow', 'Almost there, 1 of 3 retries left']
  const [s, setS] = useState(0)
  useEffect(() => { const id = setInterval(() => setS((x) => (x + 1) % 30), 1000); return () => clearInterval(id) }, [])
  return (
    <div className="ld-wait">
      <Fact text={MSG[Math.min(MSG.length - 1, Math.floor(s / 6))]} faces={MSG} />
      <span className="dim"><Fact text={`0:${String(s).padStart(2, '0')}`} faces={['0:00']} live /> waited</span>
    </div>
  )
}
// a known sequence: name the step, and show the whole row of them so "how many more" is visible
export function Steps() {
  const S = ['Checking files', 'Compressing', 'Uploading', 'Indexing']
  const [i, setI] = useState(0)
  useEffect(() => { const id = setInterval(() => setI((x) => (x + 1) % (S.length + 1)), 1600); return () => clearInterval(id) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="ld-steps">
      <span className="dim small"><Fact text={i < S.length ? `Step ${i + 1} of ${S.length}` : 'All 4 steps done'} faces={['All 4 steps done']} /></span>
      <Fact text={i < S.length ? S[i] : 'Ready'} faces={S} />
      <span className="seg">{S.map((_, k) => <i key={k} className={k < i ? 'is-done' : k === i ? 'is-now' : ''} />)}</span>
    </div>
  )
}

/* ================= 02 · Badges & tooltips · tag + stamp =================
   A tooltip is a label attached to a thing, so it hangs from it on a string and goes where it goes.
   A badge is just a number; what arrived hangs for a moment as a tag. A paid invoice is, in the real world, stamped:
   the stamp is the record, not a colour you have to decode. */
export function Inbox() {
  const [n, setN] = useState(12)
  const [last, setLast] = useState(null)
  const FROM = ['Maya · Crit moved to 3 pm', 'Jo · Final files', 'Dan Park · Week 10 brief', 'Ari · lunch?']
  const add = () => { setN((x) => x + 1); setLast(FROM[n % FROM.length]) }
  useEffect(() => { if (!last) return; const t = setTimeout(() => setLast(null), 2600); return () => clearTimeout(t) }, [last, n])
  return (
    <div className="bd">
      <span className="bd-anchor">
        <span className="bd-icon">{li(IC.inbox)}{n > 0 && <span className="badge" key={n}>{n > 99 ? '99+' : n}</span>}</span>
        <Tag show={!!last}><b>New</b><span>{last}</span></Tag>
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

/* ================= 03 · Selectors · the fact printed on the choice =================
   You pick a delivery option for its date and its price, so each option carries them in plain sight.
   Nothing to hover for. A sentence under the group restates what you have chosen. */
const SHIP = [
  { id: 'std', name: 'Standard', when: 'Thu, Dec 10', price: 'Free', say: 'Arrives Thursday, December 10, free.' },
  { id: 'exp', name: 'Express', when: 'Mon, Dec 7', price: '$9', say: 'Arrives Monday, December 7, for $9.' },
  { id: 'over', name: 'Overnight', when: 'Tomorrow', price: '$24', say: 'Arrives tomorrow by noon, for $24.' },
]
export function Shipping() {
  const [v, setV] = useState('std')
  return (
    <div className="sel">
      <div className="ship" role="radiogroup" aria-label="Delivery">
        {SHIP.map((s, i) => (
          <button key={s.id} type="button" role="radio" aria-checked={v === s.id} tabIndex={v === s.id ? 0 : -1} className={`ship-opt ${v === s.id ? 'is-sel' : ''}`} onClick={() => setV(s.id)}
            onKeyDown={(e) => { const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); const j = (i + d + SHIP.length) % SHIP.length; setV(SHIP[j].id); e.currentTarget.parentElement.children[j].focus() } }}>
            <span className="ship-dot" />
            <span className="ship-name">{s.name}</span>
            <span className="ship-when">{s.when}</span>
            <span className="ship-price">{s.price}</span>
          </button>
        ))}
      </div>
      <p className="sel-say" aria-live="polite"><Fact text={SHIP.find((s) => s.id === v).say} faces={SHIP.map((s) => s.say)} /></p>
    </div>
  )
}
// a checkbox's label names the setting; the right column says what checking it actually turns on
export function Checks() {
  const ROWS = [['receipts', 'Email me receipts', 'every order', 'never'], ['digest', 'Weekly digest', 'Mondays 9:00', 'off'], ['sms', 'Text when shipped', 'to •• 4821', 'off']]
  const [on, setOn] = useState({ receipts: true })
  return (
    <div className="checks">
      {ROWS.map(([id, label, yes, no]) => (
        <label key={id} className={`check ${on[id] ? 'is-on' : ''}`}>
          <input type="checkbox" checked={!!on[id]} onChange={() => setOn((o) => ({ ...o, [id]: !o[id] }))} />
          <span className="check-box">{on[id] && <span className="check-mark">{li(IC.check, 2.5)}</span>}</span>
          <span>{label}</span>
          <span className="check-fact"><Fact text={on[id] ? yes : no} faces={[yes, no]} align="right" /></span>
        </label>
      ))}
    </div>
  )
}
// "on" alone is half a sentence: a switch says until when
export function Switch() {
  const [on, setOn] = useState(false)
  return (
    <button type="button" role="switch" aria-checked={on} className={`switch ${on ? 'is-on' : ''}`} onClick={() => setOn((x) => !x)}>
      <span className="switch-track"><span className="switch-knob" /></span>
      <span>Do not disturb</span>
      <span className="switch-fact"><Fact text={on ? 'on until 8 am' : 'off, alerts on'} faces={['off, alerts on']} /></span>
    </button>
  )
}

/* ================= 04 · Sliders · ruler =================
   A slider is a ruler you can move: ticks give scale, the value sits above the thumb in figures,
   and what that value costs (size, time, use) is printed under the track as you drag. */
function Slider({ value, onChange, min = 0, max = 100, step = 1, label, tag, faces, marks = 10 }) {
  const [drag, setDrag] = useState(false)
  const p = (value - min) / (max - min)
  return (
    <div className={`sl ${drag ? 'is-drag' : ''}`} style={{ '--p': p, '--marks': marks }}>
      <span className="sl-track"><span className="sl-fill" /><span className="ruler-ticks" /></span>
      <span className="sl-thumb"><span className="sl-val"><Fact text={tag} faces={faces} align="center" live /></span></span>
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
      <Slider value={q} onChange={setQ} label="Export quality" tag={String(q)} faces={['100']} />
      <dl className="slq-facts">
        <div><dt>File size</dt><dd><Fact text={`${mb} MB`} faces={['42.0 MB']} live /></dd></div>
        <div><dt>Export time</dt><dd><Fact text={`${secs} s`} faces={['20 s']} live /></dd></div>
        <div><dt>Good for</dt><dd><Fact text={q >= 90 ? 'Print' : q >= 60 ? 'Screen' : 'Preview'} faces={['Preview', 'Screen']} /></dd></div>
      </dl>
    </div>
  )
}
export function Remind() {
  const STOPS = [['5 min', '14:07'], ['15 min', '14:17'], ['1 hour', '15:02'], ['Tonight', '20:00'], ['Tomorrow', 'Thu 9:00']]
  const [i, setI] = useState(2)
  return (
    <div className="slq">
      <p className="label">Remind me in</p>
      <Slider value={i} onChange={setI} min={0} max={4} label="Remind me in" tag={STOPS[i][0]} faces={STOPS.map((s) => s[0])} marks={4} />
      <p className="slq-say">At <b><Fact text={STOPS[i][1]} faces={['Thu 9:00']} /></b></p>
    </div>
  )
}

/* ================= 05 · List · departure board =================
   These rows are a timetable: time, name, room, status. A departure board is the format made for exactly that.
   Fixed columns mean sorting only changes letters in place, so no row jumps under your eye. A removed crit is not
   deleted from sight: like a cancelled train, it stays on the board marked CANCELLED until you undo or clear it. */
const CRITS = [
  { id: 1, t: '09:30', who: 'MAYA LIN', room: '204', st: 'ON TIME' }, { id: 2, t: '10:15', who: 'JO PARK', room: '118', st: 'DELAYED' },
  { id: 3, t: '11:00', who: 'ARI SOTO', room: '204', st: 'ON TIME' }, { id: 4, t: '13:30', who: 'BEN WEI', room: '310', st: 'BOARDING' }, { id: 5, t: '14:45', who: 'KAI EDO', room: '118', st: 'ON TIME' },
]
const title = (s) => s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())
export function Board() {
  const [rows, setRows] = useState(CRITS)
  const [by, setBy] = useState('t')
  const [pick, setPick] = useState(null)
  const sorted = [...rows].sort((a, b) => (a[by] < b[by] ? -1 : a[by] > b[by] ? 1 : 0))
  const cur = rows.find((r) => r.id === pick)
  const set = (id, patch) => setRows((x) => x.map((r) => (r.id === id ? { ...r, ...patch } : r)))
  return (
    <div className="lst">
      <div className="lst-sort" role="group" aria-label="Sort by">
        {[['t', 'Time'], ['who', 'Name'], ['room', 'Room']].map(([k, l]) => <button key={k} type="button" className={by === k ? 'is-sel' : ''} aria-pressed={by === k} onClick={() => setBy(k)}>{l}</button>)}
      </div>
      <div className="lst-board" role="list">
        <div className="lst-row is-head" aria-hidden="true"><span>TIME</span><span>STUDENT</span><span>ROOM</span><span>STATUS</span></div>
        {Array.from({ length: CRITS.length }, (_, i) => {
          const r = sorted[i]
          const st = r.was ? 'CANCELLED' : r.st
          return (
            <div key={i} className={`lst-row ${pick === r.id ? 'is-pick' : ''} ${r.was ? 'is-off' : ''}`} role="listitem">
              <button type="button" className="lst-hit" onClick={() => setPick(pick === r.id ? null : r.id)} aria-label={`${r.who}, ${r.t}, room ${r.room}, ${st}`} />
              <Flap board text={r.t} len={5} /><Flap board text={r.who} len={9} /><Flap board text={r.room} len={3} />
              <Flap board text={st} len={9} className={st === 'DELAYED' || st === 'CANCELLED' ? 'is-warn' : st === 'BOARDING' ? 'is-accent' : ''} />
            </div>
          )
        })}
      </div>
      <div className="lst-detail" aria-live="polite">
        {!cur && <span className="dim">Pick a row for its details.</span>}
        {cur && !cur.was && <><span><b>{title(cur.who)}</b> · Thesis crit · 30 min · Room {cur.room} · {cur.t}</span><button type="button" className="btn is-small is-danger" onClick={() => set(cur.id, { was: true })}>Cancel crit</button></>}
        {cur && cur.was && <><span><b>{title(cur.who)}</b> cancelled · the {cur.t} slot in Room {cur.room} is free</span><button type="button" className="btn is-small" onClick={() => set(cur.id, { was: false })}>Undo</button></>}
      </div>
    </div>
  )
}

/* ================= 06 · Menus · consequence column =================
   Like the shortcut column of a desktop menu, every item states its consequence on the right: how many, where, how long
   you can undo. Nothing to point at to find out. After you choose, the file itself reports its new state, with undo,
   because the file is what changed. */
const MENU = [
  { id: 'dup', icon: IC.copy, name: 'Duplicate', fact: 'as "Brief copy"', done: 'Duplicated as "Brief copy" in /Studio' },
  { id: 'move', icon: IC.move, name: 'Move to Archive', fact: '/Archive 2026', done: 'Moved to /Archive 2026' },
  { id: 'share', icon: IC.link, name: 'Copy link', fact: 'ArtCenter can view', done: 'Link copied · anyone at ArtCenter can view' },
  { id: 'del', icon: IC.trash, name: 'Delete', fact: 'undo for 30 days', done: 'In Trash · deleted for good on Jan 3', danger: true },
]
export function Ticket() {
  const [open, setOpen] = useState(false)
  const [hot, setHot] = useState(0)
  const [did, setDid] = useState(null)
  const list = useRef(null), btn = useRef(null)
  useEffect(() => { if (open) list.current?.querySelectorAll('[role=menuitem]')[hot]?.focus() }, [open, hot])
  useEffect(() => {
    if (!open) return
    const off = (e) => { if (!list.current?.contains(e.target) && !btn.current?.contains(e.target)) setOpen(false) }
    document.addEventListener('pointerdown', off)
    return () => document.removeEventListener('pointerdown', off)
  }, [open])
  const choose = (m) => { setOpen(false); setDid(m); btn.current?.focus() }
  return (
    <div className="mn">
      <div className={`file-card ${did?.danger ? 'is-gone' : ''}`}>
        <span className="file-ic">{li(IC.file)}</span>
        <span className="file-t"><b>Brief</b>
          <span className={`file-m ${did ? 'is-did' : ''}`} aria-live="polite">{did ? <>{did.done} · <button type="button" className="link-btn" onClick={() => setDid(null)}>Undo</button></> : 'Edited 5 min ago · 2.4 MB · /Studio'}</span>
        </span>
        <span className="mn-anchor">
          <button ref={btn} type="button" className="icon-btn" aria-haspopup="menu" aria-expanded={open} aria-label="More actions" onClick={() => { setOpen((o) => !o); setHot(0) }}>{li(IC.more)}</button>
          {open && (
            <div className="menu" role="menu" ref={list} onKeyDown={(e) => {
              const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]
              if (d) { e.preventDefault(); setHot((h) => (h + d + MENU.length) % MENU.length) }
              if (e.key === 'Escape') { setOpen(false); btn.current?.focus() }
            }}>
              {MENU.map((m, i) => (
                <button key={m.id} type="button" role="menuitem" tabIndex={i === hot ? 0 : -1} className={`menu-item ${m.danger ? 'is-danger' : ''} ${i === hot ? 'is-hot' : ''}`}
                  onPointerEnter={() => setHot(i)} onClick={() => choose(m)}>{li(m.icon)}<span>{m.name}</span><span className="menu-fact">{m.fact}</span></button>
              ))}
            </div>
          )}
        </span>
      </div>
    </div>
  )
}

/* ================= 07 · Toolbars · dimension line =================
   A format tool changes a measurable span of text, so it is marked the way a technical drawing marks a span: a line from
   the tool to the selection, labelled with the count and the key. Using it changes the text itself; one line in the
   toolbar names what was done, in place. */
const TOOLS = [
  { id: 'b', icon: IC.bold, name: 'Bold', key: '⌘B', did: 'Bolded' }, { id: 'i', icon: IC.italic, name: 'Italic', key: '⌘I', did: 'Italicized' },
  { id: 'l', icon: IC.link, name: 'Link', key: '⌘K', did: 'Linked' }, { id: 'q', icon: IC.quote, name: 'Quote', key: '⌘⇧9', did: 'Quoted' },
]
export function Editor() {
  const [hot, setHot] = useState(null)
  const [fx, setFx] = useState({})
  const [msg, setMsg] = useState('3 words selected')
  const box = useRef(null), sel = useRef(null)
  const [geo, setGeo] = useState(null)
  const measure = (id) => {
    const b = box.current?.getBoundingClientRect(), s = sel.current?.getBoundingClientRect(), t = box.current?.querySelector(`[data-tool="${id}"]`)?.getBoundingClientRect()
    if (!b || !s || !t) return setGeo(null)
    setGeo({ x: t.left + t.width / 2 - b.left, y0: t.bottom - b.top + 4, y1: s.top - b.top - 4, sx: s.left - b.left, sw: s.width })
  }
  const use = (t) => { setFx((f) => ({ ...f, [t.id]: !f[t.id] })); setMsg(`${fx[t.id] ? 'Removed ' + t.name.toLowerCase() + ' from' : t.did} 3 words`) }
  return (
    <div className="ed" ref={box} onPointerLeave={() => setHot(null)}>
      <div className="ed-bar" role="toolbar" aria-label="Formatting">
        {TOOLS.map((t) => (
          <button key={t.id} data-tool={t.id} type="button" className={`icon-btn ${fx[t.id] ? 'is-on' : ''}`} aria-pressed={!!fx[t.id]} aria-label={`${t.name}, ${t.key}`}
            onPointerEnter={() => { setHot(t.id); measure(t.id) }} onFocus={() => { setHot(t.id); measure(t.id) }} onBlur={() => setHot(null)} onClick={() => use(t)}>{li(t.icon)}</button>
        ))}
        <span className="ed-sep" />
        <span className="ed-msg" aria-live="polite"><Fact text={msg} faces={['Removed italic from 3 words']} /></span>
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

/* ================= 08 · Buttons · the label states the consequence =================
   A label is the last thing you read before you act, so it says the consequence: "Send to 3", "Delete 24 MB".
   Each kind of button confirms in the form that fits what it did:
   Send is a transaction, so it leaves a receipt as proof. Delete shows your storage before and after, then the button
   itself becomes Restore, because undo belongs where you pressed. Copy is trivial, so it only says it worked. */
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
        {li(st === 'sent' ? IC.check : IC.send)}<Fact text={label} faces={['Sending…', 'Send to 3']} />
      </button>
      <Slips printer={pr} />
    </span>
  )
}
export function DeleteBtn() {
  const [hov, setHov] = useState(false)
  const [gone, setGone] = useState(false)
  const USED = 64, FREE = 24
  return (
    <div className={`del ${hov && !gone ? 'is-hov' : ''} ${gone ? 'is-gone' : ''}`}>
      <div className="store" aria-hidden="true">
        <span className="store-keep" style={{ width: `${((USED - FREE) / USED) * 100}%` }} />
        <span className="store-cut" style={{ width: `${(FREE / USED) * 100}%` }} />
      </div>
      <p className="store-say" aria-live="polite"><Fact text={gone ? `${USED - FREE} of 100 MB used · 24 MB freed` : hov ? `${USED} → ${USED - FREE} MB of 100 MB used` : `${USED} of 100 MB used`} faces={['40 of 100 MB used · 24 MB freed']} /></p>
      <button type="button" className={`btn ${gone ? '' : 'is-danger'}`} onPointerEnter={() => setHov(true)} onPointerLeave={() => setHov(false)} onFocus={() => setHov(true)} onBlur={() => setHov(false)}
        onClick={() => { setGone((g) => !g); setHov(false) }}>
        {li(gone ? IC.back : IC.trash)}<Fact text={gone ? 'Restore 12 files' : hov ? 'Delete 24 MB' : 'Delete 12 files'} faces={['Restore 12 files']} />
      </button>
    </div>
  )
}
export function CopyBtn() {
  const [c, setC] = useState(false)
  useEffect(() => { if (!c) return; const t = setTimeout(() => setC(false), 1800); return () => clearTimeout(t) }, [c])
  return <button type="button" className="btn is-quiet" onClick={() => { setC(true); navigator.clipboard?.writeText(location.href).catch(() => {}) }}>{li(c ? IC.check : IC.link)}<Fact text={c ? 'Copied' : 'Copy link'} faces={['Copy link']} /></button>
}

/* ================= 09 · Navigation · counts that name themselves =================
   A bare "12" makes you guess what it counts. Pointing at it finishes the sentence, "12 new", in the same place,
   so the label never moves. Where you are is shown by the slab on the item, not by anything extra. */
const NAV = [
  { id: 'inbox', icon: IC.inbox, name: 'Inbox', n: '12', more: '12 new' }, { id: 'drafts', icon: IC.draft, name: 'Drafts', n: '3', more: '3 unsent' },
  { id: 'sent', icon: IC.send, name: 'Sent', n: '', more: 'last 14:02' }, { id: 'arch', icon: IC.archive, name: 'Archive', n: '', more: '2,140 threads' },
]
const TABS = [{ id: 'home', icon: IC.home, name: 'Home' }, { id: 'mail', icon: IC.mail, name: 'Mail', n: '12' }, { id: 'docs', icon: IC.file, name: 'Docs' }, { id: 'me', icon: IC.user, name: 'You' }]
export function Sidebar() {
  const [v, setV] = useState('inbox')
  const [hot, setHot] = useState(null)
  return (
    <nav className="nav" aria-label="Mail">
      {NAV.map((it) => (
        <button key={it.id} type="button" className={`nav-item ${v === it.id ? 'is-sel' : ''}`} aria-current={v === it.id ? 'page' : undefined}
          onPointerEnter={() => setHot(it.id)} onPointerLeave={() => setHot(null)} onFocus={() => setHot(it.id)} onBlur={() => setHot(null)} onClick={() => setV(it.id)}>
          {li(it.icon)}<span>{it.name}</span><span className="nav-n"><Fact text={hot === it.id ? it.more : it.n} faces={[it.more]} align="right" /></span>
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
