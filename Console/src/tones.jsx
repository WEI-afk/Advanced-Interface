import { useEffect, useRef, useState } from 'react'
import { Cover, Reels, GAMES, gb, mins, minsOf, useDownload } from './engine.jsx'

const [TIDE, ORBIT, LANTERN] = GAMES
// the same five states, drawn by every tone
export const STATES = [
  ['Queued', { ...ORBIT, done: 0, phase: 'queued', ahead: 'Tidewater', aheadMin: 6 }],
  ['Downloading', { ...TIDE, done: 29.7, phase: 'down' }],
  ['Paused', { ...LANTERN, done: 0.9, phase: 'paused' }],
  ['Installing', { ...ORBIT, done: 12.6, phase: 'install', inst: 0.5 }],
  ['Ready', { ...TIDE, done: 48.2, phase: 'ready', readyAt: '21:42' }],
]

/* an icon for what A will do, drawn in 24 × 24 with a 2 stroke */
const ICON = {
  pause: <path d="M9 6v12M15 6v12" />,
  play: <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none" />,
  wait: <path d="M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z" />,
}
const Icon = ({ k }) => <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICON[k]}</svg>
const iconFor = (x) => (x.phase === 'down' || x.phase === 'queued' ? 'pause' : x.phase === 'install' ? 'wait' : 'play')

/* ======================= Matter-of-fact =======================
   A measuring instrument. The pill is a ruler: one tick per 2.5% of the game, lit up to where the download is.
   The number on the left is the amount that has arrived, on counter wheels; the unit sits top right like a scale's.
   The tick where the game becomes playable is printed taller and in signal yellow, because that is the moment a
   player is waiting for. The button says what A will do, and the line under it what that keeps. */
const TICKS = 40
function mfFacts(x) {
  const m = minsOf(x)
  if (x.phase === 'down') return `of ${gb(x.size)} · ${mins(m)} left · 90 MB/s`
  if (x.phase === 'queued') return `of ${gb(x.size)} · starts after ${x.ahead} · ${mins(m)}`
  if (x.phase === 'paused') return `of ${gb(x.size)} · paused · 0 MB/s`
  if (x.phase === 'install') return `downloaded · installing, about 1 min`
  return `installed at ${x.readyAt}`
}
function mfA(x) {
  if (x.phase === 'down' || x.phase === 'queued') return x.done > 0 ? `Pause · keeps ${gb(x.done)} GB` : 'Hold · stays in the queue'
  if (x.phase === 'paused') return x.done > 0 ? `Resume from ${gb(x.done)} GB` : 'Resume'
  if (x.phase === 'install') return 'Wait · installing'
  return 'Play'
}
export function MfLoader({ x, focused = true, onA, press }) {
  const p = x.phase === 'install' || x.phase === 'ready' ? 1 : x.done / x.size
  const lit = Math.round(p * TICKS)
  const play = x.playable ? Math.round((x.playable / x.size) * TICKS) : -1
  return (
    <div className={`mfl ${focused ? 'is-focus' : ''} is-${x.phase}`}>
      <div className="mfl-top"><span className="mfl-name">{x.title}</span><span className="mfl-unit">GB</span></div>
      <div className="mfl-pill">
        <span className="mfl-val"><Reels value={x.done} int={2} dec={1} label={`${gb(x.done)} gigabytes`} /></span>
        <span className="mfl-ruler" style={{ '--p': p }} aria-hidden="true">
          {Array.from({ length: TICKS }, (_, i) => <i key={i} className={`${i < lit ? 'is-lit' : ''} ${i === play ? 'is-play' : ''}`} />)}
          {x.phase !== 'ready' && <b className="mfl-head" />}
        </span>
        <button type="button" className={`mfl-btn ${press ? 'is-down' : ''}`} onClick={onA} disabled={x.phase === 'install'} aria-label={mfA(x)} tabIndex={-1}><Icon k={iconFor(x)} /></button>
      </div>
      <div className="mfl-foot">
        <span>{mfFacts(x)}</span>
        {x.playable && x.phase !== 'ready' && <span className="mfl-play">Playable at {x.playable}</span>}
      </div>
      <div className="mfl-a"><kbd>A</kbd>{mfA(x)}</div>
    </div>
  )
}

