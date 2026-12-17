import { air } from './air'
import { altitude, onCue } from './descent'
import { ride } from './ride'

/* All sound is synthesized. Wind follows air density, so 30 km is only a whisper. */
let stop: (() => void) | null = null

/* Phone speakers can't play low notes, so on a phone everything is higher and louder. */
const onPhone = () => window.matchMedia('(pointer: coarse)').matches

function noise(context: AudioContext): AudioBuffer {
  const buffer = context.createBuffer(1, context.sampleRate * 4, context.sampleRate)
  const data = buffer.getChannelData(0)
  let brown = 0
  for (let i = 0; i < data.length; i += 1) {
    brown = (brown + (Math.random() * 2 - 1) * 0.02) / 1.02
    data[i] = brown * 3.5
  }
  return buffer
}

/* Returns whether sound is playing. Some browsers have no audio at all. */
export function startSound(): boolean {
  if (stop) return true
  let context: AudioContext
  try { context = new AudioContext() } catch { return false }
  // Firefox reports an error when a player closes before it has finished waking up. Muting quickly does that.
  const quietly = (change: Promise<void>) => { change.catch(() => {}) }
  // iPhones can hand back a paused player even inside a tap
  quietly(context.resume())
  const phone = onPhone()
  const master = context.createGain()
  master.gain.value = 0.5
  master.connect(context.destination)
  const buffer = noise(context)

  const wind = context.createBufferSource()
  wind.buffer = buffer
  wind.loop = true
  const band = context.createBiquadFilter()
  band.type = 'bandpass'
  band.Q.value = 0.6
  const windGain = context.createGain()
  windGain.gain.value = 0
  wind.connect(band).connect(windGain).connect(master)
  wind.start()

  let scroll = window.scrollY
  let height = altitude()
  const timer = window.setInterval(() => {
    const density = air(altitude()).hpa / 1013
    // Scrolling makes wind, and so does falling with Stitch
    const drop = ride.look ? Math.min(0.6, Math.abs(altitude() - height) * 6) : 0
    const speed = Math.min(1, Math.abs(window.scrollY - scroll) / 500 + drop)
    scroll = window.scrollY
    height = altitude()
    windGain.gain.setTargetAtTime((phone ? 1.8 + 3.3 * density ** 0.6 : 0.12 + 0.9 * density ** 0.6) * (0.35 + speed), context.currentTime, 0.4)
    band.frequency.setTargetAtTime((phone ? 2.2 : 1) * (260 + 500 * speed + 240 * density), context.currentTime, 0.5)
  }, 160)

  const pop = () => {
    const source = context.createBufferSource()
    source.buffer = buffer
    source.playbackRate.value = 9
    const gain = context.createGain()
    gain.gain.setValueAtTime(1.6, context.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.22)
    source.connect(gain).connect(master)
    source.start()
    source.stop(context.currentTime + 0.25)
  }

  const purr = () => {
    const source = context.createBufferSource()
    source.buffer = buffer
    const low = context.createBiquadFilter()
    low.type = 'lowpass'
    low.frequency.value = phone ? 600 : 170
    const flutter = context.createGain()
    flutter.gain.value = 0.5
    const beat = context.createOscillator()
    beat.frequency.value = 25
    const depth = context.createGain()
    depth.gain.value = 0.5
    beat.connect(depth).connect(flutter.gain)
    const gain = context.createGain()
    const now = context.currentTime
    gain.gain.setValueAtTime(0, now)
    for (let i = 0; i < 3; i += 1) {
      gain.gain.linearRampToValueAtTime(2.2, now + i * 1.1 + 0.35)
      gain.gain.linearRampToValueAtTime(0.5, now + i * 1.1 + 1.05)
    }
    gain.gain.linearRampToValueAtTime(0, now + 3.5)
    source.connect(low).connect(flutter).connect(gain).connect(master)
    source.start()
    beat.start()
    source.stop(now + 3.6)
    beat.stop(now + 3.6)
  }
  // Never play from a tab nobody is looking at
  const onHide = () => { quietly(document.hidden ? context.suspend() : context.resume()) }
  document.addEventListener('visibilitychange', onHide)

  const unhook = onCue((name) => { if (name === 'pop') pop(); if (name === 'purr') purr() })

  stop = () => {
    window.clearInterval(timer)
    unhook()
    document.removeEventListener('visibilitychange', onHide)
    quietly(context.close())
    stop = null
  }
  return true
}

export const stopSound = () => stop?.()
