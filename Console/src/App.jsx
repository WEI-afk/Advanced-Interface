import { MfLoader, InLoader, MoLoader, Live, STATES } from './tones.jsx'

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
]

export default function App() {
  return (
    <main className="page">
      <header className="hero">
        <p className="eyebrow">Final · Console · Study 01</p>
        <h1>Loaders, three tones</h1>
        <p className="lede">One component: a game download on a living-room console. Same function in every tone. It downloads, installs, can be paused, and A plays it when ready. Only the tone changes.</p>
        <nav className="jump">{TONES.map((t) => <a key={t.id} href={`#${t.id}`}><span>{t.n}</span>{t.name}</a>)}</nav>
      </header>
      {TONES.map((t) => (
        <section key={t.id} id={t.id} className={`tone t-${t.id}`}>
          <div className="tone-head">
            <span className="tone-n">{t.n}</span>
            <h2>{t.name}</h2>
            <p>{t.line}</p>
          </div>
          <Live C={t.C} />
          <h3 className="sub">Focus</h3>
          <div className="pair">
            <figure><div className="cell"><t.C x={STATES[1][1]} focused={false} /></div><figcaption>Resting</figcaption></figure>
            <figure><div className="cell"><t.C x={STATES[1][1]} /></div><figcaption>Focused</figcaption></figure>
          </div>
          <h3 className="sub">States</h3>
          <div className="states">
            {STATES.map(([k, x]) => <figure key={k}><div className="cell"><t.C x={x} /></div><figcaption>{k}</figcaption></figure>)}
          </div>
          <div className="tone-body">
            <dl className="why">{t.why.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
            <dl className="spec">{t.spec.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          </div>
        </section>
      ))}
      <footer className="foot"><a href="../">← Advanced Interface</a><span>One component · three tones</span></footer>
    </main>
  )
}
