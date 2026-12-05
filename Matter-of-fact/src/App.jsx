import { useEffect, useState } from 'react'
import { li, IC, Flap } from './objects.jsx'
import * as C from './components.jsx'
import { Composer, SAMPLE } from './Composer.jsx'

const Prompt = () => <Composer sys="mf" text="Which of these is closest to the Salk courtyard? Compare the plan with the site photo." files={[SAMPLE.plan, SAMPLE.site, SAMPLE.link]} />
const PromptSingle = () => <Composer sys="mf" multi={false} />

/* Matter-of-fact · the final collection: ten components, one language.
   Information behaves like the objects that have always carried it plainly: boards that flip, receipts that print,
   tags that hang, rulers that measure, stamps that land. Every piece tells you what will happen, then confirms what did. */
const LIST = [
  {
    id: 'loaders', n: '01', week: 1, name: 'Loaders', object: 'Board + ruler',
    line: 'Progress is a count you can read and a ruler that fills. Time left is stated, never guessed at with a spinner.',
    ahead: 'Size and time left are on the board from the first second.', after: 'A receipt says what arrived, how big, and where.',
    Hero: C.Upload,
    more: [['Waiting: the board says why, and for how long', C.Waiting], ['Steps: which one, of how many', C.Steps]],
    spec: [['Board', 'Geist Mono 500 · cells 0.7em × 1.3em, radius 3, #1c1c1b, split line at the middle'], ['Flip', 'each letter shows 3 random letters 50 ms apart before landing · 16 ms between letters'], ['Ruler', 'a tick every 5% · fill #FFC531 · 100 ms updates'], ['Receipt', 'prints out of the button, 8 steps over 480 ms · tears off after 4.6 s · Undo on it']],
  },
  {
    id: 'badges', n: '02', week: 2, name: 'Badges & tooltips', object: 'Flap + tag',
    line: 'A badge is a counter that flips when something arrives. A tooltip is a tag on a string: name, consequence, key.',
    ahead: 'The tag says what the icon will do, to how many, and its key.', after: 'The count flips; what arrived hangs for a moment; a stamp marks what is final.',
    Hero: C.Inbox,
    more: [['Tooltips: point along the row, the tags hand over without flicker', C.Tips], ['Status: a stamp, not a colour', C.Paid]],
    spec: [['Badge', '20 high · radius 10 · #F4F4F2 on ink · flips its digits · stops at 99+'], ['Tag', 'paper #F4F4F2 · radius 6 · 12 string · swings in from −14° and settles, 620 ms'], ['Linger', 'the tag stays 160 ms after the pointer leaves, so neighbours hand over'], ['Stamp', 'Geist Mono 600 caps · 2 border · lands from 1.6× at −14°, 260 ms']],
  },
  {
    id: 'selectors', n: '03', week: 3, name: 'Selectors', object: 'Board',
    line: 'Pointing at a choice flips the board to what it would mean. Choosing keeps it. Nothing is chosen by accident.',
    ahead: 'Hover or focus previews the date and the price on the board.', after: 'The choice stays on the board; switches say until when.',
    Hero: C.Shipping,
    more: [['Checkboxes: each says what it turns on', C.Checks], ['Switch: on until when', C.Switch]],
    spec: [['Segments', '40 high · radius 12 · chosen: paper slab, ink text'], ['Preview', 'the board flips on hover and dims to 60% until you choose'], ['Check', '20 box · the mark stamps in, 200 ms'], ['Keys', '← → move the choice']],
  },
  {
    id: 'sliders', n: '04', week: 4, name: 'Sliders', object: 'Ruler + tag',
    line: 'The track is a ruler. The thumb carries a tag with its value, and the board below says what that value costs.',
    ahead: 'File size, time and use flip as you drag.', after: 'The tag stays on the thumb, so the value you left is always written there.',
    Hero: C.Quality,
    more: [['Stepped: the stop and the clock time', C.Remind]],
    spec: [['Track', '8 high · ticks every 10% · fill #FFC531'], ['Thumb', '24 round · paper · lifts 1.15× while dragged'], ['Tag', 'above the thumb, flips its value with 1 step'], ['Keys', 'arrows step · Home / End']],
  },
  {
    id: 'list', n: '05', week: 5, name: 'List', object: 'Board + receipt',
    line: 'A list is a departure board. Sorting flips the letters in place, so rows never jump; details hang from the row you pick.',
    ahead: 'Picking a row hangs its details and its actions beside it.', after: 'Removing prints a receipt with undo; the row flips to blank.',
    Hero: C.Board,
    more: [],
    spec: [['Row', '44 high · columns 5 / 9 / 3 / 8 letters'], ['Sort', 'rows stay; their letters flip, 16 ms apart'], ['Status', 'ON TIME paper · DELAYED red · BOARDING amber'], ['Remove', 'receipt with undo · undo flips it back']],
  },
  {
    id: 'menus', n: '06', week: 6, name: 'Menus', object: 'Ticket',
    line: 'A menu is a ticket with a stub. Pointing at an item writes its consequence on the stub; choosing prints a receipt.',
    ahead: 'The stub says what the item will do before you choose it.', after: 'The ticket closes and a receipt says what happened, with undo.',
    Hero: C.Ticket,
    more: [],
    spec: [['Ticket', '240 wide · radius 12 · perforated stub, 6 dots'], ['Item', '36 high · icon 18 · hot item: #232322'], ['Stub', 'Geist Mono 12 · flips per item'], ['Keys', '↑ ↓ move · Enter choose · Esc close']],
  },
  {
    id: 'toolbars', n: '07', week: 7, name: 'Toolbars', object: 'Dimension line',
    line: 'Pointing at a tool draws a dimension line to what it will change, like a technical drawing, with the count and the key.',
    ahead: 'A dimension line measures the selection the tool will change.', after: 'The toolbar\'s own board says what it did.',
    Hero: C.Editor,
    more: [],
    spec: [['Tool', '36 × 36 · radius 10 · on: paper fill'], ['Line', '1 #FFC531 · end ticks 8 · label Geist Mono 11'], ['Span', 'a bracket under the selection, 1 amber'], ['Board', 'Geist Mono 12 · 21 letters wide']],
  },
  {
    id: 'buttons', n: '08', week: 8, name: 'Buttons', object: 'Flap + receipt + stamp',
    line: 'A button\'s label flips to its consequence on hover, and pressing prints a receipt. Removing measures first, and stamps after.',
    ahead: '"Send" becomes "Send to 3"; "Delete 12 files" measures 24 MB.', after: 'A receipt with undo; a stamp on what is gone.',
    Hero: C.SendBtn,
    more: [['Destructive: measured, then stamped', C.DeleteBtn], ['Quiet: says it worked', C.CopyBtn]],
    spec: [['Size', '44 high · padding 0 × 18 · radius 12 · icon 18'], ['Primary', 'paper #F4F4F2, ink'], ['Danger', '#FF5A4E outline, fills on hover'], ['Label', 'fixed to its longest face, so it never resizes']],
  },
  {
    id: 'navigation', n: '09', week: 9, name: 'Navigation', object: 'Flap',
    line: 'The sidebar\'s counts are flaps; pointing at one says what it counts.',
    ahead: 'Hover turns "12" into "12 NEW" without moving the label.', after: 'The slab moves to the place you went; nothing else jumps.',
    Hero: C.Sidebar,
    more: [['Tab bar', C.TabBar]],
    spec: [['Sidebar', '264 wide · items 40 high · radius 12'], ['Count', 'flap, 10 letters wide, right aligned'], ['Tabs', '4 equal segments · badge on the icon']],
  },
  {
    id: 'text-input', n: '10', week: 10, name: 'Text input', object: 'Tag + flap + receipt',
    line: 'A prompt field that says what it is about to send. Each added image or link is a chip with its facts on a tag; the footer counts on a board; sending prints a receipt.',
    ahead: 'Point at Send: "Send to Balanced · 16 words · 2 images · 1 link".', after: 'A receipt of what went, and to which model, with undo.',
    Hero: Prompt,
    more: [['Single line: Enter sends', PromptSingle]],
    spec: [['Field', '640 wide · padding 12 · radius 20 · #141413 · amber edge when selected'], ['Text', 'Inter 16 / 24 · grows 1 to 8 lines'], ['Chip', '52 high · radius 12 · thumbnail 40 · fact flips in Geist Mono 11'], ['Footer', 'Add, Model 36 high · count on a 20-letter flap · Send 36, paper']],
  },
]
const RULES = [['Tell ahead', 'Before you act, the thing says what will happen.'], ['Confirm after', 'After you act, it says what did, and lets you undo.'], ['Never move what you read', 'Words change in place, inside a fixed width.'], ['Quiet by default', 'Ink, paper and one amber. Objects appear only to carry a fact.']]

