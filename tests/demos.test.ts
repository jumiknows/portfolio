import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { aiList, answerKey, buildings, isRight, score } from '../src/lib/doors.ts'
import { busyWith, check, checksNeeded, clock, minutesApart, type House } from '../src/lib/sleep.ts'
import { caught, crewLimit, dayName, days, fires, fits, nearest, squares, stitchPicks, townNear, watched, type Square } from '../src/lib/wildfire.ts'

const key = (square: Square) => square.join()

/* These are the numbers written in the game and in the note */
test('the real week matches what the site says about it', () => {
  assert.equal(squares, 1751)
  assert.equal(days.length, 7)
  assert.equal(fires.length, 23)
  for (const day of days) {
    assert.equal(new Set(day.picks.map(key)).size, 20)
    const picks = new Set(day.picks.map(key))
    assert.equal(day.fires.filter((fire) => picks.has(key(fire))).length, 0, `${day.date} should be a day with nothing caught`)
  }
  assert.equal(dayName(days[0].date), 'Saturday, October 10')
})

test('the fires come from the public records, two reports in one square on one day counted once', () => {
  const rows = readFileSync(new URL('../wildfire/fires-2026-10.csv', import.meta.url), 'utf8').trim().split('\n').slice(1).map((row) => row.split(','))
  const local = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' })
  const week = rows.filter(([when]) => local.format(Number(when) * 1000) <= '2026-10-16')
  assert.equal(week.length, 24)
  assert.equal(week.filter(([, , , cause]) => cause === 'Human').length, 20)
})

test('a crew always lands on free ground near the tap', () => {
  const first = nearest(52, 24, [])!
  assert.ok(fits(first, []))
  const second = nearest(52, 24, [first])!
  assert.ok(watched(second).every((square) => !watched(first).map(key).includes(key(square))))
  assert.equal(nearest(0, 40, []), null, 'out at sea')
  assert.equal(townNear([53, 23]), 'Spokane')
})

test('a crew on a fire catches it, and a crew next to one does not', () => {
  const [column, row] = days[6].fires[1]
  const on = nearest(column + 0.5, row + 0.5, [])!
  assert.ok(caught([on]).some((fire) => key(fire) === `${column},${row}`))
  assert.equal(caught([]).length, 0)
})

test('Stitch sends five crews that never overlap, and wins about one time in five', () => {
  let seed = 7
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
  let wins = 0
  for (let i = 0; i < 3000; i++) {
    const crews = stitchPicks(random)
    assert.equal(crews.length, crewLimit)
    assert.equal(new Set(crews.flatMap(watched).map(key)).size, crewLimit * 4)
    if (caught(crews).length) wins++
  }
  assert.ok(wins / 3000 > 0.18 && wins / 3000 < 0.27, `${wins} wins`)
})

test('the parking garage goes from 5 of 8 to 8 of 8, and the new building shows one more miss', () => {
  const [first, second] = buildings
  assert.equal(score(first, false), 5)
  assert.equal(score(first, true), 8)
  assert.equal(score(second, true), 7)
  assert.deepEqual(second.filter((door) => !isRight(door, true)).map((door) => door.room), ['dogs'])
  // The AI never invents parts. Everything on its list is on the answer key too.
  for (const door of [...first, ...second]) for (const part of aiList(door, true)) assert.ok(answerKey(door).includes(part))
})

const quietHouse: House = { agent: false, backup: false, movie: false }

test('the server needs six quiet checks in a row, and anything busy starts the count again', () => {
  assert.equal(checksNeeded * minutesApart, 60)
  let quiet = 0
  for (let i = 0; i < 5; i++) quiet = check(quiet, quietHouse)
  assert.equal(quiet, 5)
  for (const thing of ['agent', 'backup', 'movie'] as const) {
    assert.equal(busyWith({ ...quietHouse, [thing]: true }), thing)
    assert.equal(check(quiet, { ...quietHouse, [thing]: true }), 0)
  }
  assert.equal(check(quiet, quietHouse), checksNeeded)
})

/* The first version of the script would have turned off in the middle of a movie */
test('an error from the movie app keeps the server on, and the first version got that wrong', () => {
  const broken: House = { ...quietHouse, movie: null }
  assert.equal(busyWith(broken), 'movie')
  assert.equal(check(5, broken), 0)
  assert.equal(busyWith(broken, false), null)
  assert.equal(check(5, broken, false), checksNeeded)
})

test('the clock starts at 10 pm and goes past midnight', () => {
  assert.deepEqual([0, 10, 60, 110, 120, 185, 840].map(clock), ['10:00 pm', '10:10 pm', '11:00 pm', '11:50 pm', '12:00 am', '1:05 am', '12:00 pm'])
})
