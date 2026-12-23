import assert from 'node:assert/strict'
import { test } from 'node:test'
import { aiList, answerKey, buildings, isRight, score } from '../src/lib/doors.ts'

test('the parking garage goes from 5 of 8 to 8 of 8, and the new building shows one more miss', () => {
  const [first, second] = buildings
  assert.equal(score(first, false), 5)
  assert.equal(score(first, true), 8)
  assert.equal(score(second, true), 7)
  assert.deepEqual(second.filter((door) => !isRight(door, true)).map((door) => door.room), ['dogs'])
  // The AI never invents parts. Everything on its list is on the answer key too.
  for (const door of [...first, ...second]) for (const part of aiList(door, true)) assert.ok(answerKey(door).includes(part))
})
