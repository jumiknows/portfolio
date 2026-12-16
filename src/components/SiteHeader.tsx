import { useEffect, useRef, useState } from 'react'
import { links } from '../content'
import { air } from '../lib/air'
import { onDescent } from '../lib/descent'
import { MotionButton } from './MotionButton'

const sections = [
  { id: 'flight', label: 'Flight' },
  { id: 'work', label: 'Work' },
  { id: 'projects', label: 'Projects' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
] as const

export function SiteHeader() {
  const height = useRef<HTMLSpanElement>(null)
  const cold = useRef<HTMLSpanElement>(null)
  const [sound, setSound] = useState(false)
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

  async function toggleSound() {
    const { startSound, stopSound } = await import('../lib/sound')
    if (sound) stopSound()
    else startSound()
    setSound(!sound)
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
        <button type="button" onClick={toggleSound}>{sound ? 'Mute sound' : 'Play sound'}</button>
        <MotionButton />
      </div>
    </header>
  )
}
