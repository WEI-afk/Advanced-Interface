import { useEffect, useRef, useState } from 'react'

/* ================= the five objects =================
   Matter-of-fact treats information as physical objects. Every component in the collection is built from these:
   Flap    text that changes flips letter by letter, like a departure board, inside a fixed width (never move what you read)
   Slips   a receipt prints out of the thing you pressed, says what happened, and tears off (confirm after)
   Stamp   a final state lands like a rubber stamp
   Tag     details hang from the thing on a string and swing in (tell ahead)
   Ruler   a consequence is measured before you commit */

export const li = (d, w = 1.5) => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d.map((p, i) => <path key={i} d={p} />)}</svg>
)
export const IC = {
  send: ['M3 10l14-7-5 14-2-6z', 'M10 11l7-8'], trash: ['M4 6h12', 'M8 6V4h4v2', 'M5.5 6l1 11h7l1-11'], archive: ['M3 4h14v4H3z', 'M4.5 8v8h11V8', 'M8 11h4'],
  upload: ['M10 13V3', 'M6 7l4-4 4 4', 'M4 13v3h12v-3'], download: ['M10 3v10', 'M6 9l4 4 4-4', 'M4 13v3h12v-3'], file: ['M5 3h6.500L15 6.500V17H5z', 'M11.500 3v3.500H15'],
  inbox: ['M3 11l2.500-7h9L17 11v5H3z', 'M3 11h4l1 2h4l1-2h4'], edit: ['M13 3.500l3.500 3.500L7 16.500H3.500V13z'], tag: ['M3 3h7l7 7-7 7-7-7z', 'M7 7h.010'],
  bold: ['M6 4h5a3 3 0 0 1 0 6H6z', 'M6 10h6a3 3 0 0 1 0 6H6z'], italic: ['M9 4h6', 'M5 16h6', 'M12 4L8 16'],
  link: ['M8.500 11.500a3 3 0 0 0 4.200 0l2.500-2.500a3 3 0 0 0-4.200-4.200l-1 1', 'M11.500 8.500a3 3 0 0 0-4.200 0L4.800 11a3 3 0 0 0 4.200 4.200l1-1'],
  list: ['M7 5h10', 'M7 10h10', 'M7 15h10', 'M3.500 5h.010', 'M3.500 10h.010', 'M3.500 15h.010'], quote: ['M4 6h5v5H6l-2 3z', 'M11 6h5v5h-3l-2 3z'],
  search: ['M9 3.500a5.500 5.500 0 1 0 0 11 5.500 5.500 0 0 0 0-11z', 'M13 13l4 4'], user: ['M10 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', 'M4.500 17a5.500 5.500 0 0 1 11 0'],
  check: ['M4 10.500l4 4 8-9'], x: ['M5 5l10 10', 'M15 5L5 15'], copy: ['M7 7h9v9H7z', 'M4 13V4h9'], clock: ['M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M10 6v4l3 2'],
  mail: ['M3 5h14v10H3z', 'M3 5l7 6 7-6'], more: ['M5 10h.010', 'M10 10h.010', 'M15 10h.010'], move: ['M3 6h5l2 2h7v8H3z'], star: ['M10 3l2.100 4.300 4.700.700-3.400 3.300.800 4.700L10 13.800 5.800 16l.800-4.700L3.200 8l4.700-.700z'],
  draft: ['M5 3h10v14H5z', 'M8 7h4', 'M8 10h4'], grid: ['M3.500 3.500h5v5h-5z', 'M11.500 3.500h5v5h-5z', 'M3.500 11.500h5v5h-5z', 'M11.500 11.500h5v5h-5z'],
  home: ['M3 9l7-6 7 6v8H3z', 'M8 17v-5h4v5'], gear: ['M10 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', 'M10 2.500v2', 'M10 15.500v2', 'M2.500 10h2', 'M15.500 10h2', 'M4.700 4.700l1.400 1.400', 'M13.900 13.900l1.400 1.400', 'M4.700 15.300l1.400-1.400', 'M13.900 6.100l1.400-1.400'],
  image: ['M3 4h14v12H3z', 'M3 13l4-4 4 4 2-2 4 4', 'M13 7.500h.010'], plus: ['M10 4v12', 'M4 10h12'], chev: ['M6 8l4 4 4-4'], up: ['M10 16V4', 'M5 9l5-5 5 5'],
  lock: ['M5 9h10v8H5z', 'M7 9V6a3 3 0 0 1 6 0v3'], arrow: ['M4 10h12', 'M11 5l5 5-5 5'], back: ['M16 10H4', 'M9 5l-5 5 5 5'],
}

const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
const NOISE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'

/* ---------- Flap: departure-board text ---------- */
function FlapCell({ ch, delay, steps }) {
  const [cur, setCur] = useState(ch)
  const [n, setN] = useState(0)
  useEffect(() => {
    if (ch === cur) return
    if (reduced()) { setCur(ch); return }
    const ts = []
    for (let s = 1; s <= steps + 1; s++) {
      ts.push(setTimeout(() => { setCur(s > steps ? ch : NOISE[Math.floor(Math.random() * NOISE.length)]); setN((x) => x + 1) }, delay + s * 50))
    }
    return () => ts.forEach(clearTimeout)
  }, [ch]) // eslint-disable-line react-hooks/exhaustive-deps
  return <span className="flap-c" aria-hidden="true"><i key={n}>{cur === ' ' ? ' ' : cur}</i></span>
}
// text: what it says now · len: the widest it will ever say, so the box never changes size · board: draw the cells
export function Flap({ text, len = 0, board = false, className = '', stagger = 16, steps = 3, align = 'left' }) {
  const t = String(text)
  const n = Math.max(len, t.length)
  const padded = align === 'right' ? t.padStart(n, ' ') : align === 'center' ? t.padStart(Math.floor((n + t.length) / 2), ' ').padEnd(n, ' ') : t.padEnd(n, ' ')
  return (
    <span className={`flap ${board ? 'is-board' : ''} ${className}`} role="text" aria-label={t}>
      {padded.split('').map((c, i) => <FlapCell key={i} ch={c} delay={i * stagger} steps={steps} />)}
    </span>
  )
}

