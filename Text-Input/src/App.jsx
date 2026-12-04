import { useEffect, useState } from 'react'
import { Composer, Chip, SAMPLE } from './Composer.jsx'

/* ================= Week 10 · Text input =================
   An advanced prompt field in two tones. Each page runs Example → Configurations → States → Specifications. */

function Switch({ label, value, options, onChange }) {
  return (
    <div className="sw">
      <span className="sw-k">{label}</span>
      <div className="seg" role="radiogroup" aria-label={label}>
        {options.map(([v, l]) => (
          <button key={String(v)} type="button" role="radio" aria-checked={value === v} className={value === v ? 'is-on' : ''} onClick={() => onChange(v)}>{l}</button>
        ))}
      </div>
    </div>
  )
}

function Example({ sys, auto }) {
  const [multi, setMulti] = useState(true)
  const [models, setModels] = useState(true)
  const [seed, setSeed] = useState(0)
  const [full, setFull] = useState(true)
  if (auto) return <div className="ex"><Composer sys={sys} auto /></div>
  return (
    <div className="ex">
      <div className="ex-stage">
        <Composer key={`${multi}${models}${seed}`} sys={sys} multi={multi} models={models}
          text={full ? 'Which of these is closest to the Salk courtyard? Compare the plan with the site photo.' : ''}
          files={full ? [SAMPLE.plan, SAMPLE.site, SAMPLE.link] : []} />
      </div>
      <div className="ex-controls">
        <Switch label="Lines" value={multi} onChange={setMulti} options={[[true, 'Multi line'], [false, 'Single line']]} />
        <Switch label="Model selector" value={models} onChange={setModels} options={[[true, 'Shown'], [false, 'Hidden']]} />
        <Switch label="Start from" value={full} onChange={(v) => { setFull(v); setSeed((s) => s + 1) }} options={[[false, 'Zero state'], [true, 'A filled message']]} />
      </div>
    </div>
  )
}

/* ================= static samples ================= */
function Sample({ label, children }) {
  return (
    <figure className="sample">
      <figcaption>{label}</figcaption>
      <div className="sample-body" inert="" aria-hidden="true">{children}</div>
    </figure>
  )
}
function StateGrid({ cols, rows }) {
  return (
    <div className="sg-wrap">
      <div className="sg" style={{ '--cols': cols.length }} inert="" aria-hidden="true">
        <span />
        {cols.map((c) => <span key={c} className="sg-h">{c}</span>)}
        {rows.map(([k, cells]) => [<span key={k} className="sg-k">{k}</span>, ...cells.map((n, i) => <div key={`${k}${i}`} className="sg-c">{n}</div>)])}
      </div>
    </div>
  )
}
const STATES = [['Enabled', ''], ['Hover', 'st-hover'], ['Pressed', 'st-hover st-press'], ['Selected', 'st-sel']]
const C = (p) => <Composer still {...p} />
const LONG = 'Which of these is closest to the Salk courtyard? Look at the plan first: the open court, the channel of water, the two wings of studies facing each other. Then the site photo, taken at noon in June. Then tell me what the reference does differently, and whether that difference matters for a small library on a slope. Keep it under 200 words and say which image you used for each point.'

const statesFor = (sys) => (
  <StateGrid cols={['Field', 'Add', 'Attachment', 'Send']} rows={STATES.map(([k, c]) => [k, [
    <div className="sg-field"><C sys={sys} models={false} st={c} text={c === 'st-sel' ? 'Compare the plan' : ''} /></div>,
    <div className={`cp ${sys}-cp`}><button type="button" className={`cp-ib cp-add ${c} ${c === 'st-sel' ? 'is-open' : ''}`}><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"><path d="M10 4v12M4 10h12" /></svg></button></div>,
    <div className={`cp ${sys}-cp`}><Chip sys={sys} f={SAMPLE.plan} still st={c} onRemove={() => {}} /></div>,
    <div className={`cp ${sys}-cp`}><button type="button" className={`cp-send ${c}`}>{sys === 'ix' && <span className="cp-send-l">Send</span>}<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 16V4M5 9l5-5 5 5" /></svg></button></div>,
  ]])} />
)

