import { useEffect, useRef, useState } from 'react'
import { filterMemes, slots } from '../../src/meme.js'
import './Wheel.css'

const STEP = 21 // degrees between two pictures
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** A drum of pictures. `turn` is the position facing us; it goes past both ends, the list repeats. */
export default function Wheel({ memes, picked, onPick }) {
  const [search, setSearch] = useState('')
  const [turn, setTurn] = useState(0)
  const live = useRef({ turn: 0, frame: 0, drag: null })
  const shown = filterMemes(memes, search)

  useEffect(() => {
    const state = live.current
    return () => cancelAnimationFrame(state.frame)
  }, [])

  const move = (value) => {
    live.current.turn = value
    setTurn(value)
  }

  function spinTo(target, time) {
    cancelAnimationFrame(live.current.frame)
    const from = live.current.turn
    const start = performance.now()
    const at = (index) => shown[((index % shown.length) + shown.length) % shown.length]
    if (calm()) time = 0
    const frame = (now) => {
      const t = time ? Math.min(1, (now - start) / time) : 1
      move(from + (target - from) * (1 - (1 - t) ** 4))
      if (t < 1) live.current.frame = requestAnimationFrame(frame)
      else onPick(at(target))
    }
    frame(start)
  }

  const step = (by) => spinTo(Math.round(live.current.turn) + by, 350)
  const random = () => spinTo(Math.round(live.current.turn) + Math.min(24, shown.length) + Math.floor(Math.random() * shown.length), 2200)

  function onSearch(event) {
    cancelAnimationFrame(live.current.frame)
    setSearch(event.target.value)
    move(0)
  }

  function onPointerMove(event) {
    const drag = live.current.drag
    if (!drag) return
    if (Math.abs(event.clientX - drag.x) > 6 && !drag.moved) {
      drag.moved = true
      event.currentTarget.setPointerCapture(event.pointerId)
    }
    if (drag.moved) move(drag.turn - (event.clientX - drag.x) / 90)
  }

  function onPointerUp() {
    const drag = live.current.drag
    live.current.drag = null
    if (drag?.moved) spinTo(Math.round(live.current.turn), 250)
  }

  return (
    <section aria-label="Modèles">
      <div className="wheel-tools">
        <label>Chercher un modèle <input type="search" value={search} onChange={onSearch} /></label>
        <button type="button" onClick={() => step(-1)} disabled={!shown.length}>Précédent</button>
        <button type="button" onClick={() => step(1)} disabled={!shown.length}>Suivant</button>
        <button type="button" onClick={random} disabled={shown.length < 2}>Au hasard</button>
      </div>
      {shown.length === 0 && <p className="status">Aucun modèle ne porte ce nom.</p>}
      <div className="wheel" onPointerDown={(event) => {
        cancelAnimationFrame(live.current.frame)
        live.current.drag = { x: event.clientX, turn: live.current.turn, moved: false }
      }} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
        <div className="drum">
          {slots(turn, shown.length, 4).map(({ position, index }) => {
            const meme = shown[index]
            const angle = (position - turn) * STEP
            return (
              <button type="button" key={position} className="picture" tabIndex={-1} aria-pressed={meme.id === picked?.id}
                style={{ transform: `rotateY(${angle}deg) translateZ(var(--radius))`, filter: `brightness(${1 - Math.abs(angle) / 190})` }}
                onClick={() => spinTo(position, 350)}>
                <img src={meme.url} alt={meme.name} draggable="false" />
              </button>
            )
          })}
        </div>
      </div>
      <p className="wheel-name" aria-live="polite">{picked?.name}</p>
    </section>
  )
}
