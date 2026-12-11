import { useEffect, useState } from 'react'
import { MfLoader, InLoader, MoLoader, PlLoader, STATES } from './tones.jsx'
import { GAMES, useDownload } from './engine.jsx'

const TONES = [
  {
    id: 'mf', n: '01', name: 'Matter-of-fact', C: MfLoader,
    line: 'A measuring instrument. It says how much has arrived, how long is left, and what A will do, before you press it.',
    why: [
      ['The pill is a ruler', 'One tick per 2.5% of the game, lit up to where the download is. A ruler can be read at a glance from across a room; a smooth bar has to be judged.'],
      ['Counter wheels', 'The amount that has arrived rolls on wheels, like a fuel pump. The last wheel spins at the speed of the transfer, so you can see the rate.'],
      ['The tick that matters', 'The tick where the game becomes playable is taller and yellow. That moment, not 100%, is what a player is waiting for.'],
      ['A states the result', '"Pause · keeps 29.7 GB" instead of "Pause", so you know nothing is lost before you press.'],
      ['Focus', 'A plain ring and a slightly lighter card. No glow and no scale: the information is the highlight.'],
    ],
    spec: [['Card', '480 wide · padding 24 · radius 24 · #141413, focused #1A1A19 with a 3 ring #F4F4F2'], ['Name', 'Inter Semi Bold 20 / 24 · unit Geist Mono 500 14, #8E8E8A'], ['Pill', '64 high · radius 32 · #232322 · padding 0 12 0 24'], ['Value', 'Geist Mono 600 26 · wheels 0.72 em wide'], ['Ticks', '40 × 2 wide, 20 high · lit #F4F4F2, unlit #3E3E3B · playable tick 32 high #FFC531'], ['Head', '2 × 44 line with a 10 wide pointer, #FFC531'], ['Button', '40 circle · paper on ink · icon 24, stroke 2'], ['Foot', 'Inter 14 / 20 · tabular figures']],
  },
  {
    id: 'in', n: '02', name: 'Intimate', C: InLoader,
    line: 'A small lit window in a dark room. Quiet, warm, close.',
    why: [
      ['Coming into the light', 'The cover starts in shadow and brightens with every gigabyte that arrives. How far along it is can be seen without reading.'],
      ['The lamp is the focus', 'When the card has focus a warm lamp hangs over it. Without focus it rests in the dark, like the rest of the room.'],
      ['A close voice', 'Two short sentences said the way someone next to you would: "About 6 minutes more. 29 of 48 gigabytes are home."'],
      ['The ember', 'Progress is a hair-thin thread with a glowing point at its tip, like a fuse burning slowly, never a loud bar.'],
      ['Soft hints', 'Lower case, and A is named for the feeling: "pause for now", "carry on".'],
    ],
    spec: [['Card', '420 wide · radius 20 · #15100C'], ['Art', '420 × 220 · brightness 0.18 → 1 and saturation 0.2 → 1 with progress'], ['Title', 'Instrument Serif Italic 32 / 36 · #F3E6D6'], ['Voice', 'Instrument Serif 22 / 28 · second line 17 / 24, #AD9A87'], ['Thread', '2 high · fill #FFB36B at 55% · ember 8 with a 20 glow'], ['Focus', 'lamp: radial #FFB36B at 35% over the art · outer glow 60 · 700 ms'], ['Rest', 'opacity 0.5 · no lamp'], ['Hint', 'Inter 14 · key 28 circle, 1.5 ring, Instrument Serif Italic']],
  },
  {
    id: 'mo', n: '03', name: 'Monumental', C: MoLoader,
    line: 'A standing slab. The game is the face; the percent is cut into it.',
    why: [
      ['The art is the face', 'The whole slab is the game. From three metres away, the art is the first thing you read.'],
      ['A numeral like a lock gate', 'The percent is taller than the title and fills from the floor up, like water rising in a lock.'],
      ['Words when there is no number', 'NEXT, INSTALL and READY replace the numeral, cut in the same size.'],
      ['Weight', 'Focus raises the slab 16 and brings its colour back over 800 ms, never a bounce. Without focus it stands grey.'],
    ],
    spec: [['Slab', '280 × 440 · radius 8 · full-bleed art, shade to 85% black at the foot'], ['Title', 'Big Shoulders Display 900 · 44 / 40 caps'], ['Numeral', 'Big Shoulders Display 900 · 200 / 160 · filled #FFF to the percent, 12% above · 2 stroke'], ['Facts', 'Big Shoulders Display 600 · 16 caps · tracking 0.12 em'], ['Focus', '4 ring #FFF · lift 16 · 800 ms, ease (0.2, 0, 0, 1)'], ['Rest', 'grayscale 0.8 · brightness 0.5'], ['Hint', 'key 30 circle, white · label 16 caps']],
  },
  {
    id: 'pl', n: '04', name: 'Playful', C: PlLoader,
    line: 'The download is a caterpillar crawling home. Its length is the progress.',
    why: [
      ['Length is progress', 'The caterpillar grows one segment for every tenth of the game, and the newest segment swells as it arrives. You read progress by how long it is, the way you would read a bar, only it is alive.'],
      ['The road ahead is drawn', 'Empty dashed slots show how far it still has to crawl, so the end is always in sight. Playful, but nothing is hidden.'],
      ['A flag where you can play', 'A small flag stands where the game becomes playable. The caterpillar passes it and the flag waves.'],
      ['Every state is a mood', 'It wiggles while it eats, falls asleep when paused (with the gigabytes it saved), waits its turn in the queue, curls up to install and hops when ready.'],
      ['Sticker focus', 'The card is a sticker: thick outline and a hard shadow. Focus peels it up with a springy tilt, the one place where the motion overshoots.'],
    ],
    spec: [['Card', '440 wide · padding 22 24 · radius 28 · #FFF6E0 · 3 outline #2B2340'], ['Shadow', 'hard, no blur · 4 4 at rest · 9 9 focused'], ['Focus', 'rotate −2°, scale 1.03 · spring (0.34, 1.56, 0.64, 1), 420 ms'], ['Type', 'Fredoka 700 24 title · Fredoka 600 20 line · Fredoka 500 15 facts'], ['Track', '10 slots, 34 apart · slot 30 circle, 2 dashed #2B2340 at 30%'], ['Segment', '30 circle · #7ED957, 3 outline · grows 0 → 1 as its tenth arrives · wave 1.2 s, 90 ms apart'], ['Head', '38 circle #FF6FA3 · eyes 9 · closed when paused'], ['Flag', 'at the playable point · #FFCF3F · waves once when passed'], ['Button', '40 high pill #2B2340, cream text · key 26 circle']],
  },
]

