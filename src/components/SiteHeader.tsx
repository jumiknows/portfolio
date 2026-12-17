import { useEffect, useRef, useState } from 'react'
import { links } from '../content'
import { air } from '../lib/air'
import { calm, onDescent } from '../lib/descent'
import { MotionButton } from './MotionButton'

const sections = [
  { id: 'work', label: 'Work' },
  { id: 'flight', label: 'Flight' },
  { id: 'projects', label: 'Projects' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
] as const

// Remembered, so someone who mutes the page only does it once
const soundKey = 'sound'
const mutedBefore = () => { try { return localStorage.getItem(soundKey) === 'off' } catch { return false } }
// Null when the download fails or the visitor leaves first. The page just stays quiet.
const loadSound = () => import('../lib/sound').catch(() => null)

export function SiteHeader() {
  const height = useRef<HTMLSpanElement>(null)
  const cold = useRef<HTMLSpanElement>(null)
  const [sound, setSound] = useState(false)
  const soundButton = useRef<HTMLButtonElement>(null)
  const startByItself = useRef(true)
  const [here, setHere] = useState<string | null>(null)

  useEffect(() => onDescent(({ km }) => {
    if (height.current) height.current.textContent = `${km.toFixed(1)} km`
    if (cold.current) cold.current.textContent = `${Math.round(air(km).celsius)} °C`.replace('-', '−')
  }), [])

  // Mark the section that crosses the middle of the screen
  useEffect(() => {
    const watch = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) setHere(entry.target.id)
        else setHere((now) => (now === entry.target.id ? null : now))
      }
    }, { rootMargin: '-50% 0px -50% 0px' })
    for (const { id } of sections) {
      const element = document.getElementById(id)
      if (element) watch.observe(element)
    }
    return () => watch.disconnect()
  }, [])

  /* Sound is on by default. Browsers keep a page silent until the first click, so it starts there.
     It doesn't start for the keyboard, where it would talk over a screen reader, or on phones,
     where there's no room to keep the Mute button in view. */
  useEffect(() => {
    if (calm() || mutedBefore()) return
    let player: Awaited<ReturnType<typeof loadSound>> | null = null
    const load = () => { void loadSound().then((module) => { player = module }) }
    const begin = (event: MouseEvent) => {
      const button = soundButton.current
      const fromKeyboard = event.detail === 0
      if (!startByItself.current || !player || !button?.offsetParent || fromKeyboard || button.contains(event.target as Node)) return
      startByItself.current = false
      setSound(player.startSound())
    }
    if (document.readyState === 'complete') load()
    else window.addEventListener('load', load, { once: true })
    // Capture runs before the page's own buttons, so popping the balloon first still makes a pop
    window.addEventListener('click', begin, true)
    return () => {
      window.removeEventListener('load', load)
      window.removeEventListener('click', begin, true)
    }
  }, [])

  async function toggleSound() {
    startByItself.current = false
    const player = await loadSound()
    if (!player) return
    if (sound) player.stopSound()
    setSound(sound ? false : player.startSound())
    try { localStorage.setItem(soundKey, sound ? 'off' : 'on') } catch { /* Still works for this visit */ }
  }

  return (
    <header className="site-header">
      <a className="brand" href="#top" translate="no">Ernest Wong</a>
      <span className="readout" aria-hidden="true"><span ref={height}>30.0&nbsp;km</span><span ref={cold}>−47&nbsp;°C</span></span>
      <nav aria-label="Main">
        {sections.map(({ id, label }) => <a key={id} href={`#${id}`} aria-current={here === id ? 'true' : undefined}>{label}</a>)}
        <a href={links.resume}>Resume</a>
      </nav>
      <div className="switches">
        <button type="button" ref={soundButton} onClick={toggleSound}>{sound ? 'Mute sound' : 'Play sound'}</button>
        <MotionButton />
      </div>
    </header>
  )
}
