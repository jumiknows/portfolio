import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { Names } from './Names'

/* `tall` is the height of the picture at 728 wide. Every picture in a row has the same one. */
export interface Project { id: string; name: string; line: string; tech: string; tall: number; panel: ReactNode }

/* Pictures you can take in at a glance. The first is the biggest, the next two are half a row each, and
   the rest go three to a row. A project opens under the row its picture is in.
   Phones get a list, and the project opens under the one you tapped. Each project has its own
   link, and "find in page" opens the project that holds the match. */
export function ProjectBrowser({ projects }: { projects: readonly Project[] }) {
  const [open, setOpen] = useState<string | null>(null)
  const panels = useRef(new Map<string, HTMLDivElement>())

  const show = useCallback((id: string, scroll: boolean) => {
    setOpen(id)
    if (scroll) requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView())
  }, [])

  useEffect(() => {
    const followLink = () => {
      const id = window.location.hash.slice(1)
      if (projects.some((project) => project.id === id)) show(id, true)
    }
    followLink()
    window.addEventListener('hashchange', followLink)
    return () => window.removeEventListener('hashchange', followLink)
  }, [projects, show])

  // React only knows hidden as on or off, so "until-found" is set by hand
  useLayoutEffect(() => {
    const cleanups: (() => void)[] = []
    for (const [id, panel] of panels.current) {
      if (id === open) panel.removeAttribute('hidden')
      else panel.setAttribute('hidden', 'until-found')
      const found = () => show(id, false)
      panel.addEventListener('beforematch', found)
      cleanups.push(() => panel.removeEventListener('beforematch', found))
    }
    return () => cleanups.forEach((clean) => clean())
  }, [open, show])

  function press(id: string) {
    const card = document.getElementById(id)!
    const before = card.getBoundingClientRect().top
    flushSync(() => setOpen(id === open ? null : id))
    // Closing a project above this one would pull the picture away from under the mouse.
    // A half-pixel scroll left Safari 27 shaking the page by one pixel for good. So: whole pixels,
    // and any half pixel or more always moves the page, which also resets Safari's own correction.
    const shift = card.getBoundingClientRect().top - before
    const step = Math.sign(shift) * Math.round(Math.abs(shift))
    if (step) window.scrollTo({ top: Math.round(window.scrollY) + step, behavior: 'instant' })
    if (id !== open) window.history.replaceState(null, '', `#${id}`)
  }

  return (
    <div className="browser">
      {projects.map(({ id, name, line, tech, tall, panel }) => (
        <div className="project" key={id}>
          <div className="card" id={id}>
            <img src={`./projects/${id}.webp`} alt="" width="728" height={tall} loading="lazy" decoding="async" />
            <h3><button type="button" aria-expanded={id === open} aria-controls={`${id}-panel`} onClick={() => press(id)}><span>{name}</span></button></h3>
            <p>{line}</p>
            <p className="tech"><Names>{tech}</Names></p>
          </div>
          <div
            className="panel" id={`${id}-panel`} data-open={id === open} role="region" aria-label={name}
            ref={(element) => { if (element) panels.current.set(id, element); else panels.current.delete(id) }}
          >
            <div className="panel-body">{panel}</div>
          </div>
        </div>
      ))}
    </div>
  )
}
