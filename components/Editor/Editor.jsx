import { useEffect, useRef, useState } from 'react'
import { draw, startTexts } from '../../src/meme.js'
import './Editor.css'

const MAX_SIDE = 2000 // a phone photo is much bigger than a meme needs

function fileName(meme) {
  return `${meme.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'meme'}.png`
}

export default function Editor({ meme, onOwnImage }) {
  const canvas = useRef(null)
  const drag = useRef(null)
  const [image, setImage] = useState(null)
  const [texts, setTexts] = useState(() => startTexts(meme?.box_count ?? 2))
  const [active, setActive] = useState(0)
  const [size, setSize] = useState(9)
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!meme) return
    let gone = false
    const picture = new Image()
    picture.crossOrigin = 'anonymous' // without it the browser refuses to save the canvas
    picture.onload = () => { if (!gone) setImage(picture) }
    picture.onerror = () => { if (!gone) setMessage("Cette image ne s'ouvre pas. Choisis-en une autre.") }
    picture.src = meme.url
    return () => { gone = true }
  }, [meme])

  useEffect(() => {
    if (!image) return
    const scale = Math.min(1, MAX_SIDE / Math.max(image.naturalWidth, image.naturalHeight))
    canvas.current.width = Math.round(image.naturalWidth * scale)
    canvas.current.height = Math.round(image.naturalHeight * scale)
  }, [image])

  useEffect(() => {
    if (image) draw(canvas.current, image, texts, size)
  }, [image, texts, size])

  const change = (index, values) => setTexts((all) => all.map((t, i) => (i === index ? { ...t, ...values } : t)))
  const inside = (value) => Math.max(0, Math.min(1, value))

  function point(event) {
    const box = canvas.current.getBoundingClientRect()
    return { x: (event.clientX - box.left) / box.width, y: (event.clientY - box.top) / box.height }
  }

  function grab(event) {
    const at = point(event)
    let nearest = -1
    texts.forEach((t, i) => {
      if (t.text.trim() && (nearest < 0 || Math.abs(t.y - at.y) < Math.abs(texts[nearest].y - at.y))) nearest = i
    })
    if (nearest < 0) return
    setActive(nearest)
    drag.current = { index: nearest, dx: texts[nearest].x - at.x, dy: texts[nearest].y - at.y }
    canvas.current.setPointerCapture(event.pointerId)
  }

  function pull(event) {
    if (!drag.current) return
    const at = point(event)
    change(drag.current.index, { x: inside(at.x + drag.current.dx), y: inside(at.y + drag.current.dy) })
  }

  function nudge(event) {
    const by = { ArrowLeft: [-.02, 0], ArrowRight: [.02, 0], ArrowUp: [0, -.02], ArrowDown: [0, .02] }[event.key]
    if (!by) return
    event.preventDefault()
    change(active, { x: inside(texts[active].x + by[0]), y: inside(texts[active].y + by[1]) })
  }

  const png = () => new Promise((resolve, reject) => {
    canvas.current.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('empty'))), 'image/png')
  })

  async function save() {
    const url = URL.createObjectURL(await png())
    const link = Object.assign(document.createElement('a'), { href: url, download: fileName(meme) })
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setMessage('Mème enregistré.')
  }

  async function copy() {
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': png() })])
      setMessage('Mème copié.')
    } catch {
      setMessage("Ce navigateur n'a pas pu copier l'image. Enregistre-la plutôt.")
    }
  }

  async function share() {
    try {
      await navigator.share({ files: [new File([await png()], fileName(meme), { type: 'image/png' })] })
    } catch (error) {
      if (error.name !== 'AbortError') setMessage("Le partage n'a pas marché. Enregistre l'image plutôt.")
    }
  }

  function own(event) {
    const file = event.target.files[0]
    if (!file) return
    onOwnImage({ id: crypto.randomUUID(), name: file.name.replace(/\.[^.]+$/, ''), url: URL.createObjectURL(file), box_count: 2 })
  }

  const written = texts.map((t) => t.text.trim()).filter(Boolean).join(' / ')
  const canShare = Boolean(navigator.canShare?.({ files: [new File([''], 'a.png', { type: 'image/png' })] }))

  return (
    <section className="editor" aria-label="Ton mème">
      <div className="stage">
        <canvas ref={canvas} hidden={!image} tabIndex={0} role="img"
          aria-label={`${meme?.name ?? 'Image'}${written ? `, avec le texte : ${written}` : ''}. Les flèches déplacent le texte choisi.`}
          onPointerDown={grab} onPointerMove={pull} onPointerUp={() => { drag.current = null }} onPointerCancel={() => { drag.current = null }} onKeyDown={nudge} />
        {!image && <p>{meme ? 'Chargement de l’image…' : 'Choisis une image pour commencer.'}</p>}
      </div>
      <div className="controls">
        {texts.map((t, i) => (
          <label key={i}>Texte {i + 1}
            <input value={t.text} maxLength={200} onFocus={() => setActive(i)} onChange={(event) => change(i, { text: event.target.value })} />
          </label>
        ))}
        <div className="pair">
          <button type="button" onClick={() => setTexts([...texts, { text: '', x: .5, y: .5 }])} disabled={texts.length >= 8}>Ajouter un texte</button>
          <button type="button" onClick={() => { setTexts(texts.slice(0, -1)); setActive(0) }} disabled={texts.length < 2}>Enlever le dernier</button>
        </div>
        <label>Taille du texte <input type="range" min="4" max="18" step=".5" value={size} onChange={(event) => setSize(Number(event.target.value))} /></label>
        <p>Glisse un texte sur l'image pour le déplacer, ou utilise les flèches du clavier.</p>
        <div className="pair">
          <button type="button" className="main" onClick={save} disabled={!image}>Enregistrer</button>
          <button type="button" onClick={copy} disabled={!image}>Copier</button>
          {canShare && <button type="button" onClick={share} disabled={!image}>Partager</button>}
        </div>
        <label className="file">Utiliser ma propre image <input type="file" accept="image/*" onChange={own} /></label>
        <p role="status">{message}</p>
      </div>
    </section>
  )
}
