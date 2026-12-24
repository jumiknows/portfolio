import { useEffect, useRef, useState } from 'react'
import { altitude, calm, isReading, onCue, onDescent, type View } from '../lib/descent'
import { isPaused } from '../lib/motion'
import { Pace } from '../lib/pace'
import { nearestStop, ride } from '../lib/ride'
import type { Flight, Quality } from '../scene/flight'

/* The falling payload behind the page. Real-time WebGL where the device can manage it,
   otherwise five stills rendered by the same scene. */

const stills = ['hero', 'high', 'mid', 'low', 'sea'] as const
const stillFor = (km: number) => (km > 28.5 ? 0 : km > 13 ? 1 : km > 4 ? 2 : km > 0.7 ? 3 : 4)

interface Frame { focus: number; lift: number; size: number; tilt: number }
const wide: Record<View, Frame> = {
  hero: { focus: 0.81, lift: -0.66, size: 0.88, tilt: 6.5 },
  sheet: { focus: 0.835, lift: -0.3, size: 0.86, tilt: 0 },
  open: { focus: 0.72, lift: -0.42, size: 1.06, tilt: 0 },
  sea: { focus: 0.74, lift: -0.42, size: 1.02, tilt: 0 },
  ride: { focus: 0.56, lift: -0.42, size: 1.06, tilt: 0 },
}
const narrow: Record<View, Frame> = {
  hero: { focus: 0.78, lift: 0.16, size: 0.46, tilt: 0 },
  sheet: { focus: 0.5, lift: -0.5, size: 0.62, tilt: 0 },
  open: { focus: 0.5, lift: -0.74, size: 0.6, tilt: 0 },
  sea: { focus: 0.6, lift: -0.2, size: 0.52, tilt: 0 },
  ride: { focus: 0.5, lift: -0.74, size: 0.6, tilt: 0 },
}

/* Paused, the page shows one picture for each stop. 2 km is inside a cloud, so that one looks at it from above. */
const pausedAt = (km: number) => { const stop = nearestStop(km); return stop === 2 ? 2.65 : Math.max(stop, 0.05) }

// ?scene=high or ?scene=low skips the device checks, for testing
const forcedQuality = () => new URLSearchParams(window.location.search).get('scene')

function chooseQuality(): Quality | null {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
  if (calm() || connection?.saveData) return null
  const gl = document.createElement('canvas').getContext('webgl2')
  if (!gl) return null
  const info = gl.getExtension('WEBGL_debug_renderer_info')
  const gpu = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER))
  gl.getExtension('WEBGL_lose_context')?.loseContext()
  const forced = forcedQuality()
  if (forced === 'high' || forced === 'low') return forced
  // Without a GPU the processor draws every pixel, which is far too slow to scroll
  if (/swiftshader|llvmpipe|software|basic render/i.test(gpu)) return null
  return window.matchMedia('(max-width: 62rem), (pointer: coarse)').matches || navigator.hardwareConcurrency <= 4 ? 'low' : 'high'
}