/* home: every component, live on one page. A board along the top says which one you are at and jumps to any of them;
   each name flips in as it comes into view. The full page (spec, variations) is one link away. */
function Specimen({ c, seen }) {
  return (
    <section id={c.id} className={`spec-row-live ${seen ? 'is-seen' : ''}`} aria-labelledby={`h-${c.id}`}>
      <div className="sp-side">
        <span className="sp-n"><Flap board text={seen ? c.n : ''} len={2} /></span>
        <h2 id={`h-${c.id}`} className="sp-name"><Flap text={seen ? c.name.toUpperCase() : ''} len={17} stagger={18} /></h2>
        <p className="sp-line">{c.line}</p>
        <dl className="sp-facts">
          <div><dt>Tells ahead</dt><dd>{c.ahead}</dd></div>
          <div><dt>Confirms after</dt><dd>{c.after}</dd></div>
        </dl>
        <p className="sp-meta mono dim">{c.object.toUpperCase()} · W{String(c.week).padStart(2, '0')}</p>
        <a className="sp-more" href={`?c=${c.id}`}>Variations and spec →</a>
      </div>
      <div className="stage sp-stage"><c.Hero /></div>
    </section>
  )
}

function Home() {
  const [ready, setReady] = useState(false)
  const [seen, setSeen] = useState([])
  const [at, setAt] = useState(null)
  useEffect(() => { const t = setTimeout(() => setReady(true), 80); document.title = 'Matter-of-fact'; return () => clearTimeout(t) }, [])
  useEffect(() => {
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) setSeen((v) => (v.includes(e.target.id) ? v : [...v, e.target.id])) })
    }, { rootMargin: '0px 0px -15% 0px' })
    const near = new IntersectionObserver((es) => {
      const hit = es.filter((e) => e.isIntersecting).sort((x, y) => x.boundingClientRect.top - y.boundingClientRect.top)[0]
      if (hit) setAt(hit.target.id)
    }, { rootMargin: '-35% 0px -55% 0px' })
    LIST.forEach((c) => { const el = document.getElementById(c.id); if (el) { io.observe(el); near.observe(el) } })
    return () => { io.disconnect(); near.disconnect() }
  }, [])
  const cur = LIST.find((c) => c.id === at)
  return (
    <main className="home">
      <header className="home-head">
        <p className="mono dim">IXD-404 · FINAL COLLECTION · FALL 2026</p>
        <h1><Flap text={ready ? 'MATTER-OF-FACT' : ''} len={14} board stagger={40} /></h1>
        <p className="home-line">Ten interface components that treat information like the objects that have always carried it plainly: boards that flip, receipts that print, tags that hang, rulers that measure, stamps that land. Every one is live below: use it.</p>
      </header>
      <section className="rules">{RULES.map(([k, v], i) => <div key={k}><span className="mono dim">{String(i + 1).padStart(2, '0')}</span><h2>{k}</h2><p>{v}</p></div>)}</section>
      <nav className="jump" aria-label="Components">
        <span className="jump-now"><Flap board text={cur ? cur.name.toUpperCase() : 'SCROLL'} len={17} stagger={12} /></span>
        <span className="jump-ns">
          {LIST.map((c) => (
            <a key={c.id} href={`#${c.id}`} className={at === c.id ? 'is-on' : ''} aria-current={at === c.id ? 'true' : undefined} title={c.name}>{c.n}</a>
          ))}
        </span>
      </nav>
      <div className="specimens">{LIST.map((c) => <Specimen key={c.id} c={c} seen={seen.includes(c.id)} />)}</div>
      <footer className="foot mono dim"><a href="../">← All weekly studies</a><span>Ben Wei · ArtCenter · Dan Park</span></footer>
    </main>
  )
}

