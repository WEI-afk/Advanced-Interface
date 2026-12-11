import { useEffect, useRef, useState } from 'react'
import { Tv, Cover, Reels, useQueue, usePad, minutesLeft, ahead, gb, mins, clock } from './engine.jsx'

function useToast() {
  const [t, setT] = useState(null)
  const timer = useRef()
  const show = (s) => { setT(s); clearTimeout(timer.current); timer.current = setTimeout(() => setT(null), 2400) }
  return [t, show]
}
function useClock() {
  const [c, setC] = useState(clock())
  useEffect(() => { const id = setInterval(() => setC(clock()), 15000); return () => clearInterval(id) }, [])
  return c
}
// what A does on the chosen game, stated before it is pressed
function aLabel(x) {
  if (x.phase === 'ready') return 'Play'
  if (x.phase === 'install') return 'Installing'
  if (x.phase === 'paused') return 'Resume'
  return 'Pause'
}
function useScreen(label) {
  const [toast, show] = useToast()
  const [live, setLive] = useState(false)
  const q = useQueue(live) // the queue only runs while its screen is on view
  const pad = usePad(q.items.length, (i) => {
    const x = q.items[i]
    if (x.phase === 'ready') show(x.title)
    else if (x.phase !== 'install') q.toggle(i)
  })
  return { q, pad, toast, label, setLive }
}
function Restart({ q }) {
  return <button type="button" className="restart" onClick={q.reset}>Restart demo</button>
}

/* ======================= Matter-of-fact =======================
   The honest console. Every row says its state as a sentence with numbers. The chosen game reads like a fuel pump:
   gigabytes count up, minutes count down, the rate is printed. The ruler marks the moment the game becomes playable,
   because that is the fact a player is actually waiting for. A says what it will do, and what it keeps. */
