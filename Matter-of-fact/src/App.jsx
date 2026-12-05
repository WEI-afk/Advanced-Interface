import { useEffect, useState } from 'react'
import { li, IC } from './objects.jsx'
import * as C from './components.jsx'
import { Composer, SAMPLE } from './Composer.jsx'

const Prompt = () => <Composer sys="mf" text="Which of these is closest to the Salk courtyard? Compare the plan with the site photo." files={[SAMPLE.plan, SAMPLE.site, SAMPLE.link]} />
const PromptSingle = () => <Composer sys="mf" multi={false} />

/* Matter-of-fact · the final collection: ten components, one concept, ten formats.
   Every component says what will happen before you act and what happened after. How it says it is chosen per component,
   from what its information is: a measurement is read as a number and a ruler, a timetable as a departure board,
   a transaction leaves a receipt. Each entry records the format and the reason for it. */
const LIST = [
  {
    id: 'loaders', n: '01', week: 1, name: 'Loaders', form: 'Pump counter',
    why: 'A fuel pump is the progress display people already trust: two wheels count together, what you got and what is left, with the rate printed beside them. An upload has exactly those facts, so it reads like a pump. The last wheel spins at the speed of the transfer and the seconds wheel turns backwards, so the motion itself is a fact. Stop the motion and every number is still there.',
    ahead: 'Size, seconds left and rate are printed before you press Upload.', after: 'The same spot lists what arrived and where; the wheels roll back to zero on Undo upload.',
    Hero: C.Upload,
    more: [['Waiting: no percent to give, so it says why, and for how long', C.Waiting], ['Steps: which one, of how many', C.Steps]],
    spec: [['Wheels', 'Geist Mono 600 52 / 32 · each digit its own wheel, 0.72 em wide · leading zeros printed faint'], ['Motion', 'last wheel turns continuously with the transfer · a wheel turns over only when the one to its right passes 9 · seconds roll backwards'], ['Undo', 'wheels roll back to zero, 420 ms, ease (0.2, 0, 0, 1)'], ['Reduced motion', 'wheels snap to whole digits; the ruler and numbers carry every fact'], ['Ruler', '14 high · radius 3 · a tick every 5% · fill #FFC531']],
  },
  {
    id: 'badges', n: '02', week: 2, name: 'Badges & tooltips', form: 'Tag + stamp',
    why: 'A tooltip is a label attached to a thing, so it hangs from it on a string. A badge is only a number; what arrived hangs for a moment as a tag. A paid invoice is stamped in the real world: the stamp is the record, not a colour to decode.',
    ahead: 'The tag says what the icon will do, to how many, and its key.', after: 'The count changes; who wrote hangs for a moment; a stamp marks what is final.',
    Hero: C.Inbox,
    more: [['Tooltips: point along the row, the tags hand over without flicker', C.Tips], ['Status: a stamp, not a colour', C.Paid]],
    spec: [['Badge', '26 high · radius 13 · Geist Mono 600 13 · paper on ink · stops at 99+'], ['Tag', 'paper #F4F4F2 · radius 6 · 12 string · swings in from −14° and settles, 620 ms'], ['Linger', 'the tag stays 160 ms after the pointer leaves, so neighbours hand over'], ['Stamp', 'Geist Mono 600 caps · 2 border · lands from 1.6× at −14°, 260 ms']],
  },
  {
    id: 'selectors', n: '03', week: 3, name: 'Selectors', form: 'The fact on the choice',
    why: 'You pick a delivery option for its date and its price, so each option prints them in plain sight. Nothing hides behind a hover. One sentence under the group restates what you chose, in words.',
    ahead: 'Every option shows its arrival date and its price before you pick.', after: 'The sentence below says what you chose; checkboxes and switches say what they turned on, and until when.',
    Hero: C.Shipping,
    more: [['Checkboxes: each says what it turns on', C.Checks], ['Switch: on until when', C.Switch]],
    spec: [['Option', '56 high · radius 12 · columns dot / name / date / price · chosen: paper, ink'], ['Date, price', 'Inter 14, tabular · price right aligned'], ['Sentence', 'Inter 15 / 22 · width of the longest sentence reserved'], ['Keys', '← → or ↑ ↓ move the choice']],
  },
  {
    id: 'sliders', n: '04', week: 4, name: 'Sliders', form: 'Ruler',
    why: 'A slider is a ruler you can move. Ticks give it scale, the value sits above the thumb in figures, and what that value costs is printed under the track while you drag.',
    ahead: 'File size, export time and use change as you drag.', after: 'The value stays above the thumb, so where you left it is always written.',
    Hero: C.Quality,
    more: [['Stepped: the stop, and the clock time it means', C.Remind]],
    spec: [['Track', '8 high · ticks every 10% · fill #FFC531'], ['Thumb', '24 round · paper · 1.15× while dragged'], ['Value', 'Geist Mono 600 13 · 8 above the thumb · width of the widest value'], ['Facts', 'label Geist Mono 11 caps · value Inter Semi Bold 20, tabular']],
  },
  {
    id: 'list', n: '05', week: 5, name: 'List', form: 'Departure board',
    why: 'These rows are a timetable: time, name, room, status. A departure board is the format made for exactly that. Fixed columns mean sorting changes letters in place and no row jumps; a cancelled crit stays on the board, marked, like a cancelled train.',
    ahead: 'Picking a row states its details and the one action, under the board.', after: 'The row reads CANCELLED in place; Undo puts it back.',
    Hero: C.Board,
    more: [],
    spec: [['Board', 'Geist Mono 500 15 · cells 1ch + 0.3em, radius 3, #1C1C1B, a split line at the middle'], ['Columns', '5 / 9 / 3 / 9 letters'], ['Sort', 'rows stay; their letters flip, 16 ms apart'], ['Status', 'ON TIME paper · DELAYED, CANCELLED red · BOARDING amber']],
  },
  {
    id: 'menus', n: '06', week: 6, name: 'Menus', form: 'Consequence column',
    why: 'Like the shortcut column of a desktop menu, each item states its consequence on the right: where, as what, how long to undo. After choosing, the file itself reports its new state, because the file is what changed.',
    ahead: 'Each item says its result beside its name.', after: 'The file card says what happened to it, with Undo.',
    Hero: C.Ticket,
    more: [],
    spec: [['Menu', '300 wide · padding 6 · radius 12 · #1C1C1B'], ['Item', '36 high · icon 18 · name Inter Medium 14 · consequence Inter 12 #8E8E8A, right'], ['Result', 'replaces the file\'s meta line · Undo as a text button'], ['Keys', '↑ ↓ move · Enter choose · Esc close and return focus']],
  },
  {
    id: 'toolbars', n: '07', week: 7, name: 'Toolbars', form: 'Dimension line',
    why: 'A format tool changes a measurable span of text, so it is marked the way a technical drawing marks a span: a line from the tool to the selection, labelled with the count and the key.',
    ahead: 'A dimension line measures the selection the tool will change.', after: 'The text changes; one line in the toolbar names what was done.',
    Hero: C.Editor,
    more: [],
    spec: [['Tool', '40 × 40 · radius 10 · on: paper fill'], ['Line', '1 #FFC531 · end ticks 9 · label Geist Mono 600 10 on amber'], ['Span', 'a bracket over the selection, 1 amber'], ['Status', 'Inter 12 #FFC531 · width of the longest message']],
  },
  {
    id: 'buttons', n: '08', week: 8, name: 'Buttons', form: 'A label that states the result',
    why: 'A label is the last thing you read before acting, so it says the consequence. Each button confirms in the form that fits: sending is a transaction and leaves a receipt; deleting shows your storage before and after, then the button becomes Restore; copying only says it worked.',
    ahead: '"Send" becomes "Send to 3"; "Delete 12 files" shows the 24 MB it will free.', after: 'A receipt for the send; Restore on the delete; "Copied" on the copy.',
    Hero: C.SendBtn,
    more: [['Destructive: storage before and after, then Restore', C.DeleteBtn], ['Quiet: says it worked', C.CopyBtn]],
    spec: [['Size', '44 high · padding 0 × 18 · radius 12 · icon 18'], ['Label', 'width of its longest label reserved, so it never resizes'], ['Receipt', 'Geist Mono 12 · prints 8 steps over 480 ms · Undo · tears off after 4.6 s'], ['Storage', '8 high · kept part paper · the part to delete hatched red on hover']],
  },
  {
    id: 'navigation', n: '09', week: 9, name: 'Navigation', form: 'Counts that name themselves',
    why: 'A bare "12" makes you guess what it counts. Pointing at it finishes the sentence, "12 new", in the same place, so the label never moves. Where you are is the slab on the item; nothing else is needed.',
    ahead: 'Hover turns "12" into "12 new" without moving the label.', after: 'The slab moves to where you went.',
    Hero: C.Sidebar,
    more: [['Tab bar', C.TabBar]],
    spec: [['Sidebar', '280 wide · padding 12 · radius 20 · items 40 high, radius 12'], ['Count', 'Inter 12, tabular, right · width of its longer phrase reserved'], ['Selected', 'paper slab, ink text'], ['Tabs', '4 equal segments · badge on the icon']],
  },
  {
    id: 'text-input', n: '10', week: 10, name: 'Text input', form: 'Summary line + record',
    why: 'Before sending, the footer states exactly what will go and to which model; each file shows its type and size on its own chip. After sending, the message stays above the field as a record with Undo, the way a conversation keeps what you said.',
    ahead: 'The footer reads "16 words · 2 images · 1 link → Balanced".', after: 'What you sent sits above the field, with the time, the model and Undo.',
    Hero: Prompt,
    more: [['Single line: Enter sends', PromptSingle]],
    spec: [['Field', '640 wide · padding 12 · radius 20 · #141413 · 1.5 amber edge when selected'], ['Text', 'Inter 16 / 24 · grows 1 to 8 lines'], ['Chip', '52 high · radius 12 · thumbnail 40 · type and size Inter 11'], ['Summary', 'Inter 12 #8E8E8A · the model in #F4F4F2 · red when a file is too large']],
  },
]
const RULES = [['Tell ahead', 'Before you act, the thing says what will happen.'], ['Confirm after', 'After you act, it says what did, and lets you undo.'], ['Never move what you read', 'Words change in place, inside a fixed width.'], ['Quiet by default', 'Ink, paper and one amber. Objects appear only to carry a fact.']]

