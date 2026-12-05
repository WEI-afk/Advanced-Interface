import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { li, IC, Tag, useLinger, Ruler, now } from './objects.jsx'

/* ================= the text input =================
   One advanced prompt field, two tones. Structure, from the top:
   [attachments row]   images and links you added, each a chip you can inspect and remove
   [text]              hint text at zero state · single line (Enter sends) or multi line (grows to 8 lines, then scrolls)
   [footer]            + add (Image · Link) · model selector · what will be sent · send
   Images also arrive by dropping or pasting. */

export const MODELS = [
  { id: 'fast', name: 'Fast', fact: '~2 s', long: 'short answers · ~2 s' },
  { id: 'balanced', name: 'Balanced', fact: '~8 s', long: 'the default · ~8 s' },
  { id: 'deep', name: 'Deep', fact: '~1 min', long: 'reads every file · ~1 min' },
]
const MAX = 20 * 1024 * 1024 // 20 MB an image
const MAX_FILES = 6

// sample pictures, drawn here so the page needs no assets
const pic = (a, b, shape) => `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="80" height="80" fill="url(#g)"/>${shape}</svg>`)}`
export const SAMPLE = {
  plan: { id: 's-plan', kind: 'image', name: 'floor-plan.png', type: 'PNG', size: 312 * 1024, w: 1240, h: 820, src: pic('#3b3a36', '#1c1c1b', '<path d="M14 18h52v44H14z M14 40h22 M36 18v44 M50 40h16" fill="none" stroke="#f4f4f2" stroke-width="2"/>') },
  site: { id: 's-site', kind: 'image', name: 'site-photo.jpg', type: 'JPG', size: 2.4 * 1024 * 1024, w: 4032, h: 3024, src: pic('#c9a35a', '#3d2f1d', '<circle cx="58" cy="22" r="8" fill="#f6e6bf"/><path d="M0 62l22-20 16 12 14-10 28 18v18H0z" fill="#241c12"/>') },
  ref: { id: 's-ref', kind: 'image', name: 'reference.webp', type: 'WEBP', size: 880 * 1024, w: 1600, h: 1600, src: pic('#5d6b74', '#20262a', '<rect x="20" y="20" width="40" height="40" fill="none" stroke="#e6e1d7" stroke-width="3"/>') },
  big: { id: 's-big', kind: 'image', name: 'scan-600dpi.tif', type: 'TIF', size: 32 * 1024 * 1024, w: 9600, h: 7200, src: pic('#4a4a46', '#232322', '<path d="M18 58L40 22l22 36z" fill="none" stroke="#f4f4f2" stroke-width="2"/>') },
  link: { id: 's-link', kind: 'link', url: 'https://www.archdaily.com/1004/the-salk-institute', host: 'archdaily.com', path: 'the-salk-institute' },
  link2: { id: 's-link2', kind: 'link', url: 'https://en.wikipedia.org/wiki/Brutalist_architecture', host: 'wikipedia.org', path: 'Brutalist architecture' },
}

export const kb = (b) => (b >= 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(b >= 10 * 1024 * 1024 ? 0 : 1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`)
const words = (t) => t.trim().split(/\s+/).filter(Boolean).length
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`
const tooBig = (f) => f.kind === 'image' && f.size > MAX

function parseLink(raw) {
  let s = raw.trim()
  if (!s) return null
  if (!/^https?:\/\//i.test(s)) s = `https://${s}`
  try {
    const u = new URL(s)
    if (!u.hostname.includes('.')) return null
    const last = decodeURIComponent(u.pathname.split('/').filter(Boolean).pop() || '').replace(/[-_]+/g, ' ')
    return { id: Math.random().toString(36).slice(2), kind: 'link', url: u.href, host: u.hostname.replace(/^www\./, ''), path: last || 'home page' }
  } catch { return null }
}

// one sentence that says what Send will send, used before you press it and on the record after
export function summary(text, files, model) {
  const imgs = files.filter((f) => f.kind === 'image').length, links = files.filter((f) => f.kind === 'link').length
  const parts = [words(text) && plural(words(text), 'word'), imgs && plural(imgs, 'image'), links && plural(links, 'link')].filter(Boolean)
  return { parts, model: MODELS.find((m) => m.id === model) }
}