const configsFor = (sys) => [
  { title: 'Zero state · hint text', items: [
    ['Multi line', <C sys={sys} />],
    ['Single line', <C sys={sys} multi={false} />],
  ] },
  { title: 'Add action', items: [
    ['Add opens: Image or Link, each says what it takes', <div className="sample-pad"><C sys={sys} menu="add" /></div>],
    ['Link: paste an address, it says what it will read before you add it', <div className="sample-pad"><C sys={sys} menu="add" linkInit="salk.edu/about/history" /></div>],
  ] },
  { title: 'Added files, seen in the field', items: [
    ['Multi line: a row of chips above the text', <C sys={sys} text="Compare the plan with the site photo." files={[SAMPLE.plan, SAMPLE.site, SAMPLE.link]} />],
    ['Single line: thumbnails sit before the text', <C sys={sys} multi={false} text="Compare these" files={[SAMPLE.plan, SAMPLE.link]} />],
    ['Uploading: the chip fills before it counts', <C sys={sys} text="Read this scan" files={[{ ...SAMPLE.ref, up: 0.46 }]} />],
  ] },
  { title: 'Single and multi line', items: [
    ['Multi line grows to 8 lines, then scrolls', <C sys={sys} text={LONG} files={[SAMPLE.plan]} />],
    ['Single line: Enter sends, the text scrolls sideways', <C sys={sys} multi={false} text={LONG} />],
  ] },
  { title: 'Model selector · optional', items: [
    ['Open: each model says how long it takes', <div className="sample-pad"><C sys={sys} menu="model" text="Compare the plan with the site photo." /></div>],
    ['Hidden', <C sys={sys} models={false} text="Compare the plan with the site photo." />],
  ] },
  { title: 'Edge cases', items: [
    ['Over 20 MB: the chip says so, Send waits until it is removed', <C sys={sys} text="Read this scan" files={[SAMPLE.big]} />],
    ['Six files, the most: Add turns off, the row wraps', <C sys={sys} text="All six" files={[SAMPLE.plan, SAMPLE.site, SAMPLE.ref, SAMPLE.link, SAMPLE.link2, { ...SAMPLE.plan, id: 'p2', name: 'section-a.png' }]} />],
    ['Bad link: it is not added', <div className="sample-pad"><C sys={sys} menu="add" linkInit="not a link" /></div>],
    ['Disabled', <C sys={sys} disabled />],
  ] },
]

const SHARED = [
  ['Structure', [['Top', 'a row of attached files (multi line) or thumbnails before the text (single line)'], ['Middle', 'the text, hint text at zero state'], ['Bottom', 'Add · Model · what will be sent · Send']]],
  ['Add', [['Image', 'opens the file picker · PNG, JPG, WEBP, up to 20 MB · or drop / paste into the field'], ['Link', 'an address field inside the menu; it says the host before you add it'], ['Limit', '6 files, then Add turns off']]],
  ['Keys', [['Enter', 'sends'], ['Shift Enter', 'new line (multi line)'], ['Backspace', 'at the start of an empty field, selects the last file; again removes it'], ['Menus', '↑ ↓ move · Enter picks · Esc closes and returns focus']]],
  ['Laws of UX', [['Tell ahead', 'Send says what it will send before you press it'], ['Fitts', 'targets at least 36; the whole box focuses the text'], ['Hick', 'Add holds two choices, Model three'], ['Postel', 'images by picker, drop or paste; links with or without https']]],
  ['Edge cases', [['Too large', 'the chip turns red and says its size; Send waits'], ['Uploading', 'Send waits for the chip to fill'], ['Bad link', 'the field says so, Add stays off'], ['Long text', 'multi line scrolls after 8 lines; single line scrolls sideways']]],
]

