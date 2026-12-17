import { useEffect, useRef, useState } from 'react'
import { altitude, calm, onCue, onDescent, type View } from '../lib/descent'
import { isPaused } from '../lib/motion'
import { Pace } from '../lib/pace'
import { ride } from '../lib/ride'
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
  hero: { focus: 0.78, lift: 0.04, size: 0.27, tilt: 0 },
  sheet: { focus: 0.5, lift: -0.5, size: 0.62, tilt: 0 },
  open: { focus: 0.5, lift: -0.74, size: 0.6, tilt: 0 },
  sea: { focus: 0.62, lift: -0.7, size: 0.5, tilt: 0 },
  ride: { focus: 0.5, lift: -0.74, size: 0.6, tilt: 0 },
}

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
      let covered = false
      let pace = new Pace()
      let nap = 0
      const small = window.matchMedia('(max-width: 62rem)')
      const aim = () => scene.set((small.matches ? narrow : wide)[view])

      cleanups.push(onDescent((descent) => {
        view = descent.view
        scene.set({ km: descent.km })
        aim()
        if (ride.look) { if (ride.rising) scene.reset(); else scene.pop() }
        else if (descent.km < 29.6) scene.pop()
        else if (descent.km > 29.97) scene.reset()
      }))
      cleanups.push(onCue((name) => {
        if (name === 'pop') scene.pop()
        if (name === 'purr') {
          scene.stitchAwake(false)
          window.clearTimeout(nap)
          nap = window.setTimeout(() => scene.stitchAwake(true), 6000)
        }
      }))

      // On phones the sheets cover the whole screen, so only draw when there is a gap to see
      const gaps = new Set<Element>()
      const watch = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) gaps.add(entry.target)
          else gaps.delete(entry.target)
        }
        covered = small.matches && gaps.size === 0
      })
      document.querySelectorAll('[data-view]:not([data-view="sheet"])').forEach((element) => watch.observe(element))
      cleanups.push(() => watch.disconnect())

      let y = window.scrollY
      const onScroll = () => { scene.push(Math.max(-1.4, Math.min(1.4, (window.scrollY - y) / 130))); y = window.scrollY }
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
      const onResize = () => { scene.resize(); aim() }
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
        const hidden = covered && !ride.look
        scene.frame(isPaused() ? 0 : Math.min(gap, 100) / 1000, !hidden)
        if (hidden || forcedQuality()) return
        const next = pace.next(gap)
        if (next === 'stop') {
          // Browsers also slow down pages in covered windows. If one frame is still quick, the device is fine.
          scene.scale(1)
          if (scene.cost() > 60) stop()
          else pace = new Pace()
        } else if (next !== null) scene.scale(next)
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
          <source media="(max-width: 62rem)" srcSet={`./scene/still-${name}-tall.webp`} />
          <img src={`./scene/still-${name}.webp`} width="1600" height="1000" alt="" fetchPriority={i === 0 ? 'high' : undefined} />
        </picture>
      ))}
      {/* Once the scene has faded in, the stills behind it are only extra work */}
      <canvas ref={canvas} className={live ? 'is-live' : undefined} onTransitionEnd={() => setStillsDone(live)} />
    </div>
  )
}
