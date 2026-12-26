import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { air, balloonWidth } from '../src/lib/air.ts'
import { FlightComputer } from '../src/lib/flightComputer.ts'
import { Pace } from '../src/lib/pace.ts'
import { climbNotes, fallNotes } from '../src/content.ts'
import { alongStops, flightHeight, heightAt, nearestStop, progressAt, ridePace, STOPS } from '../src/lib/ride.ts'
import { loadPipeline, type Step } from '../src/lib/pipeline.ts'

const near = (a: number, b: number, within: number) => assert.ok(Math.abs(a - b) <= within, `${a} is not within ${within} of ${b}`)

test('air matches the published standard atmosphere tables', () => {
  near(air(0).hpa, 1013.25, 0.01)
  // U.S. Standard Atmosphere 1976, by geometric altitude
  near(air(10).hpa, 264.99, 0.05)
  near(air(11).hpa, 226.99, 0.05)
  near(air(20).hpa, 55.29, 0.05)
  near(air(30).hpa, 11.97, 0.05)
  near(air(30).celsius, -46.6, 0.2)
})

test('2024 distance sensor never comes back after a lost echo', () => {
  const computer = new FlightComputer('2024')
  computer.advance(2, 30)
  computer.plugged.ultrasonic = false
  computer.advance(2, 30)
  const samples = computer.status('ultrasonic').samples
  computer.plugged.ultrasonic = true
  computer.advance(60, 30)
  assert.equal(computer.status('ultrasonic').state, 'stuck')
  assert.equal(computer.status('ultrasonic').samples, samples)
  assert.equal(computer.status('temperature').state, 'logging')
})

test('2026 distance sensor times out, then recovers', () => {
  const computer = new FlightComputer('2026')
  computer.advance(2, 30)
  computer.plugged.ultrasonic = false
  computer.advance(2, 30)
  assert.equal(computer.status('ultrasonic').state, 'retrying')
  computer.plugged.ultrasonic = true
  computer.advance(5, 30)
  assert.equal(computer.status('ultrasonic').state, 'logging')
})

test('both versions retry a missing I2C sensor and keep the rest logging', () => {
  for (const version of ['2024', '2026'] as const) {
    const computer = new FlightComputer(version)
    computer.plugged.temperature = false
    computer.advance(3, 30)
    assert.equal(computer.status('temperature').state, 'retrying')
    assert.equal(computer.status('imu').state, 'logging')
    computer.plugged.temperature = true
    computer.advance(5, 30)
    assert.equal(computer.status('temperature').state, 'logging')
  }
})

test('WebAssembly pipeline takes as many cycles as the native C++ build', async () => {
  const run = await loadPipeline(readFileSync('public/wasm/pipeline.wasm'))
  const cases = JSON.parse(readFileSync('tests/pipeline-reference.json', 'utf8')) as { program: Step[]; width: number; cycles: number }[]
  for (const { program, width, cycles } of cases) assert.equal(run(program, width).cycles, cycles)
})

const run = (pace: Pace, gap: number, frames: number) => Array.from({ length: frames }, () => pace.next(gap)).filter((change) => change !== null)

test('slow loading frames and single stutters never lower the resolution', () => {
  const pace = new Pace()
  assert.deepEqual(run(pace, 200, 20), [])
  for (let i = 0; i < 600; i += 1) assert.equal(pace.next(i % 10 === 0 ? 180 : 16.7), null)
})

test('a crawling device gets the stills within ten seconds', () => {
  const pace = new Pace()
  let waited = 0
  while (pace.next(500) !== 'stop') waited += 500
  assert.ok(waited < 10_000, `${waited} ms`)
})

test('a slow device steps down, recovers once, and stops only when it has to', () => {
  const pace = new Pace()
  run(pace, 16, 90)
  assert.deepEqual(run(pace, 40, 60), [0.85])
  assert.deepEqual(run(pace, 16, 180), [1])
  assert.deepEqual(run(pace, 90, 4 * 28), [0.85, 0.7, 0.55, 'stop']) // 28 of these frames fill 2.5 seconds
})

test('a ride falls the whole way and its stops land where they say', () => {
  assert.equal(heightAt(0), 30)
  assert.equal(heightAt(1), 0)
  assert.deepEqual([-1, 0, 1].map(flightHeight), [0, 30, 0])
  for (const km of STOPS) near(heightAt(progressAt(km)), km, 0.001)
  for (let i = 0; i < 50; i += 1) assert.ok(heightAt(i / 50) > heightAt((i + 1) / 50))
  assert.deepEqual(STOPS.map(alongStops), [0, 0.25, 0.5, 0.75, 1])
  near(alongStops(24.5), 0.125, 1e-9)
  assert.deepEqual([29, 21, 13, 5, 0.6].map(nearestStop), [...STOPS])
})

test('every line on the ride stays up long enough to read', () => {
  const shown = new Map<string, number>()
  for (let flight = -1; flight < 1; flight += ridePace(flight) / 60) {
    const km = flightHeight(flight)
    const { title } = flight < 0 ? climbNotes.findLast((note) => km >= note.km)! : fallNotes.findLast((note) => km <= note.km)!
    shown.set(title, (shown.get(title) ?? 0) + 1 / 60)
  }
  // Four words a second. The last line stays until you leave.
  for (const { title, text } of [...climbNotes, ...fallNotes.slice(0, -1)]) {
    const seconds = shown.get(title) ?? 0
    assert.ok(seconds > `${title} ${text}`.split(' ').length / 4, `${title}: ${seconds.toFixed(1)} s`)
  }
})

test('the facts on the ride match the air model', () => {
  // Water boils at 37 °C under 62.8 hPa
  assert.ok(air(22).hpa < 62.8 && air(17.1).hpa > 62.8)
  assert.equal(Math.round(air(17).celsius), -56)
  near(air(5.5).hpa / 1013.25, 0.5, 0.01)
  // The balloon only ever grows on the way up, from about a quarter of its final width
  near(balloonWidth(0), 0.25, 0.01)
  assert.equal(balloonWidth(30), 1)
  for (let km = 0; km < 30; km += 1) assert.ok(balloonWidth(km + 1) > balloonWidth(km))
})

test('a middling laptop gets a softer picture until it runs smoothly, and then it stays put', () => {
  const pace = new Pace()
  let scale = 1
  const steps: number[] = []
  for (let i = 0; i < 2400; i += 1) {
    // Drawing time follows the number of pixels, and the screen refreshes every 16.7 ms at best
    const next = pace.next(Math.max(16.7, 34 * scale * scale))
    if (typeof next === 'number') { scale = next; steps.push(next) }
  }
  assert.deepEqual(steps, [0.85, 0.7, 0.85, 0.7])
})

test('a page held at 30 frames to save battery can keep its sharp picture', () => {
  const pace = new Pace()
  pace.settle()
  assert.deepEqual(run(pace, 33.3, 600), [])
})