function mfRow(items, i) {
  const x = items[i]
  const m = minutesLeft(items, i)
  if (x.phase === 'down') return `Downloading · ${gb(x.done)} of ${gb(x.size)} GB`
  if (x.phase === 'queued') return `Queued · starts after ${ahead(items, i)?.title ?? 'this'} · ${mins(m)}`
  if (x.phase === 'paused') return `Paused · ${gb(x.done)} of ${gb(x.size)} GB kept`
  if (x.phase === 'install') return `Installing · about ${Math.max(1, Math.ceil((1 - x.inst) * 2))} min`
  return `Ready · installed ${x.readyAt}`
}
function mfSentence(items, i) {
  const x = items[i]
  if (x.phase === 'ready') return `${x.title} is installed, ${gb(x.size)} GB. A starts it.`
  if (x.phase === 'install') return 'Download finished. Installing now; you can start it in a moment.'
  if (x.playable && x.done < x.playable) {
    const m = (x.playable - x.done) / 0.09 / 60
    return x.phase === 'paused' ? `${x.part} becomes playable at ${x.playable} GB. Paused at ${gb(x.done)} GB.` : `You can play ${x.part} at ${x.playable} GB, in ${mins(m)}. The rest keeps downloading while you play.`
  }
  if (x.playable) return `${x.part} is playable now. The rest arrives in ${mins(minutesLeft(items, i))}.`
  if (x.phase === 'paused') return x.done > 0 ? `Paused. Nothing is lost; it resumes from ${gb(x.done)} GB.` : `Paused before it started. A puts it back in the queue.`
  if (x.phase === 'queued') return `Waits for ${ahead(items, i)?.title}. Starts on its own.`
  return `Playable when the download and install finish.`
}
function mfAHint(x) {
  if (x.phase === 'ready') return 'Play'
  if (x.phase === 'install') return 'Wait · installing'
  if (x.phase === 'paused') return x.done > 0 ? `Resume from ${gb(x.done)} GB` : 'Resume'
  return `Pause · keeps ${gb(x.done)} GB`
}
export function MatterOfFact() {
  const { q, pad, toast, setLive } = useScreen()
  const c = useClock()
  const { items } = q
  const x = items[pad.at]
  const total = items.reduce((s, y) => s + y.size, 0)
  const left = minutesLeft(items, pad.at)
  const p = x.done / x.size
  return (
    <>
      <Tv className="mf" onLive={setLive} onKeyDown={pad.onKeyDown} label="Matter-of-fact downloads screen">
        <header className="mf-top">
          <span><b>Downloads</b> · {items.length} games · {gb(total)} GB</span>
          <span className="mf-clock">{c}</span>
        </header>
        <ol className="mf-list">
          {items.map((y, i) => (
            <li key={y.id} className={`mf-row ${i === pad.at ? 'is-on' : ''} is-${y.phase}`} onMouseEnter={() => pad.setAt(i)} onClick={() => pad.setAt(i)}>
              <Cover g={y} />
              <span className="mf-row-t">{y.title}</span>
              <span className="mf-row-f">{mfRow(items, i)}</span>
              <span className="mf-row-r" style={{ '--p': y.done / y.size }} />
            </li>
          ))}
        </ol>
        <p className="mf-sum">{(() => {
          const last = items.reduce((k, y, i) => (y.phase === 'down' || y.phase === 'queued' ? i : k), -1)
          const paused = items.filter((y) => y.phase === 'paused').length
          const end = last < 0 ? null : new Date(Date.now() + minutesLeft(items, last) * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
          return <>{end ? <>Queue finishes at <b>{end}</b></> : <>Nothing downloading</>}{paused ? ` · ${paused} paused, not counted` : ''}<br />{gb(total)} GB of 412 GB free</>
        })()}</p>
        <section className="mf-detail" key={x.id}>
          <Cover g={x} className="mf-hero" />
          <div className="mf-pump">
            <div><span className="mf-k">Downloaded</span><span className="mf-v is-big"><Reels value={x.done} int={2} dec={1} label={`${gb(x.done)} GB`} /><small>of {gb(x.size)} GB</small></span></div>
            <div><span className="mf-k">Time left</span><span className="mf-v"><Reels value={x.phase === 'ready' || x.phase === 'install' ? 0 : x.phase === 'down' ? left : Math.ceil(left)} int={2} dec={0} label={mins(left)} /><small>min</small></span></div>
            <div className="mf-rate"><span className="mf-k">Rate</span><span className="mf-v is-rate">{x.phase === 'down' ? '90 MB/s' : x.phase === 'queued' ? 'waiting' : x.phase === 'paused' ? '0 MB/s' : '—'}</span></div>
          </div>
          <div className="mf-ruler" style={{ '--p': p }}>
            <span className="mf-fill" />
            {x.playable && <span className="mf-mark" style={{ '--m': x.playable / x.size }}><i />{x.part} playable · {x.playable} GB</span>}
            <span className="mf-mark is-end" style={{ '--m': 1 }}><i />Installed · {gb(x.size)} GB</span>
          </div>
          <p className="mf-say">{mfSentence(items, pad.at)}</p>
        </section>
        <footer className="mf-hints">
          <span className="mf-last">{x.last}</span>
          <span className={`hint ${pad.press === 'A' ? 'is-down' : ''}`}><kbd>A</kbd>{mfAHint(x)}</span>
          <span className={`hint ${pad.press === 'B' ? 'is-down' : ''}`}><kbd>B</kbd>Back</span>
        </footer>
        {toast && <div className="mf-toast" role="status">Starting {toast} · {clock()}</div>}
      </Tv>
      <Restart q={q} />
    </>
  )
}

/* ======================= Intimate =======================
   Late at night, on the sofa, the room is dark. One lamp hangs over the game you are looking at, and the game
   comes into the light as it arrives: its cover starts in shadow and brightens with every gigabyte. The voice is
   quiet and close, in whole sentences, the way someone next to you would say it. Motion is slow and soft. */
function inSay(items, i) {
  const x = items[i]
  const m = Math.ceil(minutesLeft(items, i))
  if (x.phase === 'ready') return [`${x.title} is ready.`, 'Whenever you are.']
  if (x.phase === 'install') return ['Almost home.', 'Unpacking the last few pieces.']
  if (x.phase === 'paused') return ['Resting for now.', `${Math.floor(x.done)} of ${Math.round(x.size)} gigabytes are kept safe. It will pick up where it stopped.`]
  if (x.phase === 'queued') return [`After ${ahead(items, i)?.title}.`, `About ${m} minutes from now, it starts by itself.`]
  return [`About ${m} ${m === 1 ? 'minute' : 'minutes'} more.`, `${Math.floor(x.done)} of ${Math.round(x.size)} gigabytes are home${x.playable && x.done < x.playable ? `, and you can begin at ${Math.round(x.playable)}` : ''}.`]
}
export function Intimate() {
  const { q, pad, toast, setLive } = useScreen()
  const c = useClock()
  const { items } = q
  const x = items[pad.at]
  const [l1, l2] = inSay(items, pad.at)
  return (
    <>
      <Tv className="in" onLive={setLive} onKeyDown={pad.onKeyDown} label="Intimate downloads screen">
        <div className="in-room" />
        <header className="in-top"><span>downloads</span><span>{c}</span></header>
        <div className="in-shelf" style={{ '--at': pad.at }}>
          <div className="in-lamp" />
          {items.map((y, i) => {
            const p = y.phase === 'ready' ? 1 : y.done / y.size
            return (
              <div key={y.id} className={`in-card ${i === pad.at ? 'is-on' : ''} is-${y.phase}`} style={{ '--p': p }} onMouseEnter={() => pad.setAt(i)} onClick={() => pad.setAt(i)}>
                <Cover g={y} />
                <span className="in-ember" />
              </div>
            )
          })}
        </div>
        <section className="in-words" key={`${x.id}-${x.phase}`}>
          <h3>{x.title}</h3>
          <p className="in-l1">{l1}</p>
          <p className="in-l2">{l2}</p>
          <div className="in-thread" style={{ '--p': x.phase === 'ready' ? 1 : x.done / x.size }}><i /></div>
        </section>
        <footer className="in-hints">
          <span className={`hint ${pad.press === 'A' ? 'is-down' : ''}`}><kbd>a</kbd>{x.phase === 'ready' ? 'play' : x.phase === 'paused' ? 'carry on' : x.phase === 'install' ? 'nearly there' : 'pause for now'}</span>
          <span className={`hint ${pad.press === 'B' ? 'is-down' : ''}`}><kbd>b</kbd>back</span>
        </footer>
        {toast && <div className="in-toast" role="status">Good evening, {toast}.</div>}
      </Tv>
      <Restart q={q} />
    </>
  )
}

/* ======================= Monumental =======================
   Seen from across the room, the game is the whole wall. Its art fills the screen; the percent is a numeral as tall
   as a door, and it fills from the floor up like water rising in a lock. The queue stands at the right as slabs; the
   chosen one rises. Moves are heavy and slow: a push-in when the choice changes, never a bounce. */
export function Monumental() {
  const { q, pad, toast, setLive } = useScreen()
  const { items } = q
  const x = items[pad.at]
  const p = x.done / x.size
  const pct = Math.floor(p * 100)
  const m = minutesLeft(items, pad.at)
  const word = x.phase === 'ready' ? 'READY' : x.phase === 'install' ? 'INSTALL' : null
  const facts = x.phase === 'ready' ? [`${gb(x.size)} GB`, `Installed ${x.readyAt}`, 'Press A to play']
    : x.phase === 'paused' ? [`${gb(x.done)} of ${gb(x.size)} GB`, 'Paused', 'Kept, resumes on A']
    : x.phase === 'queued' ? [`${gb(x.done)} of ${gb(x.size)} GB`, `After ${ahead(items, pad.at)?.title}`, mins(m) + ' left']
    : x.phase === 'install' ? [`${gb(x.size)} GB`, 'Installing', 'Under 2 min']
    : [`${gb(x.done)} of ${gb(x.size)} GB`, `${mins(m)} left`, '90 MB/s']
  return (
    <>
      <Tv className="mo" onLive={setLive} onKeyDown={pad.onKeyDown} label="Monumental downloads screen">
        <div className="mo-art" key={x.id}><Cover g={x} /></div>
        <div className="mo-shade" />
        <h3 className="mo-title" key={`t${x.id}`}>{x.title}</h3>
        <div className={`mo-num ${x.phase === 'paused' ? 'is-paused' : ''} ${word ? 'is-word' : ''}`} style={{ '--p': word ? 1 : p }} aria-label={word ?? `${pct} percent`}>
          {word ?? <>{pct}<small>%</small></>}
        </div>
        <ul className="mo-facts">{facts.map((f) => <li key={f}>{f}</li>)}</ul>
        <div className="mo-slabs">
          {items.map((y, i) => (
            <div key={y.id} className={`mo-slab ${i === pad.at ? 'is-on' : ''}`} style={{ '--p': y.phase === 'ready' ? 1 : y.done / y.size }} onMouseEnter={() => pad.setAt(i)} onClick={() => pad.setAt(i)}>
              <Cover g={y} /><span className="mo-slab-fill" /><span className="mo-slab-n">{String(i + 1).padStart(2, '0')}</span>
            </div>
          ))}
        </div>
        <footer className="mo-hints">
          <span className={`hint ${pad.press === 'A' ? 'is-down' : ''}`}><kbd>A</kbd>{aLabel(x).toUpperCase()}</span>
          <span className={`hint ${pad.press === 'B' ? 'is-down' : ''}`}><kbd>B</kbd>BACK</span>
        </footer>
        {toast && <div className="mo-toast" role="status">{toast.toUpperCase()}</div>}
      </Tv>
      <Restart q={q} />
    </>
  )
}
