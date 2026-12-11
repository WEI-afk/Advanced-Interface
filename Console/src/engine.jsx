import { useEffect, useLayoutEffect, useRef, useState } from 'react'

/* One download queue, shared by every tone. The tones change how it looks and speaks, never what it does.
   Time is compressed: one real second is one minute in the console's world, so the demo finishes in seconds
   while every number it shows stays consistent with itself. */
export const RATE = 0.09 // GB per world-second = 90 MB/s
export const TIME = 60 // world seconds per real second
const INSTALL = 2.4 // real seconds to install = about 2 world minutes

export const GAMES = [
  { id: 'tide', title: 'Tidewater', size: 48.2, playable: 12.4, part: 'Chapter 1', last: 'Never played',
    art: { sky: ['#14213d', '#e07a5f'], sun: '#ffd6a5', sunY: 52, hills: ['#3d405b', '#2a2c44', '#191a2c'] } },
  { id: 'orbit', title: 'Paper Orbit', size: 12.6, playable: null, last: 'Played 3 days ago',
    art: { sky: ['#0b3c49', '#8ecae6'], sun: '#fefae0', sunY: 30, hills: ['#219ebc', '#126782', '#023047'] } },
  { id: 'lantern', title: 'Lantern Road', size: 3.1, playable: null, last: 'Update 1.4',
    art: { sky: ['#2b0f0e', '#f4a259'], sun: '#fff3b0', sunY: 44, hills: ['#5b2a1e', '#3b1a14', '#1f0e0b'] } },
]

const fresh = () => GAMES.map((g, i) => ({ ...g, done: i === 0 ? g.size * 0.18 : i === 2 ? 0.9 : 0, phase: i === 2 ? 'paused' : 'queued', inst: 0 }))

function step(items, dt) {
  const out = items.map((x) => ({ ...x }))
  const active = out.find((x) => x.phase === 'down' || x.phase === 'queued')
  for (const x of out) if (x.phase === 'down' && x !== active) x.phase = 'queued'
  if (active) {
    active.phase = 'down'
    active.done = Math.min(active.size, active.done + RATE * TIME * dt)
    if (active.done >= active.size) { active.phase = 'install'; active.inst = 0 }
  }
  for (const x of out) if (x.phase === 'install') { x.inst = Math.min(1, x.inst + dt / INSTALL); if (x.inst >= 1) { x.phase = 'ready'; x.readyAt = clock() } }
  return out
}

export const clock = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
// world minutes until this item finishes downloading, counting what is ahead of it in the queue
export function minutesLeft(items, i) {
  const x = items[i]
  if (x.phase === 'paused' || x.phase === 'install' || x.phase === 'ready') return (x.size - x.done) / RATE / 60
  let gb = 0
  for (let k = 0; k <= i; k++) if (items[k].phase === 'down' || items[k].phase === 'queued') gb += items[k].size - items[k].done
  return gb / RATE / 60
}
export const ahead = (items, i) => items.slice(0, i).find((x) => x.phase === 'down' || x.phase === 'queued')

export function useQueue(running) {
  const [items, setItems] = useState(fresh)
  useEffect(() => {
    if (!running) return
    let id, t = performance.now()
    const tick = (now) => { const dt = Math.min(0.1, (now - t) / 1000); t = now; setItems((xs) => step(xs, dt)); id = requestAnimationFrame(tick) }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [running])
  const toggle = (i) => setItems((xs) => xs.map((x, k) => (k !== i ? x : x.phase === 'paused' ? { ...x, phase: 'queued' } : x.phase === 'down' || x.phase === 'queued' ? { ...x, phase: 'paused' } : x)))
  const reset = () => setItems(fresh())
  return { items, toggle, reset }
}

/* The controller: a screen takes the keys once it is focused. Arrows move the choice, Enter is A, Escape is B. */
export function usePad(count, onA) {
  const [at, setAt] = useState(0)
  const [press, setPress] = useState(null)
  const flash = (k) => { setPress(k); setTimeout(() => setPress(null), 160) }
  const onKeyDown = (e) => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]
    if (d) { e.preventDefault(); setAt((a) => Math.max(0, Math.min(count - 1, a + d))) }
    else if (e.key === 'Enter' || e.key === ' ' || e.key === 'a') { e.preventDefault(); flash('A'); onA(at) }
    else if (e.key === 'Escape' || e.key === 'b') { flash('B') }
  }
  return { at, setAt, press, onKeyDown, flash }
}

