/* "Pause motion" is remembered, so people who need it only ask once. */
const key = 'pause-motion'
const listeners = new Set<() => void>()
let paused = false

try { paused = typeof localStorage !== 'undefined' && localStorage.getItem(key) === 'yes' } catch { /* Storage can be blocked */ }

export const isPaused = () => paused
export function setPaused(next: boolean): void {
  paused = next
  try { localStorage.setItem(key, next ? 'yes' : 'no') } catch { /* Still works for this visit */ }
  for (const listener of listeners) listener()
}
export function onPause(listener: () => void): () => void {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}
