import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { climbNotes, fallNotes, links } from '../content'
import { air } from '../lib/air'
import { cue, holdAltitude, onCue } from '../lib/descent'
import { isPaused } from '../lib/motion'
import { flightHeight, progressAt, ride, ridePace } from '../lib/ride'
import { MotionButton } from './MotionButton'
import { SoundButton } from './SoundButton'
import { Strip } from './Strip'

const notes = [...climbNotes, ...fallNotes]
const views = { Stitch: { turn: 0, pitch: -24 }, 'Look up': { turn: 0, pitch: 46 }, 'Look down': { turn: 0, pitch: -66 } }
const launch = { turn: 0, pitch: -14 }
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value))

function look(turn: number, pitch: number) {
  const now = ride.look ?? views.Stitch
  ride.look = { turn: now.turn + turn, pitch: clamp(now.pitch + pitch, -70, 50) }
}

/* The whole flight, filmed from the box: up on the balloon, pop, and down on the parachute.
   The page waits underneath and comes back where you left it. */
export function Ride() {
  const dialog = useRef<HTMLDialogElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const readout = useRef<HTMLParagraphElement>(null)
  const progress = useRef(-1)
  const opener = useRef<Element | null>(null)
  const drag = useRef<{ x: number; y: number } | null>(null)
  const [open, setOpen] = useState(false)
  const [note, setNote] = useState(0)
  const [landed, setLanded] = useState(false)

  useEffect(() => {
    const begin = () => {
      if (!document.body.classList.contains('scene-live')) return
      opener.current = document.activeElement
      progress.current = -1
      ride.look = { ...launch }
      setNote(0)
      setLanded(false)
      setOpen(true)
    }
    window.addEventListener('ride', begin)
    return () => window.removeEventListener('ride', begin)
  }, [])

  useEffect(() => {
    const box = dialog.current
    if (!open || !box) return
    box.showModal()
    heading.current?.focus({ preventScroll: true })
    document.body.classList.add('riding')
    let frame = 0
    let last = performance.now()
    let rising = true
    const fly = (time: number) => {
      frame = requestAnimationFrame(fly)
      const gap = Math.min(100, time - last) / 1000
      last = time
      // The scene can be taken away mid-fall, for example when a laptop runs out of graphics memory
      if (!document.body.classList.contains('scene-live')) { box.close(); return }
      if (!isPaused() && !document.hidden) progress.current = Math.min(1, progress.current + gap * ridePace(progress.current))
      const km = flightHeight(progress.current)
      ride.rising = progress.current < 0
      if (rising && !ride.rising) cue('pop')
      rising = ride.rising
      holdAltitude(km)
      const { celsius, hpa } = air(km)
      const words = [`${km.toFixed(1)} km`, `${Math.round(celsius)} °C`.replace('-', '−'), `${Math.max(1, Math.round(hpa / 10.1325))}% air pressure`]
      words.forEach((word, i) => { const span = readout.current?.children[i]; if (span) span.textContent = word })
      setNote(rising ? climbNotes.findLastIndex((item) => km >= item.km) : climbNotes.length + fallNotes.findLastIndex((item) => km <= item.km))
      setLanded(progress.current >= 1)
    }
    frame = requestAnimationFrame(fly)

    // Pop the balloon early and the fall starts from wherever you are
    const unhook = onCue((name) => {
      if (name !== 'pop' || progress.current >= 0) return
      progress.current = -progress.current
      rising = false
    })
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      progress.current = clamp(progress.current + event.deltaY * 0.0004, -1, 1)
    }
    const onKey = (event: KeyboardEvent) => {
      const moves: Record<string, () => void> = {
        ArrowDown: () => { progress.current = clamp(progress.current + 0.04, -1, 1) },
        ArrowUp: () => { progress.current = clamp(progress.current - 0.04, -1, 1) },
        ArrowLeft: () => look(-20, 0),
        ArrowRight: () => look(20, 0),
      }
      if (!moves[event.key]) return
      event.preventDefault()
      moves[event.key]()
    }
    box.addEventListener('wheel', onWheel, { passive: false })
    box.addEventListener('keydown', onKey)
    return () => {
      cancelAnimationFrame(frame)
      unhook()
      box.removeEventListener('wheel', onWheel)
      box.removeEventListener('keydown', onKey)
      ride.look = null
      holdAltitude(null)
      document.body.classList.remove('riding')
      // The page was hidden when the dialog closed, so the browser couldn't give focus back itself
      if (opener.current instanceof HTMLElement) opener.current.focus({ preventScroll: true })
    }
  }, [open])

  // 30 km puts the balloon back for a moment, so you get to see it pop
  const go = (km: number) => { progress.current = km === 30 ? -0.04 : progressAt(km) }
  const onMove = (event: PointerEvent) => {
    if (!drag.current) return
    look((drag.current.x - event.clientX) * 0.35, (event.clientY - drag.current.y) * 0.3)
    drag.current = { x: event.clientX, y: event.clientY }
  }

  const { title, text } = notes[note]
  return (
    <dialog className="ride" ref={dialog} aria-labelledby="ride-title" onClose={() => setOpen(false)}>
      {open && (
        <>
          {/* Dragging is a shortcut. The buttons and arrow keys do the same. */}
          <div className="ride-sky"
            onPointerDown={(event) => { drag.current = { x: event.clientX, y: event.clientY }; event.currentTarget.setPointerCapture(event.pointerId) }}
            onPointerMove={onMove}
            onPointerUp={() => { drag.current = null }}
            onPointerCancel={() => { drag.current = null }} />
          <div className="ride-top">
            <h2 id="ride-title" ref={heading} tabIndex={-1}>Riding with Stitch</h2>
            <p className="ride-readout" ref={readout}><span /><span /><span /></p>
          </div>
          <div className="ride-close">
            <SoundButton className="button" />
            <button className="button" type="button" onClick={() => dialog.current?.close()}>Get off</button>
          </div>
          <Strip onGo={go} />
          <div className="ride-foot">
            <div role="status">
              <p className="tape"><span>{title}</span></p>
              <p className="tape tape-small"><span>{text}</span></p>
            </div>
            {landed ? (
              <div className="actions">
                <a className="button button-main" href={`mailto:${links.email}`}>Email Ernest</a>
                <a className="button" href={links.resume}>Resume (PDF)</a>
                <button className="button" type="button" onClick={() => { progress.current = -1 }}>Fly again</button>
              </div>
            ) : (
              <div className="actions">
                {Object.entries(views).map(([name, view]) => <button className="button" type="button" key={name} onClick={() => { ride.look = { ...view } }}>{name}</button>)}
                <MotionButton className="button" />
              </div>
            )}
          </div>
        </>
      )}
    </dialog>
  )
}
