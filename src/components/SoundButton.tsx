import { useSyncExternalStore } from 'react'
import { isSoundOn, onSound, toggleSound } from '../lib/soundSwitch'

export function SoundButton({ className = '' }: { className?: string }) {
  const on = useSyncExternalStore(onSound, isSoundOn, () => false)
  return (
    <button className={`sound ${className}`} type="button" onClick={() => { void toggleSound() }}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-5v16l-5-5H3z" /><path d={on ? 'M15.5 8.5a5 5 0 0 1 0 7M18 5.5a9 9 0 0 1 0 13' : 'M16 9l6 6M22 9l-6 6'} /></svg>
      <span>{on ? 'Mute sound' : 'Play sound'}</span>
    </button>
  )
}