/* ---------- an attachment chip ---------- */
function Chip({ sys, f, i = 0, onRemove, compact, still, st = '' }) {
  const [hot, on, off] = useLinger(140)
  const bad = tooBig(f)
  const up = f.up ?? 1
  const meta = bad ? `Too large · ${kb(f.size)} of 20 MB` : up < 1 ? `Uploading · ${Math.round(up * 100)}%` : f.kind === 'image' ? `${f.type} · ${kb(f.size)}` : f.host
  return (
    <span className={`cp-chip is-${f.kind} ${bad ? 'is-bad' : ''} ${up < 1 ? 'is-up' : ''} ${st}`} tabIndex={still ? -1 : 0}
      onPointerEnter={() => on(1)} onPointerLeave={off} onFocus={() => on(1)} onBlur={off}
      onKeyDown={(e) => { if ((e.key === 'Backspace' || e.key === 'Delete') && onRemove) { e.preventDefault(); onRemove(f.id) } }}
      aria-label={f.kind === 'image' ? `Image ${f.name}, ${bad ? 'too large' : kb(f.size)}` : `Link ${f.host} ${f.path}`}>
      <span className="cp-thumb">{f.kind === 'image' ? <img src={f.src} alt="" /> : li(IC.link, 1.6)}</span>
      {!compact && (
        <span className="cp-chip-t">
          <span className="cp-chip-n">{f.kind === 'image' ? f.name : f.path}</span>
          <span className="cp-chip-m">{sys === 'mf' ? meta : `No. ${String(i + 1).padStart(2, '0')} · ${meta}`}</span>
        </span>
      )}
      {up < 1 && <span className="cp-chip-up"><i style={{ width: `${up * 100}%` }} /></span>}
      {onRemove && <button type="button" className="cp-x" tabIndex={-1} aria-label={`Remove ${f.kind === 'image' ? f.name : f.host}`} onClick={(e) => { e.stopPropagation(); onRemove(f.id) }}>{li(IC.x, 2)}</button>}
      {false && (
        <Tag show={!!hot || st.includes('st-tag')} place="above">
          {f.kind === 'image'
            ? <><b>{f.name}</b><span>{f.w.toLocaleString()} × {f.h.toLocaleString()} · {f.type} · {kb(f.size)}</span>{bad && <span className="tag-warn">Over 20 MB: it will not be sent</span>}</>
            : <><b>{f.host}</b><span>Reads 1 page: {f.path}</span></>}
          <kbd>⌫ removes</kbd>
        </Tag>
      )}
    </span>
  )
}

/* ---------- menus that open from the footer: Add, and Model ---------- */
function Menu({ sys, kind, model, onPick, onLink, onClose, linkInit = '' }) {
  const box = useRef(null)
  const [link, setLink] = useState(linkInit ? linkInit : null)
  const [err, setErr] = useState(!!linkInit && !parseLink(linkInit))
  useEffect(() => { box.current?.querySelector(link != null ? 'input' : '[role=menuitem], [role=menuitemradio]')?.focus({ preventScroll: true }) }, [link != null]) // eslint-disable-line react-hooks/exhaustive-deps
  const keys = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); link != null ? setLink(null) : onClose(true); return }
    if (link != null) return
    const items = [...box.current.querySelectorAll('[role^=menuitem]')]
    const i = items.indexOf(document.activeElement)
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus() }
  }
  const add = () => { const l = parseLink(link); if (!l) { setErr(true); return } onLink(l) }
  const ok = link != null && parseLink(link)
  return (
    <div ref={box} className={`cp-menu is-${kind}`} role={link != null ? 'dialog' : 'menu'} aria-label={kind === 'add' ? 'Add' : 'Model'} onKeyDown={keys}>
      {kind === 'add' && link == null && <>
        <button type="button" role="menuitem" className="cp-mi" onClick={() => onPick('image')}>
          <span className="cp-mi-ic">{li(IC.image)}</span><span className="cp-mi-l">Image</span><span className="cp-mi-f">PNG, JPG · up to 20 MB</span>
        </button>
        <button type="button" role="menuitem" className="cp-mi" onClick={() => setLink('')}>
          <span className="cp-mi-ic">{li(IC.link)}</span><span className="cp-mi-l">Link</span><span className="cp-mi-f">reads 1 page</span>
        </button>
        <p className="cp-mi-note">or drop / paste an image into the field</p>
      </>}
      {kind === 'add' && link != null && (
        <form className="cp-link" onSubmit={(e) => { e.preventDefault(); add() }}>
          <label className="cp-link-k" htmlFor={`cp-link-${sys}`}>Link</label>
          <span className={`cp-link-f ${err ? 'is-bad' : ''}`}>
            {li(IC.link)}
            <input id={`cp-link-${sys}`} value={link} placeholder="Paste a web address" spellCheck={false} autoComplete="off"
              onChange={(e) => { setLink(e.target.value); setErr(false) }} />
          </span>
          <span className="cp-link-foot">
            <span className="cp-link-fact">{err ? 'That is not a web address' : ok ? `Adds ${ok.host} · reads 1 page` : 'Enter adds it · Esc goes back'}</span>
            <button type="submit" className="cp-link-add" disabled={!ok}>Add</button>
          </span>
        </form>
      )}
      {kind === 'model' && MODELS.map((m) => (
        <button key={m.id} type="button" role="menuitemradio" aria-checked={m.id === model} className={`cp-mi ${m.id === model ? 'is-on' : ''}`} onClick={() => onPick(m.id)}>
          <span className="cp-mi-ic">{m.id === model ? li(IC.check, 2) : null}</span><span className="cp-mi-l">{m.name}</span><span className="cp-mi-f">{m.long}</span>
        </button>
      ))}
    </div>
  )
}

