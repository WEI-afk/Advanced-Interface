import { MatterOfFact, Intimate, Monumental } from './tones.jsx'

const TONES = [
  {
    id: 'mf', n: '01', name: 'Matter-of-fact', C: MatterOfFact,
    line: 'The honest console. It says exactly what is happening, in numbers, before you press anything.',
    why: [
      ['Pump counter', 'Gigabytes count up and minutes count down on rolling wheels, with the rate printed beside them, so the transfer reads like a fuel pump: the most trusted progress display in daily life.'],
      ['The fact that matters', 'The ruler marks the moment the game becomes playable, not just 100%. That is what a player is really waiting for.'],
      ['A says what it does', '"Pause · keeps 31.6 GB" instead of "Pause". Every row is a sentence with numbers: Queued, starts after Tidewater, 9 min.'],
      ['Focus', 'Ink on paper: the chosen row inverts. No glow, no scale, because the information is the highlight.'],
    ],
    spec: [['Frame', '1920 × 1080 · safe margin 96'], ['Type', 'Inter 28 / 36 rows · Geist Mono 600 112 wheels · Inter 30 / 42 sentence'], ['Colour', 'ink #0B0B0A · paper #F4F4F2 · signal #FFC531'], ['Focus', 'row inverts to paper, 160 ms'], ['Ruler', '16 high · marks at "playable" and "installed", labelled'], ['Motion', 'wheels turn with the transfer; minutes roll backwards']],
  },
  {
    id: 'in', n: '02', name: 'Intimate', C: Intimate,
    line: 'Late at night on the sofa. One lamp, one game, a quiet voice.',
    why: [
      ['The lamp', 'The room is dark and one warm light hangs over the game you are looking at. Moving the choice slides the lamp, slowly, like turning your head.'],
      ['Coming into the light', 'A game starts in shadow and brightens with every gigabyte that arrives. You can see how far along it is without reading anything.'],
      ['A close voice', 'Whole sentences, lower case, said the way someone next to you would: "About 6 minutes more. 31 of 48 gigabytes are home."'],
      ['The ember', 'A small glowing point travels along a hair-thin thread: progress as a fuse burning gently, never a loud bar.'],
    ],
    spec: [['Frame', '1920 × 1080 · warm black #0E0A08'], ['Type', 'Instrument Serif 64 italic title · Instrument Serif 40 / 52 voice · Inter 20 hints'], ['Colour', 'lamp #FFB36B at 22% · text #F3E6D6 · dim #8C7B6B'], ['Focus', 'lamp slides and card grows to 640 × 360, 700 ms, ease (0.3, 0, 0, 1)'], ['Light', 'cover brightness 0.18 → 1 and saturation 0.2 → 1 with progress'], ['Thread', '2 high · ember 10 with a 24 glow']],
  },
  {
    id: 'mo', n: '03', name: 'Monumental', C: Monumental,
    line: 'Seen from across the room, the game is the whole wall.',
    why: [
      ['The wall', 'The chosen game fills the entire screen. From three metres away the art is the first thing you read.'],
      ['A numeral like a lock gate', 'The percent stands as tall as a door and fills from the floor up like water rising. Paused, it drains to an outline.'],
      ['Slabs', 'The queue stands at the right as tall slabs, each filled to its own level. The chosen one rises.'],
      ['Weight', 'Moves are heavy and slow: a 1.2 s push-in when the choice changes, never a bounce.'],
    ],
    spec: [['Frame', '1920 × 1080 · full-bleed art, shade to 85% black at the foot'], ['Type', 'Big Shoulders Display 900 · numeral 520 / 440 · title 120 · facts 28 caps, tracking 0.12 em'], ['Colour', 'white #FFFFFF · empty numeral 12% white with 2 stroke'], ['Focus', 'slab rises 48, art pushes in from 1.08 to 1, 1200 ms'], ['Slabs', '150 × 300 · radius 6 · fill from the bottom'], ['Words', 'READY and INSTALL replace the numeral when there is no percent to show']],
  },
]

export default function App() {
  return (
    <main className="page">
      <header className="hero">
        <p className="eyebrow">Final · Console · Study 01</p>
        <h1>Loaders, three tones</h1>
        <p className="lede">The same download queue on a living-room console, said three ways. The function is identical in all three: one download at a time, install after, a game can be paused, and A plays it when ready. Only the tone changes.</p>
        <p className="how"><kbd>Click a screen</kbd> then use <kbd>↑</kbd><kbd>↓</kbd> to choose, <kbd>Enter</kbd> for A and <kbd>Esc</kbd> for B. The pointer works too.</p>
        <nav className="jump">{TONES.map((t) => <a key={t.id} href={`#${t.id}`}><span>{t.n}</span>{t.name}</a>)}</nav>
      </header>
      {TONES.map((t) => (
        <section key={t.id} id={t.id} className="tone">
          <div className="tone-head">
            <span className="tone-n">{t.n}</span>
            <h2>{t.name}</h2>
            <p>{t.line}</p>
          </div>
          <t.C />
          <div className="tone-body">
            <dl className="why">{t.why.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
            <dl className="spec">{t.spec.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          </div>
        </section>
      ))}
      <footer className="foot"><a href="../">← Advanced Interface</a><span>Same function · three tones</span></footer>
    </main>
  )
}