const MODES = ['Live', ...STATES.map(([k]) => k)]

/* One component, alone in the middle of the screen. Everything else is a control: which tone, which state,
   focus on or off, slow motion, restart, and the spec on demand. */
export default function App() {
  const fromHash = () => Math.max(0, TONES.findIndex((t) => `#${t.id}` === location.hash))
  const [ti, setTi] = useState(fromHash)
  const [mode, setMode] = useState('Live')
  const [focus, setFocus] = useState(true)
  const [slow, setSlow] = useState(false)
  const [spec, setSpec] = useState(false)
  const [press, setPress] = useState(false)
  const [toast, setToast] = useState(null)
  const t = TONES[ti]
  const d = useDownload(GAMES[0], mode === 'Live' && !spec, 0.18, slow ? 0.25 : 1)
  const x = mode === 'Live' ? d.x : STATES.find(([k]) => k === mode)[1]

  useEffect(() => { history.replaceState(null, '', `#${t.id}`) }, [t.id])
  useEffect(() => { const h = () => setTi(fromHash()); addEventListener('hashchange', h); return () => removeEventListener('hashchange', h) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const doA = () => {
    if (mode !== 'Live' || !focus) return
    setPress(true); setTimeout(() => setPress(false), 140)
    if (d.x.phase === 'ready') { setToast(`Starting ${d.x.title}`); setTimeout(() => setToast(null), 1800) } else d.a()
  }
  useEffect(() => {
    const k = (e) => {
      if (e.target.closest('button, input')) return
      if (e.key === 'Escape') setSpec(false)
      else if (e.key === 'Enter' || e.key === ' ' || e.key === 'a') { e.preventDefault(); doA() }
    }
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  })

  return (
    <div className={`view t-${t.id} ${slow ? 'is-slow' : ''}`}>
      <nav className="tones" aria-label="Tone">
        {TONES.map((o, i) => <button key={o.id} type="button" className={i === ti ? 'is-on' : ''} aria-pressed={i === ti} onClick={() => setTi(i)}>{o.name}</button>)}
      </nav>
      <p className="keyhint">{mode === 'Live' && focus ? <><kbd>Enter</kbd> is A</> : mode === 'Live' ? 'Focus is off' : `Still · ${mode}`}</p>

      <div className="center">
        <t.C x={x} focused={focus} onA={doA} press={press} />
        {toast && <span className="toast" role="status">{toast}</span>}
      </div>

      <div className="dock">
        <div className="seg" role="group" aria-label="State">
          {MODES.map((m) => <button key={m} type="button" className={m === mode ? 'is-on' : ''} aria-pressed={m === mode} onClick={() => setMode(m)}>{m}</button>)}
        </div>
        <label className="chip"><input type="checkbox" checked={focus} onChange={(e) => setFocus(e.target.checked)} /><span>Focus</span></label>
        <label className="chip"><input type="checkbox" checked={slow} onChange={(e) => setSlow(e.target.checked)} /><span>Slow motion</span></label>
        <button type="button" className="chip" onClick={() => { setMode('Live'); d.reset() }}>Restart</button>
        <button type="button" className="chip" onClick={() => setSpec(true)}>Spec</button>
      </div>

      {spec && (
        <div className="sheet-wrap" onClick={() => setSpec(false)}>
          <section className="sheet" role="dialog" aria-label={`${t.name} spec`} onClick={(e) => e.stopPropagation()}>
            <header><h2>{t.name} <span>Loaders · console · px at 1×</span></h2><button type="button" className="chip" onClick={() => setSpec(false)}>Close</button></header>
            <p className="sheet-line">{t.line}</p>
            <div className="sheet-cols">
              <div><h3>Why</h3><dl className="why">{t.why.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></div>
              <div><h3>Spec</h3><dl className="spec">{t.spec.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></div>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