const SETS = [
  {
    id: 'mf', tone: 'Matter-of-fact, Heads Up',
    about: 'A prompt field that says what it is about to send. Files are chips with their facts on a hanging tag, the footer counts on a split-flap board, and sending prints a receipt you can undo.',
    note: 'Write, add an image or a link with +, point at a file or at Send to read what it is, and press Enter. Drop or paste an image straight into the field.',
    configs: configsFor('mf'), states: statesFor('mf'),
    spec: [
      ['Field', [['Size', 'width 640 · min 116 high (multi) · 56 (single)'], ['Container', 'padding 12 · radius 20 · #141413 · 1 inner edge white 8%'], ['Single line', 'padding 8 · radius 28 · one row'], ['Gaps', 'rows 8 apart · footer items 6 apart']]],
      ['Text', [['Type', 'Inter Regular 16 / 24, #F4F4F2'], ['Hint', 'same size, #8E8E8A'], ['Padding', '4 × 6'], ['Lines', '1 to 8, then it scrolls']]],
      ['Attachment chip', [['Size', '52 high · padding 6 · radius 12 · #1C1C1B · max 220 wide'], ['Thumbnail', '40 × 40 · radius 8 · links get a link icon'], ['Name', 'Inter Medium 13 / 16'], ['Fact', 'Geist Mono 11 / 14, #8E8E8A, flips: 46% → 312 KB'], ['Remove', '20 round, paper, on the top right corner, on hover or focus'], ['Single line', 'thumbnail only, 32 × 32']]],
      ['Footer', [['Add', '36 × 36 · radius 10 · icon 20, line 1.75'], ['Model', '36 high · padding 0 × 10 · radius 10 · name on a flap, 8 letters'], ['Count', 'Geist Mono 11, caps, flap 20 letters, right aligned: "14 WORDS · 3 FILES"'], ['Send', '36 × 36 · radius 10 · paper #F4F4F2, ink · off: #232322, #55554F']]],
      ['Menus', [['Panel', '300 wide · padding 6 · radius 14 · #1C1C1B · shadow 0 16 40 black 50%'], ['Item', '40 high · radius 10 · icon 20 · label Inter Medium 14 · fact Geist Mono 11 on the right'], ['Link field', '40 high · radius 10 · #141413 · Geist Mono 13']]],
      ['Objects', [['Tag', 'hangs above a file or Send on a 12 string, paper #F4F4F2, swings in 620 ms'], ['Flap', 'counts and model names flip letter by letter, 50 ms a letter'], ['Ruler', 'an image fills a ruler while it uploads'], ['Receipt', 'prints 240 wide under the field: time, words, files, model · Undo · tears off after 5 s']]],
      ['Color', [['Surface', '#141413 · raised #1C1C1B'], ['Text', '#F4F4F2 · dim #8E8E8A'], ['Accent', '#FFC531 · the edge when selected, drop zone'], ['Danger', '#FF5A4E · too large']]],
      ['States', [['Enabled', '1 edge white 8%'], ['Hover', 'surface #181817 · edge white 16%'], ['Pressed', 'surface #1C1C1B · buttons .96'], ['Selected', 'focused: 1.5 amber edge, caret amber'], ['Drop', 'dashed amber edge, "Drop to attach"']]],
      ['Motion', [['Hover, press', '120 ms ease-out'], ['Menus', 'open 200 ms cubic-bezier(0.2, 0, 0, 1) from 4 below, close 120 ms'], ['Chip in', '240 ms, scales from .9'], ['Grow', 'height follows the text, no animation, so typing never lags']]],
      ...SHARED,
    ],
  },
  {
    id: 'ix', tone: 'Monumental, The Index',
    about: 'A prompt field cut like carved lettering: a heavy bone frame, files filed as numbered cards, capitals for every control, and a numbered record for what you sent.',
    note: 'Write, add an image or a link with +, and press Enter. Each message is filed with a number you can undo. Drop or paste an image straight into the field.',
    configs: configsFor('ix'), states: statesFor('ix'),
    spec: [
      ['Field', [['Size', 'width 640 · min 140 high (multi) · 64 (single)'], ['Container', 'padding 16 · square · 3 bone rule along the bottom at rest, a full 3 bone frame when selected'], ['Single line', 'padding 8 · one row'], ['Gaps', 'rows 12 apart · footer items 12 apart']]],
      ['Text', [['Type', 'Inter Regular 18 / 28, #E6E1D7'], ['Hint', 'Big Shoulders Display ExtraBold 32 / 36, caps, #827B6F'], ['Lines', '1 to 8, then it scrolls']]],
      ['Attachment card', [['Size', '56 high · padding 0 16 0 0 · square · 3 bone edge'], ['Thumbnail', '50 × 50, square, flush left'], ['Name', 'Big Shoulders 800 20 / 22, caps'], ['Fact', 'Inter Semi Bold 11 / 14, caps, +12%, #827B6F'], ['Remove', '24 bone block on the top right'], ['Single line', 'thumbnail only, 40 × 40']]],
      ['Footer', [['Add', '48 × 48 · 3 bone edge · icon 24, line 2'], ['Model', '48 high · "MODEL" Inter Semi Bold 11 caps + name Big Shoulders 24'], ['Count', 'Inter Semi Bold 11, caps, +12%'], ['Send', '48 high · padding 0 × 20 · bone block, ink · "SEND" Big Shoulders 24 · off: 3 dim edge']]],
      ['Menus', [['Panel', '320 wide · #1A1815 · 3 bone edge'], ['Item', '56 high · padding 0 × 16 · label Big Shoulders 24 caps · fact Inter Semi Bold 11 caps'], ['Link field', '48 high · 3 bone rule under it · Inter 16']]],
      ['Record', [['Filed', 'under the field: "No. 014" Big Shoulders 24 · what was sent in Inter Semi Bold 11 caps · Undo'], ['Rule', '3 bone rule wipes in from the left, 320 ms']]],
      ['Color', [['Bone', '#E6E1D7'], ['Ink', '#1A1815'], ['Dim', '#827B6F'], ['Error', 'the card turns bone and its fact reads TOO LARGE']]],
      ['States', [['Enabled', '3 bone rule along the bottom'], ['Hover', 'a 3 bone rule wipes up both sides from the bottom'], ['Pressed', 'the frame holds, buttons .98, no new colour'], ['Selected', 'focused: a full 3 bone frame · Add and Model turn to a bone block when open'], ['Drop', 'the frame fills with a 12% bone wash, "DROP TO ATTACH"']]],
      ['Motion', [['Wipe', '320 ms cubic-bezier(.2, .9, .2, 1)'], ['Menus', 'open 220 ms cubic-bezier(0.2, 0, 0, 1)'], ['Card in', '260 ms, wipes in from the left']]],
      ...SHARED,
    ],
  },
]

