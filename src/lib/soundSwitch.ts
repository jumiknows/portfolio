import { calm } from './descent'

/* One switch for every sound button on the page. */
const key = 'sound'
const listeners = new Set<() => void>()
let on = false
let startByItself = true

// Remembered, so someone who mutes the page only does it once
const mutedBefore = () => { try { return localStorage.getItem(key) === 'off' } catch { return false } }
// Null when the download fails or the visitor leaves first. The page just stays quiet.
const load = () => import('./sound').catch(() => null)

function set(next: boolean) {
  on = next
  for (const listener of listeners) listener()
}

export const isSoundOn = () => on
export function onSound(listener: () => void): () => void {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

export async function toggleSound(): Promise<void> {
  startByItself = false
  const player = await load()
  if (!player) return
  const next = on ? (player.stopSound(), false) : player.startSound()
  try { localStorage.setItem(key, on ? 'off' : 'on') } catch { /* Still works for this visit */ }
  set(next)
}

/* Sound is on by default. Browsers keep a page silent until the first click, so it starts there.
   It doesn't start for the keyboard, where it would talk over a screen reader, or for a link that
   leaves the page, because nobody wants wind noise while they open a resume. */
export function soundOnFirstClick(): () => void {
  if (calm() || mutedBefore()) return () => {}
  let player: Awaited<ReturnType<typeof load>> | null = null
  const fetchPlayer = () => { void load().then((module) => { player = module }) }
  const begin = (event: MouseEvent) => {
    const fromKeyboard = event.detail === 0
    const elsewhere = (event.target as Element | null)?.closest?.('.sound, a[href]:not([href^="#"])')
    if (!startByItself || !player || fromKeyboard || elsewhere) return
    startByItself = false
    set(player.startSound())
  }
  if (document.readyState === 'complete') fetchPlayer()
  else window.addEventListener('load', fetchPlayer, { once: true })
  // Capture runs before the page's own buttons, so popping the balloon first still makes a pop
  window.addEventListener('click', begin, true)
  return () => {
    window.removeEventListener('load', fetchPlayer)
    window.removeEventListener('click', begin, true)
  }
}