/* ---------- Fact: words that change in place ----------
   No scramble: a new value is readable the moment it lands. The span reserves the width of its widest value (faces),
   so nothing beside it moves. live: for values that update many times a second (a percent), no entrance at all. */
export function Fact({ text, faces = [], className = '', align = 'left', live = false }) {
  const t = String(text)
  const all = [...new Set([t, ...faces.map(String)])]
  return (
    <span className={`fact is-${align} ${live ? 'is-live' : ''} ${className}`}>
      {all.map((f) => <span key={`g${f}`} className="fact-g" aria-hidden="true">{f}</span>)}
      <span key={live ? 'now' : t} className="fact-now">{t}</span>
    </span>
  )
}

/* ---------- Slips: receipts ---------- */
export function usePrinter(keep = 4600) {
  const [slips, setSlips] = useState([])
  const timers = useRef([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const tear = (id) => {
    setSlips((s) => s.map((x) => (x.id === id ? { ...x, out: true } : x)))
    timers.current.push(setTimeout(() => setSlips((s) => s.filter((x) => x.id !== id)), 420))
  }
  const print = (lines, opts = {}) => {
    const id = Math.random().toString(36).slice(2)
    setSlips((s) => [...s.filter((x) => !x.out).slice(-1).map((x) => ({ ...x, out: true })), { id, lines, ...opts }])
    timers.current.push(setTimeout(() => tear(id), opts.keep ?? keep))
  }
  return { slips, print, tear }
}
export const now = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
export function Slips({ printer, place = 'below' }) {
  return (
    <div className={`slips is-${place}`} aria-live="polite">
      {printer.slips.map((s) => (
        <div key={s.id} className={`slip ${s.out ? 'is-out' : ''} ${s.tone ? `is-${s.tone}` : ''}`} role="status">
          {s.lines.map((l, i) => <p key={i} className={i === 0 ? 'slip-h' : ''}>{l}</p>)}
          {s.undo && <button type="button" className="slip-undo" onClick={() => { s.undo(); printer.tear(s.id) }}>Undo</button>}
        </div>
      ))}
    </div>
  )
}

/* ---------- Stamp ---------- */
export function Stamp({ text, tone = 'accent', show = true, className = '' }) {
  return show ? <span className={`stamp is-${tone} ${className}`} key={text}>{text}</span> : null
}

/* ---------- Tag: hangs on a string and swings in ---------- */
export function Tag({ children, show, place = 'below', className = '' }) {
  return (
    <span className={`tag-wrap is-${place} ${show ? 'is-on' : ''} ${className}`} aria-hidden={!show}>
      <span className="tag-string" />
      <span className="tag">{children}</span>
    </span>
  )
}
// coyote time for hover: the tag lingers a moment after the pointer leaves, so moving between neighbours never flickers
export function useLinger(ms = 160) {
  const [hot, setHot] = useState(null)
  const t = useRef()
  useEffect(() => () => clearTimeout(t.current), [])
  return [hot, (v) => { clearTimeout(t.current); setHot(v) }, () => { clearTimeout(t.current); t.current = setTimeout(() => setHot(null), ms) }]
}

/* ---------- Ruler ---------- */
export function Ruler({ value, max = 1, marks = 10, tone = 'accent', label, className = '' }) {
  const p = Math.max(0, Math.min(1, value / max))
  return (
    <span className={`ruler is-${tone} ${className}`} style={{ '--p': p, '--marks': marks }}>
      <span className="ruler-fill" />
      <span className="ruler-ticks" />
      {label != null && <span className="ruler-label">{label}</span>}
    </span>
  )
}

/* Counter reels, like the wheels in a fuel pump or an odometer. Each digit is a printed strip 0–9 that rolls into place.
   The last wheel turns continuously, so how fast it spins is the rate; a wheel only turns over when the one to its right
   passes 9, so a carry is visible. With reduced motion the wheels snap to whole digits. */
const reduceMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
export function Reels({ value, int = 2, dec = 1, smooth = true, className = '', label }) {
  const n = Math.max(0, value) * 10 ** dec
  const total = int + dec
  const glide = smooth && !reduceMotion()
  const wheels = []
  for (let i = total - 1; i >= 0; i--) {
    const unit = 10 ** i
    const d = Math.floor(n / unit) % 10
    let pos = d
    if (glide) {
      if (i === 0) pos = n % 10
      else { const rem = n % unit; if (rem > unit - 1) pos = d + (rem - (unit - 1)) }
    }
    const lead = i >= dec && i > dec && n < unit // a leading zero is printed, but faint, as on a pump
    wheels.push(
      <span key={i} className={`reel ${lead ? 'is-lead' : ''}`}>
        <span className="reel-strip" style={{ '--pos': pos }}>{[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((x, k) => <span key={k}>{x}</span>)}</span>
      </span>,
    )
    if (i === dec && dec > 0) wheels.push(<span key="pt" className="reel-pt">.</span>)
  }
  return <span className={`reels ${className}`} role="img" aria-label={label ?? value.toFixed(dec)}><span aria-hidden="true" className="reels-in">{wheels}</span></span>
}