export function Descent() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [live, setLive] = useState(false)
  const [stillsDone, setStillsDone] = useState(false)
  const [still, setStill] = useState(0)
  const [seen, setSeen] = useState<number[]>([0])

  useEffect(() => onDescent(({ km }) => {
    const next = stillFor(km)
    setStill(next)
    setSeen((list) => (list.includes(next) ? list : [...list, next]))
  }), [])

  useEffect(() => {
    const quality = chooseQuality()
    const surface = canvas.current
    if (!quality || !surface) return
    let flight: Flight | null = null
    let frame = 0
    let stopped = false
    const cleanups: (() => void)[] = []

    const begin = async () => {
      const { createFlight } = await import('../scene/flight')
      flight = await createFlight(surface, './scene/', quality)
      if (stopped) { flight.dispose(); return }
      // Safari calls every graphics card "Apple GPU", so the only way to know is to draw a frame
      if (!forcedQuality() && flight.cost() > 150) { stop(); return }
      run(flight)
      setLive(true)
      document.body.classList.add('scene-live')
    }

    const run = (scene: Flight) => {
      let last = performance.now()
      let view: View = 'hero'
      let scrolled = last
      let drawn = ''
      let odd = false
      let pace = new Pace()
      let sharpness = 1
      let nap = 0
      let touched = 0
      const small = window.matchMedia('(max-width: 62rem)')
      const tall = window.matchMedia('(max-width: 62rem) and (orientation: portrait)')
      const aim = () => scene.set((tall.matches ? narrow : wide)[view])

      cleanups.push(onDescent((descent) => {
        view = descent.view
        scene.set({ km: descent.km })
        aim()
        if (ride.look) { if (ride.rising) scene.reset(); else scene.pop() }
        else if (descent.km < 29.6) scene.pop()
        else if (descent.km > 29.97) scene.reset()
      }))
      cleanups.push(onCue((name) => {
        touched += 1
        if (name === 'pop') scene.pop()
        if (name === 'purr') {
          scene.stitchAwake(false)
          window.clearTimeout(nap)
          nap = window.setTimeout(() => { touched += 1; scene.stitchAwake(true) }, 6000)
        }
      }))

      // Where the sheets of text end, so the scene isn't drawn behind them
      const sheet = document.querySelector('.sheet')
      const measureSheet = () => Math.max(0, Math.floor(sheet?.getBoundingClientRect().right ?? 0) - 2)
      let edge = measureSheet()

      let y = window.scrollY
      const onScroll = () => {
        scene.push(Math.max(-1.4, Math.min(1.4, (window.scrollY - y) / 130)))
        y = window.scrollY
        scrolled = performance.now()
      }
      const open = (target: EventTarget | null) => {
        const element = target as Element | null
        return Boolean(element?.closest?.('.ride-sky')) || !element?.closest?.('a, button, dialog, .sheet, header')
      }
      const onMove = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse') return
        if (!ride.look) scene.look((event.clientX / window.innerWidth) * 2 - 1, 1 - (event.clientY / window.innerHeight) * 2)
        document.body.classList.toggle('can-touch', open(event.target) && scene.hit(event.clientX, event.clientY) !== null)
      }
      const onClick = (event: MouseEvent) => {
        if (!open(event.target)) return
        const target = scene.hit(event.clientX, event.clientY)
        if (target) window.dispatchEvent(new CustomEvent('cue', { detail: target === 'stitch' ? 'purr' : 'pop' }))
      }
      const onResize = () => { scene.resize(); edge = measureSheet(); drawn = ''; aim() }
      window.addEventListener('scroll', onScroll, { passive: true })
      window.addEventListener('pointermove', onMove, { passive: true })
      window.addEventListener('click', onClick)
      window.addEventListener('resize', onResize)
      cleanups.push(() => {
        window.removeEventListener('scroll', onScroll)
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('click', onClick)
        window.removeEventListener('resize', onResize)
        window.clearTimeout(nap)
      })

      scene.set({ km: altitude() })
      aim()
      scene.jump()
      const loop = (time: number) => {
        frame = requestAnimationFrame(loop)
        const gap = time - last
        last = time
        if (document.hidden) return
        scene.ride(ride.look)
        const riding = ride.look !== null
        const reading = !riding && isReading(small.matches ? 0 : window.innerHeight / 2)
        const covered = reading && small.matches
        // While paused nothing moves by itself. A ride still goes wherever you steer it, and the page cuts
        // from one picture to the next instead of sliding past.
        const paused = isPaused()
        const spot = ride.look ? [altitude(), ride.look.turn, ride.look.pitch, ride.rising] : [pausedAt(altitude()), view, reading]
        const picture = paused ? [...spot, touched].join() : 'moving'
        // Beside the text, half the frames are plenty once scrolling stops
        odd = !odd
        const skip = paused ? picture === drawn : reading && odd && time - scrolled > 1000
        if (paused && !skip) {
          if (!riding) scene.set({ km: pausedAt(altitude()) })
          scene.jump()
        } else if (!paused && drawn !== picture) scene.set({ km: altitude() })
        scene.crop(reading && !covered ? edge : 0)
        scene.frame(paused ? 0 : Math.min(gap, 100) / 1000, !covered && !skip)
        if (!skip) drawn = covered ? '' : picture
        // Only the whole view in motion says how fast this device is
        if (reading || paused || forcedQuality()) return
        const next = pace.next(gap)
        if (next === 'stop') {
          // Browsers also slow down pages in covered windows. If one frame is still quick, the device is fine.
          sharpness = 1
          scene.scale(1)
          if (scene.cost() > 60) stop()
          else pace = new Pace()
        } else if (next !== null) {
          // Some devices hold every page at 30 frames to save battery. A blurrier picture wouldn't help there.
          if (next < sharpness && scene.cost() < 12) { pace.settle(); return }
          sharpness = next
          scene.scale(next)
        }
      }
      frame = requestAnimationFrame(loop)
    }

    const stop = () => {
      stopped = true
      cancelAnimationFrame(frame)
      cleanups.splice(0).forEach((clean) => clean())
      flight?.dispose()
      flight = null
      setLive(false)
      setStillsDone(false)
      document.body.classList.remove('scene-live')
    }

    // The browser can take the GPU away, for example after sleep. Go back to stills.
    surface.addEventListener('webglcontextlost', stop)

    const wait = () => { if (!stopped) void begin().catch(stop) }
    // Text and the first still come first. The scene loads once the page has settled.
    if (document.readyState === 'complete') window.setTimeout(wait, 200)
    else window.addEventListener('load', () => window.setTimeout(wait, 200), { once: true })
    return stop
  }, [])

  return (
    <div className="descent" aria-hidden="true">
      {!stillsDone && stills.map((name, i) => seen.includes(i) && (
        <picture key={name} className={i === still ? 'is-shown' : undefined}>
          <source media="(max-width: 62rem) and (orientation: portrait)" srcSet={`./scene/still-${name}-tall.webp`} />
          <img src={`./scene/still-${name}.webp`} width="1600" height="1000" alt="" fetchPriority={i === 0 ? 'high' : undefined} />
        </picture>
      ))}
      {/* Once the scene has faded in, the stills behind it are only extra work */}
      <canvas ref={canvas} className={live ? 'is-live' : undefined} onTransitionEnd={() => setStillsDone(live)} />
    </div>
  )
}