/* ---------- the field ---------- */
const HINT = {
  mf: { multi: 'Ask anything. Add an image or a link with +', single: 'Ask anything' },
  ix: { multi: 'Ask the Index', single: 'Ask the Index' },
}
const AUTO = ['Which of these is closest to the Salk courtyard?', 'Compare the plan with the site photo.', 'What makes this building brutalist?']

export function Composer({ sys, multi = true, models = true, text: text0 = '', files: files0 = [], model: model0 = 'balanced', menu: menu0 = null, linkInit,
  st = '', still = false, auto = false, disabled = false, onState }) {
  const [text, setText] = useState(text0)
  const [files, setFiles] = useState(files0)
  const [model, setModel] = useState(model0)
  const [menu, setMenu] = useState(menu0)
  const [drop, setDrop] = useState(false)
  const [pressed, setPressed] = useState(false)
  const [sendHot, sendOn, sendOff] = useLinger(120)
  const [filed, setFiled] = useState(null) // ix: the last entry, with undo
  const [n, setN] = useState(14)
  const [sent, setSent] = useState(null) // mf: what you sent stays above the field as a record
  const ta = useRef(null), pick = useRef(null), root = useRef(null)

  // multi line grows with its text, 1 to 8 lines, then scrolls
  useLayoutEffect(() => {
    const el = ta.current
    if (!el || !multi) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, parseFloat(getComputedStyle(el).lineHeight) * 8)}px`
  }, [text, multi])

  // uploads: each new image fills its ruler before it counts as attached
  useEffect(() => {
    if (still || !files.some((f) => (f.up ?? 1) < 1)) return
    const t = setTimeout(() => setFiles((fs) => fs.map((f) => ((f.up ?? 1) < 1 ? { ...f, up: Math.min(1, f.up + 0.09 + Math.random() * 0.08) } : f))), 70)
    return () => clearTimeout(t)
  }, [files])

  // a click outside closes an open menu
  useEffect(() => {
    if (!menu || still) return
    const off = (e) => { if (!root.current?.contains(e.target)) setMenu(null) }
    document.addEventListener('pointerdown', off)
    return () => document.removeEventListener('pointerdown', off)
  }, [menu, still])

  // wall: it writes, attaches and sends by itself
  useEffect(() => {
    if (!auto) return
    let k = 0, line = 0
    const t = setInterval(() => {
      const s = AUTO[line % AUTO.length]
      k++
      if (k <= s.length) setText(s.slice(0, k))
      else if (k === s.length + 3) setFiles([{ ...SAMPLE.plan, id: `a${line}`, up: 0 }])
      else if (k === s.length + 9) setFiles((f) => [...f, { ...SAMPLE.link, id: `b${line}` }])
      else if (k === s.length + 20) { setText(''); setFiles([]); k = 0; line++ }
    }, 70)
    return () => clearInterval(t)
  }, [auto])

  const addImages = (list) => {
    const imgs = [...list].filter((f) => f.type.startsWith('image/')).slice(0, MAX_FILES - files.length)
    imgs.forEach((file) => {
      const src = URL.createObjectURL(file)
      const id = Math.random().toString(36).slice(2)
      const f = { id, kind: 'image', name: file.name || 'pasted-image.png', type: (file.type.split('/')[1] || 'img').toUpperCase().replace('JPEG', 'JPG'), size: file.size, w: 0, h: 0, src, up: 0 }
      setFiles((fs) => [...fs, f])
      const im = new Image()
      im.onload = () => setFiles((fs) => fs.map((x) => (x.id === id ? { ...x, w: im.naturalWidth, h: im.naturalHeight } : x)))
      im.src = src
    })
    if (imgs.length) ta.current?.focus()
  }
  const remove = (id) => { setFiles((fs) => fs.filter((f) => f.id !== id)); ta.current?.focus() }

  const ready = files.filter((f) => !tooBig(f))
  const busy = files.some((f) => (f.up ?? 1) < 1)
  const can = !disabled && !busy && (text.trim() || ready.length) && !files.some(tooBig)
  const sum = summary(text, ready, model)
  const ahead = files.some(tooBig) ? 'Remove the file over 20 MB first' : busy ? 'Waiting for the upload' : !can ? 'Write something or add a file' : `${sum.parts.join(' · ')} → ${sum.model.name}`

  const send = () => {
    if (!can) return
    const was = { text, files, model }
    const undo = () => { setText(was.text); setFiles(was.files); setFiled(null); setSent(null); setTimeout(() => ta.current?.focus()) }
    if (sys === 'mf') setSent({ text, files: ready, parts: sum.parts, model: sum.model, time: now(), undo })
    else { setFiled({ n, parts: sum.parts, model: sum.model.name, undo }); setN((x) => x + 1) }
    setText(''); setFiles([]); setMenu(null)
    onState?.('sent')
  }
  const keys = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send() }
    if (e.key === 'Backspace' && !text && files.length && e.currentTarget.selectionStart === 0) { e.preventDefault(); root.current.querySelector('.cp-chip:last-of-type')?.focus() }
  }

  const count = words(text) || ready.length ? [words(text) && plural(words(text), 'word'), ready.length && plural(ready.length, 'file')].filter(Boolean).join(' · ').toUpperCase() : ''

  const field = multi
    ? <textarea ref={ta} className="cp-text" rows={1} value={text} placeholder={HINT[sys].multi} aria-label="Message" disabled={disabled}
        onChange={(e) => setText(e.target.value)} onKeyDown={keys} onPaste={(e) => { if (e.clipboardData.files.length) { e.preventDefault(); addImages(e.clipboardData.files) } }} tabIndex={still ? -1 : 0} readOnly={still} />
    : <input ref={ta} className="cp-text" value={text} placeholder={HINT[sys].single} aria-label="Message" disabled={disabled}
        onChange={(e) => setText(e.target.value)} onKeyDown={keys} onPaste={(e) => { if (e.clipboardData.files.length) { e.preventDefault(); addImages(e.clipboardData.files) } }} tabIndex={still ? -1 : 0} readOnly={still} />

  const chips = files.length > 0 && (
    <div className="cp-files" role="list" aria-label={`${files.length} attached`}>
      {files.map((f, i) => <span role="listitem" key={f.id} className="cp-li"><Chip sys={sys} f={f} i={i} compact={!multi} still={still} onRemove={still ? null : remove} /></span>)}
    </div>
  )
  const add = (
    <span className="cp-anchor is-menu">
      <button type="button" className={`cp-ib cp-add ${menu === 'add' ? 'is-open' : ''}`} aria-label="Add image or link" aria-haspopup="menu" aria-expanded={menu === 'add'} disabled={disabled || files.length >= MAX_FILES}
        tabIndex={still ? -1 : 0} onClick={() => setMenu((m) => (m === 'add' ? null : 'add'))}>{li(IC.plus, 1.75)}</button>
      {menu === 'add' && <Menu sys={sys} kind="add" linkInit={linkInit} onClose={(focus) => { setMenu(null); focus && root.current.querySelector('.cp-add')?.focus() }}
        onPick={() => { setMenu(null); pick.current?.click() }} onLink={(l) => { setFiles((fs) => [...fs, l]); setMenu(null); ta.current?.focus() }} />}
    </span>
  )
  const modelBtn = models && (
    <span className="cp-anchor is-menu">
      <button type="button" className={`cp-model ${menu === 'model' ? 'is-open' : ''}`} aria-haspopup="menu" aria-expanded={menu === 'model'} disabled={disabled} tabIndex={still ? -1 : 0}
        onClick={() => setMenu((m) => (m === 'model' ? null : 'model'))}>
        <span className="cp-model-k">{sys === 'ix' ? 'Model' : null}</span>
        <span>{MODELS.find((m) => m.id === model).name}</span>
        {li(IC.chev, 1.75)}
      </button>
      {menu === 'model' && <Menu sys={sys} kind="model" model={model} onClose={(focus) => { setMenu(null); focus && root.current.querySelector('.cp-model')?.focus() }}
        onPick={(id) => { setModel(id); setMenu(null); ta.current?.focus() }} />}
    </span>
  )
  const sendBtn = (
    <span className="cp-anchor">
      <button type="button" className={`cp-send ${can ? '' : 'is-off'}`} aria-disabled={!can} aria-label={`Send: ${ahead}`} tabIndex={still ? -1 : 0}
        onPointerEnter={() => sendOn(1)} onPointerLeave={sendOff} onFocus={() => sendOn(1)} onBlur={sendOff} onClick={send}>
        {sys === 'ix' ? <span className="cp-send-l">Send</span> : null}{li(IC.up, 2)}
      </button>
      {false && <Tag show={!!sendHot} place="above"><b>{can ? `Send to ${sum.model.name}` : 'Nothing to send yet'}</b><span>{ahead.replace(/ → .*/, '')}</span>{can && <kbd>↵ sends · ⇧↵ new line</kbd>}</Tag>}
    </span>
  )

  return (
    <div ref={root} className={`cp ${sys}-cp ${multi ? 'is-multi' : 'is-single'} ${drop ? 'is-drop' : ''} ${pressed ? 'is-pressed' : ''} ${disabled ? 'is-disabled' : ''} ${st}`}
      onDragOver={(e) => { if (still) return; e.preventDefault(); setDrop(true) }} onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setDrop(false) }}
      onDrop={(e) => { e.preventDefault(); setDrop(false); addImages(e.dataTransfer.files) }}>
      {sys === 'mf' && sent && (
        <div className="cp-sent" role="status">
          <p className="cp-sent-h"><span>Sent {sent.time} to {sent.model.name}</span><span className="dim">{sent.parts.join(' · ')}</span><button type="button" className="link-btn" onClick={sent.undo}>Undo</button></p>
          {sent.text && <p className="cp-sent-t">{sent.text}</p>}
          {sent.files.length > 0 && <p className="cp-sent-f">{sent.files.map((f) => (f.kind === 'image' ? f.name : f.host)).join(' · ')}</p>}
        </div>
      )}
      <div className="cp-box" onPointerDown={(e) => { if (still) return; setPressed(true); if (e.target === e.currentTarget || e.target.classList.contains('cp-files')) { e.preventDefault(); ta.current?.focus() } }}
        onPointerUp={() => setPressed(false)} onPointerLeave={() => setPressed(false)}>
        {multi ? <>
          {chips}
          {field}
          <div className="cp-foot">
            {add}{modelBtn}
            <span className="cp-count" aria-live="polite">{sys === 'mf' ? (can ? <>{sum.parts.join(' · ')} <span className="cp-to">→ {sum.model.name}</span></> : <span className={files.some(tooBig) ? 'is-warn' : ''}>{ahead}</span>) : count}</span>
            {sendBtn}
          </div>
        </> : <>
          {add}{chips}{field}{modelBtn}{sendBtn}
        </>}
        {drop && <span className="cp-drop">{sys === 'mf' ? 'Drop to attach · up to 20 MB each' : 'Drop to attach'}</span>}
      </div>
      <input ref={pick} type="file" accept="image/*" multiple hidden onChange={(e) => { addImages(e.target.files); e.target.value = '' }} />
      {sys === 'ix' && filed && (
        <div className="cp-filed" role="status" key={filed.n}>
          <span className="cp-filed-n">No. {String(filed.n).padStart(3, '0')}</span>
          <span className="cp-filed-t">Sent {now()} · {filed.parts.join(' · ')} · {filed.model}</span>
          <button type="button" className="cp-filed-undo" onClick={filed.undo}>Undo</button>
        </div>
      )}
    </div>
  )
}

export { Chip }