/* wall (home page hover background) */
function Wall() {
  const embedded = window.parent !== window
  const [active, setActive] = useState(true)
  useEffect(() => {
    if (!embedded) return
    const onMessage = (e) => {
      if (e.origin !== window.location.origin) return
      if (e.data === 'wall:play') setActive(true)
      if (e.data === 'wall:pause') setActive(false)
    }
    window.addEventListener('message', onMessage)
    window.parent.postMessage('wall:ready', window.location.origin)
    return () => window.removeEventListener('message', onMessage)
  }, [embedded])
  const [cols] = useState(() => Math.max(1, Math.round(window.innerWidth / 700)))
  return (
    <div className="wall" aria-hidden="true">
      {active && Array.from({ length: cols }, (_, c) => <div key={c} className="wall-col"><Example sys={SETS[c % SETS.length].id} auto /></div>)}
    </div>
  )
}

const SECTIONS = [['example', 'Example'], ['configurations', 'Configurations'], ['states', 'States'], ['specifications', 'Specifications']]

function SetPage({ set }) {
  const [active, setActive] = useState('example')
  useEffect(() => { document.title = `${set.tone} · Text Input` }, [set])
  useEffect(() => {
    const els = SECTIONS.map(([id]) => document.getElementById(id)).filter(Boolean)
    const io = new IntersectionObserver((entries) => {
      const seen = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
      if (seen[0]) setActive(seen[0].target.id)
    }, { rootMargin: '-20% 0px -60% 0px' })
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
  const head = (n, title, note) => (
    <header className="sec-head">
      <span className="sec-n">{String(n).padStart(2, '0')}</span>
      <h2>{title}</h2>
      {note && <p>{note}</p>}
    </header>
  )
  return (
    <div className={`page page-${set.id}`}>
      <aside className="rail">
        <a className="up" href="./">Text Input</a>
        <h1>{set.tone}</h1>
        <p className="about">{set.about}</p>
        <nav className="toc" aria-label="On this page">
          {SECTIONS.map(([id, label], i) => (
            <a key={id} href={`#${id}`} className={active === id ? 'on' : ''} aria-current={active === id ? 'true' : undefined}>
              <span>{String(i + 1).padStart(2, '0')}</span>{label}
            </a>
          ))}
        </nav>
      </aside>
      <main className="content">
        <section className="sec" id="example">
          {head(1, 'Example', set.note)}
          <Example sys={set.id} />
        </section>
        <section className="sec" id="configurations">
          {head(2, 'Configurations', 'Frozen copies of the same field, one per required case.')}
          {set.configs.map((g) => (
            <div key={g.title} className="group">
              <h3 className="group-k">{g.title}</h3>
              <div className="group-items">{g.items.map(([label, node]) => <Sample key={label} label={label}>{node}</Sample>)}</div>
            </div>
          ))}
        </section>
        <section className="sec" id="states">
          {head(3, 'States', 'Selected is the focused field, and an open Add.')}
          {set.states}
        </section>
        <section className="sec" id="specifications">
          {head(4, 'Specifications', 'All values in px.')}
          <div className="spec-grid">
            {set.spec.map(([title, rows]) => (
              <div key={title} className="spec-group">
                <h3 className="group-k">{title}</h3>
                <dl>{rows.map(([k, v]) => <div key={k} className="spec-row"><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}

function Index() {
  useEffect(() => { document.title = 'Text Input' }, [])
  return (
    <main className="index-page">
      <h1>Text Input</h1>
      <ul className="index">
        {SETS.map((s) => <li key={s.id}><a href={`?set=${s.id}`}>{s.tone}</a><p>{s.about}</p></li>)}
      </ul>
    </main>
  )
}

export default function App() {
  const params = new URLSearchParams(window.location.search)
  if (params.has('wall')) return <Wall />
  const set = SETS.find((s) => s.id === params.get('set'))
  return set ? <SetPage set={set} /> : <Index />
}