/* ======================= Intimate =======================
   A small lit window in a dark room. The cover starts in shadow and comes into the light as the game arrives.
   When the card has focus a warm lamp hangs over it; without focus it rests in the dark. The words are a quiet
   sentence, and progress is a hair-thin thread with an ember at its tip. */
function inSay(x) {
  const m = Math.ceil(minsOf(x))
  if (x.phase === 'ready') return ['Ready.', 'Whenever you are.']
  if (x.phase === 'install') return ['Almost home.', 'Unpacking the last few pieces.']
  if (x.phase === 'paused') return ['Resting for now.', x.done > 0 ? `${x.done.toFixed(1)} of ${Math.round(x.size)} gigabytes are kept safe.` : 'It will wait here until you are ready.']
  if (x.phase === 'queued') return [`After ${x.ahead}.`, `About ${m} minutes from now.`]
  return [`About ${m} ${m === 1 ? 'minute' : 'minutes'} more.`, `${Math.floor(x.done)} of ${Math.round(x.size)} gigabytes are home.`]
}
const inA = (x) => (x.phase === 'ready' ? 'play' : x.phase === 'paused' ? 'carry on' : x.phase === 'install' ? 'nearly there' : 'pause for now')
export function InLoader({ x, focused = true, onA, press }) {
  const p = x.phase === 'install' || x.phase === 'ready' ? 1 : x.done / x.size
  const [l1, l2] = inSay(x)
  return (
    <div className={`inl ${focused ? 'is-focus' : ''} is-${x.phase}`} style={{ '--p': p }}>
      <div className="inl-art"><Cover g={x} /><span className="inl-lamp" /></div>
      <div className="inl-body">
        <h4>{x.title}</h4>
        <p className="inl-l1">{l1}</p>
        <p className="inl-l2">{l2}</p>
        <div className="inl-thread"><i /></div>
        <button type="button" className={`inl-a ${press ? 'is-down' : ''}`} onClick={onA} tabIndex={-1} disabled={x.phase === 'install'}><kbd>a</kbd>{inA(x)}</button>
      </div>
    </div>
  )
}

/* ======================= Monumental =======================
   A standing slab. The game's art is the whole face; the percent is cut into it as a numeral taller than the title,
   and it fills from the floor up like water in a lock. Focus raises the slab and brings the colour back; without
   focus it stands grey. Words replace the numeral when there is no percent to give. */
function moFacts(x) {
  const m = minsOf(x)
  if (x.phase === 'down') return [`${gb(x.done)} / ${gb(x.size)} GB`, `${mins(m)} left`]
  if (x.phase === 'queued') return [`After ${x.ahead}`, `${mins(m)}`]
  if (x.phase === 'paused') return [`${gb(x.done)} / ${gb(x.size)} GB`, 'Paused']
  if (x.phase === 'install') return [`${gb(x.size)} GB`, 'Under 2 min']
  return [`${gb(x.size)} GB`, `Since ${x.readyAt}`]
}
const moA = (x) => (x.phase === 'ready' ? 'PLAY' : x.phase === 'paused' ? 'RESUME' : x.phase === 'install' ? 'WAIT' : 'PAUSE')
export function MoLoader({ x, focused = true, onA, press }) {
  const p = x.phase === 'install' || x.phase === 'ready' ? 1 : x.done / x.size
  const word = x.phase === 'ready' ? 'READY' : x.phase === 'install' ? 'INSTALL' : x.phase === 'queued' ? 'NEXT' : null
  return (
    <div className={`mol ${focused ? 'is-focus' : ''} is-${x.phase}`} style={{ '--p': p }}>
      <Cover g={x} />
      <span className="mol-shade" />
      <h4 className="mol-title">{x.title}</h4>
      <div className={`mol-num ${word ? 'is-word' : ''}`} aria-label={word ?? `${Math.floor(p * 100)} percent`}>{word ?? <>{Math.floor(p * 100)}<small>%</small></>}</div>
      <ul className="mol-facts">{moFacts(x).map((f) => <li key={f}>{f}</li>)}</ul>
      <button type="button" className={`mol-a ${press ? 'is-down' : ''}`} onClick={onA} tabIndex={-1} disabled={x.phase === 'install'}><kbd>A</kbd>{moA(x)}</button>
    </div>
  )
}

