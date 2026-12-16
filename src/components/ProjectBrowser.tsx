import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

export interface Project { id: string; tab: string; panel: ReactNode }

const isWide = () => window.matchMedia('(min-width: 62.0625rem)').matches

/* One list of projects, two layouts. Wide screens line the headings up as a row of tabs.
   Phones stack them as an accordion. Each project has its own link, and "find in page"
   opens the project that holds the match. */
export function ProjectBrowser({ projects }: { projects: readonly Project[] }) {
  const [open, setOpen] = useState<string | null>(projects[0].id)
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
  useEffect(() => {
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
    if (id === open) {
      if (!isWide()) setOpen(null)
      return
    }
    setOpen(id)
    window.history.replaceState(null, '', `#${id}`)
    // Closing a long panel above can pull this one off the screen
    if (!isWide()) requestAnimationFrame(() => {
      const heading = document.getElementById(id)
      if (heading && heading.getBoundingClientRect().top < 60) heading.scrollIntoView()
    })
  }

  return (
    <div className="browser">
      {projects.map(({ id, tab, panel }) => (
        <div className="project" key={id}>
          <h3 id={id}>
            <button type="button" aria-expanded={id === open} aria-controls={`${id}-panel`} onClick={() => press(id)}>{tab}</button>
          </h3>
          <div
            className="panel" id={`${id}-panel`} data-open={id === open} role="region" aria-labelledby={id}
            ref={(element) => { if (element) panels.current.set(id, element); else panels.current.delete(id) }}
          >
            <div className="panel-body">{panel}</div>
          </div>
        </div>
      ))}
    </div>
  )
}
