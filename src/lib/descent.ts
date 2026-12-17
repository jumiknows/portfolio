/* One altitude for the whole page. Sections carry data-km, and scrolling moves between them. */

export type View = 'hero' | 'sheet' | 'open' | 'sea' | 'ride'
export interface Descent { km: number; view: View }
type Listener = (descent: Descent) => void

const listeners = new Set<Listener>()
let marks: { top: number; km: number; view: View }[] = []
let current: Descent = { km: 30, view: 'hero' }
let frame = 0
let started = false
let held: number | null = null

export const altitude = () => current.km

function measure() {
  marks = [...document.querySelectorAll<HTMLElement>('[data-km]')]
    .map((element) => ({ top: element.getBoundingClientRect().top + window.scrollY, km: Number(element.dataset.km), view: element.dataset.view as View }))
    .toSorted((a, b) => a.top - b.top)
}

function update() {
  frame = 0
  if (held !== null || !marks.length) return
  const end = document.documentElement.scrollHeight - window.innerHeight
  // Read the altitude at the middle of the screen, except that the page must start at 30 km and end at 0
  const at = window.scrollY + window.innerHeight * 0.5 * Math.min(1, window.scrollY / window.innerHeight)
  const last = marks.length - 1
  let i = 0
  while (i < last && at >= marks[i + 1].top) i += 1
  const from = marks[i]
  const to = i < last ? marks[i + 1] : { top: end + window.innerHeight * 0.5, km: 0, view: from.view }
  const t = Math.min(1, Math.max(0, (at - from.top) / Math.max(1, to.top - from.top)))
  current = { km: from.km + (to.km - from.km) * t, view: from.view }
  for (const listener of listeners) listener(current)
}

/* True when text covers the view, with no gap between sheets on the screen or within `room` pixels of it */
export function isReading(room: number): boolean {
  const top = window.scrollY - room
  const bottom = window.scrollY + window.innerHeight + room
  return marks.length > 0 && marks.every((mark, i) => mark.view === 'sheet' || mark.top >= bottom || (marks[i + 1]?.top ?? Infinity) <= top)
}

/* Riding with Stitch sets the height itself. Null hands it back to the page. */
export function holdAltitude(km: number | null): void {
  held = km
  if (km === null) { schedule(); return }
  current = { km, view: 'ride' }
  for (const listener of listeners) listener(current)
}

const schedule = () => { if (!frame) frame = requestAnimationFrame(update) }

function start() {
  started = true
  measure()
  const sizes = new ResizeObserver(() => { measure(); schedule() })
  sizes.observe(document.body)
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule)
  schedule()
}

export function onDescent(listener: Listener): () => void {
  listeners.add(listener)
  if (!started) start()
  else listener(current)
  return () => { listeners.delete(listener) }
}

export const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* Small events shared between the page and the 3D scene. */
export type Cue = 'pop' | 'purr'
export const cue = (name: Cue) => window.dispatchEvent(new CustomEvent<Cue>('cue', { detail: name }))
export function onCue(listener: (name: Cue) => void): () => void {
  const handle = (event: Event) => listener((event as CustomEvent<Cue>).detail)
  window.addEventListener('cue', handle)
  return () => window.removeEventListener('cue', handle)
}