/* home: every component, live on one page. A board along the top says which one you are at and jumps to any of them;
   each name flips in as it comes into view. The full page (spec, variations) is one link away. */
function Specimen({ c, seen }) {
  return (
    <section id={c.id} className={`spec-row-live ${seen ? 'is-seen' : ''}`} aria-labelledby={`h-${c.id}`}>
      <div className="sp-side">
        <span className="sp-n mono dim">{c.n} · W{String(c.week).padStart(2, '0')}</span>
        <h2 id={`h-${c.id}`} className="sp-name">{c.name}</h2>
        <p className="sp-form">{c.form}</p>
        <p className="sp-line">{c.why}</p>
        <dl className="sp-facts">
          <div><dt>Tells ahead</dt><dd>{c.ahead}</dd></div>
          <div><dt>Confirms after</dt><dd>{c.after}</dd></div>
        </dl>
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
        <h1>Matter-of-fact</h1>
        <p className="home-line">Ten interface components with one rule: say what will happen before I act, and what happened after. The concept stays fixed; the format does not. Each component takes the form its information already has in the world, and says why. All ten are live below.</p>
      </header>
      <section className="rules">{RULES.map(([k, v], i) => <div key={k}><span className="mono dim">{String(i + 1).padStart(2, '0')}</span><h2>{k}</h2><p>{v}</p></div>)}</section>
      <nav className="jump" aria-label="Components">
        <span className="jump-now">{cur ? <><span className="mono dim">{cur.n}</span> {cur.name} <span className="dim">· {cur.form}</span></> : <span className="dim">Ten components</span>}</span>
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
        <span className="mono dim">{c.n} · WEEK {c.week}</span>
        <h1>{c.name}</h1>
        <p className="page-form">{c.form}</p>
        <p className="page-line">{c.why}</p>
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
      <a className="next" href={`?c=${next.id}`}><span className="mono dim small">NEXT · {next.n}</span><span className="next-name">{next.name}</span>{li(IC.arrow)}</a>
    </main>
  )
}

// the class home's hover background: the ten, by name and format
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
      {Array.from({ length: 6 }, (_, r) => { const c = LIST[(k + r) % LIST.length]; return <div key={r} className="wall-row"><span className="mono dim">{c.n}</span><span>{c.name}</span><span className="dim">{c.form}</span></div> })}
    </div>
  )
}

export default function App() {
  const q = new URLSearchParams(location.search)
  if (q.has('wall')) return <Wall />
  const c = LIST.find((x) => x.id === q.get('c'))
  return c ? <Page c={c} /> : <Home />
}
