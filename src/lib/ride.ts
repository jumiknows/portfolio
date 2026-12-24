/* Riding beside Stitch. The page asks for a ride, Ride.tsx steers it, and the scene reads where to look. */
export interface Look { turn: number; pitch: number }

export const ride: { look: Look | null; rising: boolean } = { look: null, rising: false }

export const STOPS = [30, 19, 11, 2, 0] as const

/* How far through the fall you are, 0 to 1. Half by height and half by its logarithm,
   so the clouds and the sea don't rush past in the last second. */
export const heightAt = (progress: number): number => {
  const left = 1 - Math.min(1, Math.max(0, progress))
  return 15 * left + (31 ** left - 1) / 2
}
/* A flight runs from -1, on the water under the balloon, through 0, where it pops, to 1, splashdown. */
export const flightHeight = (flight: number): number => heightAt(Math.abs(flight))

const ease = (x: number, from: number, to: number) => { const t = Math.min(1, Math.max(0, (x - from) / (to - from))); return t * t * (3 - 2 * t) }
/* How much of the flight goes by in a second. It lifts off gently and slows down around the pop,
   so there's time to read each line before it changes. */
export function ridePace(flight: number): number {
  if (flight >= 0) return 1 / 80 + (1 / 55 - 1 / 80) * ease(flight, 0.02, 0.1)
  const up = 1 + flight
  return 1 / 70 + (1 / 12 - 1 / 70) * ease(up, 0.03, 0.18) * (1 - ease(up, 0.84, 0.95))
}

export function progressAt(km: number): number {
  let low = 0
  let high = 1
  for (let i = 0; i < 30; i += 1) {
    const middle = (low + high) / 2
    if (heightAt(middle) > km) low = middle
    else high = middle
  }
  return (low + high) / 2
}

/* Where a height sits on a strip whose stops are evenly spaced, 0 at the top and 1 at the bottom */
export function alongStops(km: number): number {
  const last = STOPS.length - 1
  for (let i = 0; i < last; i += 1) {
    if (km >= STOPS[i + 1]) return (i + (STOPS[i] - Math.min(km, STOPS[i])) / (STOPS[i] - STOPS[i + 1])) / last
  }
  return 1
}

export const nearestStop = (km: number): number =>
  STOPS.reduce<number>((near, stop) => (Math.abs(alongStops(stop) - alongStops(km)) < Math.abs(alongStops(near) - alongStops(km)) ? stop : near), STOPS[0])

export const openRide = () => window.dispatchEvent(new Event('ride'))