function Page({ c }) {
  const i = LIST.indexOf(c)
  const prev = LIST[(i - 1 + LIST.length) % LIST.length], next = LIST[(i + 1) % LIST.length]
  useEffect(() => { document.title = `${c.name} · Matter-of-fact`; window.scrollTo(0, 0) }, [c])
  return (
    <main className="page">
      <nav className="page-nav mono">
        <a href="./">{li(IC.back)}All ten</a>
        <span className="page-steps"><a href={`?c=${prev.id}`} aria-label={`Previous: ${prev.name}`}>{li(IC.back)}{prev.name}</a><a href={`?c=${next.id}`} aria-label={`Next: ${next.name}`}>{next.name}{li(IC.arrow)}</a></span>
      </nav>
      <header className="page-head">
        <Flap board text={c.n} len={2} />
        <h1><Flap board text={c.name.toUpperCase()} len={17} /></h1>
        <p className="page-line">{c.line}</p>
        <p className="mono dim small">OBJECT · {c.object.toUpperCase()} · WEEK {c.week}</p>
      </header>
      <section className="stage"><c.Hero /></section>
      <section className="facts">
        <div><span className="mono dim small">TELLS AHEAD</span><p>{c.ahead}</p></div>
        <div><span className="mono dim small">CONFIRMS AFTER</span><p>{c.after}</p></div>
      </section>
      {c.more.length > 0 && (
        <section className="more">
          {c.more.map(([label, X]) => <figure key={label} className="card"><figcaption className="mono dim small">{label.toUpperCase()}</figcaption><div className="card-body"><X /></div></figure>)}
        </section>
      )}
      <section className="spec">
        <h2 className="mono dim small">SPECIFICATION · PX</h2>
        <dl>{c.spec.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </section>
      <a className="next" href={`?c=${next.id}`}><span className="mono dim small">NEXT · {next.n}</span><Flap board text={next.name.toUpperCase()} len={17} />{li(IC.arrow)}</a>
    </main>
  )
}

// the home page's hover background: the board flipping through the ten
function Wall() {
  const [k, setK] = useState(0)
  const [active, setActive] = useState(true)
  useEffect(() => {
    if (window.parent === window) return
    const on = (e) => { if (e.origin !== location.origin) return; if (e.data === 'wall:play') setActive(true); if (e.data === 'wall:pause') setActive(false) }
    addEventListener('message', on); window.parent.postMessage('wall:ready', location.origin)
    return () => removeEventListener('message', on)
  }, [])
  useEffect(() => { if (!active) return; const id = setInterval(() => setK((x) => x + 1), 1800); return () => clearInterval(id) }, [active])
  return (
    <div className="wall" aria-hidden="true">
      {Array.from({ length: 6 }, (_, r) => { const c = LIST[(k + r) % LIST.length]; return <div key={r} className="wall-row"><Flap board text={c.n} len={2} /><Flap board text={c.name.toUpperCase()} len={17} /><Flap board text={c.object.toUpperCase()} len={22} /></div> })}
    </div>
  )
}

export default function App() {
  const q = new URLSearchParams(location.search)
  if (q.has('wall')) return <Wall />
  const c = LIST.find((x) => x.id === q.get('c'))
  return c ? <Page c={c} /> : <Home />
}
