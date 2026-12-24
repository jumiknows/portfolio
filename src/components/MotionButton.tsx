import { useSyncExternalStore } from 'react'
import { isPaused, onPause, setPaused } from '../lib/motion'

/* Only shown while the live scene is running. The stills don't move. */
export function MotionButton({ className = '' }: { className?: string }) {
  const paused = useSyncExternalStore(onPause, isPaused, () => false)
  return (
    <button className={`needs-scene ${className}`} type="button" onClick={() => setPaused(!paused)}>
      <span>{paused ? 'Play motion' : 'Pause motion'}</span>
    </button>
  )
}
