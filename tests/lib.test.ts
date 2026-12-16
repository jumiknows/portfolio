import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { findSecrets, luhn } from '../src/lib/detector.ts'
import { dctCompress, floydSteinberg, orderedDither, psnr, type Raster } from '../src/lib/imageTransforms.ts'

/* java-reference.json was produced by running the original Java classes
   on a 64 by 64 crop of the demo photo. */
const reference = JSON.parse(readFileSync(new URL('./java-reference.json', import.meta.url), 'utf8'))

const rgb = (encoded: string) => new Uint8Array(Buffer.from(encoded, 'base64'))
const dropAlpha = (raster: Raster) => new Uint8Array(raster.data.filter((_, i) => i % 4 !== 3))

const bytes = rgb(reference.source)
const source: Raster = {
  width: reference.width,
  height: reference.height,
  data: new Uint8ClampedArray(reference.width * reference.height * 4).map((_, i) =>
    i % 4 === 3 ? 255 : bytes[Math.floor(i / 4) * 3 + (i % 4)]),
}

test('Floyd Steinberg matches the Java output', () => {
  assert.deepEqual(dropAlpha(floydSteinberg(source)), rgb(reference.floydSteinberg))
})

test('ordered dither matches the Java output', () => {
  assert.deepEqual(dropAlpha(orderedDither(source)), rgb(reference.ordered))
})

for (const quality of [10, 80]) {
  test(`DCT at quality ${quality} matches the Java output`, () => {
    const expected = reference[`dct${quality}`]
    const { image, keptPercent } = dctCompress(source, quality)
    assert.deepEqual(dropAlpha(image), rgb(expected.image))
    assert.ok(Math.abs(keptPercent - expected.retained) < 1e-9)
    assert.ok(Math.abs(psnr(source, image) - expected.psnr) < 1e-9)
  })
}

test('detector masks secrets and leaves near misses alone', () => {
  const text = 'Password: hunter22\nKey: sk-demo-not-a-real-key-123\nCard: 4242 4242 4242 4242\nOrder: 4242 4242 4242 4241'
  const found = findSecrets(text).map(({ start, end, kind }) => [kind, text.slice(start, end)])
  assert.deepEqual(found, [
    ['passwords', 'hunter22'],
    ['tokens', 'sk-demo-not-a-real-key-123'],
    ['cards', '4242 4242 4242 4242'],
  ])
  assert.equal(luhn('4242424242424241'), false)
})