/* ---------- the live example: one component, running, driven by Enter / Space as A ---------- */
export function Live({ C, game = TIDE }) {
  const box = useRef(null)
  const [live, setLive] = useState(false)
  const [press, setPress] = useState(false)
  const [toast, setToast] = useState(null)
  const d = useDownload(game, live)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting), { threshold: 0.4 })
    io.observe(box.current)
    return () => io.disconnect()
  }, [])
  const doA = () => {
    setPress(true); setTimeout(() => setPress(false), 140)
    if (d.x.phase === 'ready') { setToast(`Starting ${d.x.title}`); setTimeout(() => setToast(null), 1800) } else d.a()
  }
  return (
    <div className="live">
      <div ref={box} className="stage" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'a') { e.preventDefault(); doA() } }} aria-label={`${game.title} download. Press Enter for A.`}>
        <C x={d.x} onA={doA} press={press} />
        {toast && <span className="stage-toast" role="status">{toast}</span>}
      </div>
      <div className="live-bar"><span>Click the component, then <kbd>Enter</kbd> is A</span><button type="button" onClick={d.reset}>Restart</button></div>
    </div>
  )
}

/* ======================= Playful =======================
   The download is a caterpillar crawling home. It grows one segment for every tenth of the game, so its length is
   the progress, and the empty dashed slots ahead show how far it still has to go. A little flag stands where the
   game becomes playable. It wiggles while it eats, falls asleep when paused, waits its turn when queued, curls up
   to install and hops when it is ready. The card is a sticker: thick outline, hard shadow, and focus peels it up
   with a springy tilt. Every joke still carries a fact. */
const SLOTS = 10
const STEP = 34
function plSay(x) {
  const m = Math.ceil(minsOf(x))
  if (x.phase === 'ready') return ["Ready! Let's play", `${gb(x.size)} GB, all here`]
  if (x.phase === 'install') return ['Curling up to install…', 'about 1 min']
  if (x.phase === 'paused') return ['Napping', x.done > 0 ? `${gb(x.done)} GB saved, nothing lost` : 'not started yet']
  if (x.phase === 'queued') return [`Waiting behind ${x.ahead}`, `starts in ${m} min`]
  return [`${m} min to go!`, `${gb(x.done)} of ${gb(x.size)} GB · 90 MB/s`]
}
const plA = (x) => (x.phase === 'ready' ? 'Play!' : x.phase === 'paused' ? 'Wake up' : x.phase === 'install' ? 'Hang on' : 'Pause')
export function PlLoader({ x, focused = true, onA, press }) {
  const p = x.phase === 'install' || x.phase === 'ready' ? 1 : x.done / x.size
  const L = p * (SLOTS - 1)
  const flag = x.playable ? (x.playable / x.size) * (SLOTS - 1) : null
  const [l1, l2] = plSay(x)
  return (
    <div className={`pll ${focused ? 'is-focus' : ''} is-${x.phase}`}>
      <div className="pll-top"><span className="pll-name">{x.title}</span><span className="pll-pct">{Math.floor(p * 100)}%</span></div>
      <div className="pll-track" aria-hidden="true">
        {Array.from({ length: SLOTS }, (_, k) => <i key={`s${k}`} className="pll-slot" style={{ left: k * STEP }} />)}
        {flag != null && <span className={`pll-flag ${L >= flag ? 'is-passed' : ''}`} style={{ left: flag * STEP + 14 }}><b>play here!</b></span>}
        {Array.from({ length: SLOTS - 1 }, (_, k) => k < L && <i key={`b${k}`} className="pll-seg" style={{ left: k * STEP, '--k': k, '--g': Math.min(1, L - k) }} />)}
        <span className="pll-head" style={{ left: L * STEP }}>
          <i className="pll-eye" /><i className="pll-eye" />
          {x.phase === 'paused' && <b className="pll-z">z<small>z</small></b>}
        </span>
      </div>
      <p className="pll-l1">{l1}</p>
      <p className="pll-l2">{l2}</p>
      <button type="button" className={`pll-a ${press ? 'is-down' : ''}`} onClick={onA} tabIndex={-1} disabled={x.phase === 'install'}><kbd>A</kbd>{plA(x)}</button>
    </div>
  )
}