/* The TV: every tone is drawn on a 1920 × 1080 frame and scaled to fit, as a console UI is. */
export function Tv({ children, className = '', onKeyDown, label, onLive }) {
  const box = useRef(null)
  const [s, setS] = useState(0.5)
  const [live, setLive] = useState(false)
  useLayoutEffect(() => {
    const ro = new ResizeObserver(([e]) => setS(e.contentRect.width / 1920))
    ro.observe(box.current)
    return () => ro.disconnect()
  }, [])
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { setLive(e.isIntersecting); onLive?.(e.isIntersecting) }, { threshold: 0.35 })
    io.observe(box.current)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={box} className={`tv ${className}`} tabIndex={0} onKeyDown={onKeyDown} role="application" aria-label={label} data-live={live}>
      <div className="tv-in" style={{ '--s': s }}>{typeof children === 'function' ? children(live) : children}</div>
    </div>
  )
}

/* Cover art for the made-up games: sky, sun and three ridges, so each tone can light it its own way. */
export function Cover({ g, className = '' }) {
  const a = g.art
  return (
    <svg className={`cover ${className}`} viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><linearGradient id={`sky-${g.id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a.sky[0]} /><stop offset="1" stopColor={a.sky[1]} /></linearGradient></defs>
      <rect width="160" height="90" fill={`url(#sky-${g.id})`} />
      <circle cx="104" cy={a.sunY} r="15" fill={a.sun} />
      <path d="M0 62 L28 48 L52 58 L80 40 L112 56 L140 46 L160 54 V90 H0Z" fill={a.hills[0]} />
      <path d="M0 72 L36 60 L70 70 L98 58 L130 68 L160 62 V90 H0Z" fill={a.hills[1]} />
      <path d="M0 82 L44 74 L88 82 L126 76 L160 80 V90 H0Z" fill={a.hills[2]} />
    </svg>
  )
}

/* Counter wheels (from the final's Loaders): each digit rolls into place; the last one turns continuously. */
const reduce = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
export function Reels({ value, int = 2, dec = 1, label }) {
  const n = Math.max(0, value) * 10 ** dec
  const glide = !reduce()
  const wheels = []
  for (let i = int + dec - 1; i >= 0; i--) {
    const unit = 10 ** i
    const d = Math.floor(n / unit) % 10
    let pos = d
    if (glide) { if (i === 0) pos = n % 10; else { const rem = n % unit; if (rem > unit - 1) pos = d + (rem - (unit - 1)) } }
    const lead = i > dec && n < unit
    wheels.push(<span key={i} className={`reel ${lead ? 'is-lead' : ''}`}><span className="reel-strip" style={{ '--pos': pos }}>{[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((x, k) => <span key={k}>{x}</span>)}</span></span>)
    if (i === dec && dec > 0) wheels.push(<span key="pt" className="reel-pt">.</span>)
  }
  return <span className="reels" role="img" aria-label={label}><span aria-hidden="true" className="reels-in">{wheels}</span></span>
}

export const gb = (x) => x.toFixed(1)
export const mins = (m) => (m < 1 ? 'under 1 min' : `${Math.ceil(m)} min`)

/* One download on its own, for showing the component by itself. Same rules as the queue. */
export function useDownload(g, live, start = 0.18, speed = 1) {
  const fresh = () => ({ ...g, done: g.size * start, phase: 'down', inst: 0, readyAt: null })
  const [x, setX] = useState(fresh)
  useEffect(() => {
    if (!live || (x.phase !== 'down' && x.phase !== 'install')) return
    let id, t = performance.now()
    const tick = (now) => {
      const dt = Math.min(0.1, (now - t) / 1000) * speed; t = now
      setX((y) => {
        if (y.phase === 'down') { const done = Math.min(y.size, y.done + RATE * TIME * dt * 0.5); return done >= y.size ? { ...y, done, phase: 'install', inst: 0 } : { ...y, done } }
        if (y.phase === 'install') { const inst = Math.min(1, y.inst + dt / INSTALL); return inst >= 1 ? { ...y, inst, phase: 'ready', readyAt: clock() } : { ...y, inst } }
        return y
      })
      id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [live, x.phase, speed]) // eslint-disable-line react-hooks/exhaustive-deps
  const a = () => setX((y) => (y.phase === 'down' ? { ...y, phase: 'paused' } : y.phase === 'paused' ? { ...y, phase: 'down' } : y))
  return { x, a, reset: () => setX(fresh()) }
}
export const minsOf = (x) => (x.phase === 'queued' ? (x.aheadMin ?? 0) : 0) + (x.size - x.done) / RATE / 60
