/* TypeScript port of ImageTransforms.java and DctCodec.java from
   github.com/jumiknows/multimedia-systems-lab. tests/ checks it against the Java output. */
export interface Raster { width: number; height: number; data: Uint8ClampedArray }

const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]
const QUANTIZATION = [
  [16, 11, 10, 16, 24, 40, 51, 61], [12, 12, 14, 19, 26, 58, 60, 55],
  [14, 13, 16, 24, 40, 57, 69, 56], [14, 17, 22, 29, 51, 87, 80, 62],
  [18, 22, 37, 56, 68, 109, 103, 77], [24, 35, 55, 64, 81, 104, 113, 92],
  [49, 64, 78, 87, 103, 121, 120, 101], [72, 92, 95, 98, 112, 100, 103, 99],
]
const N = 8
const COSINE = Array.from({ length: N }, (_, p) =>
  Array.from({ length: N }, (_cell, f) => Math.cos(((2 * p + 1) * f * Math.PI) / 16)))

const clamp = (value: number) => Math.max(0, Math.min(255, value))
const scale = (index: number) => (index === 0 ? 1 / Math.sqrt(2) : 1)
const blank = ({ width, height }: Raster): Raster =>
  ({ width, height, data: new Uint8ClampedArray(width * height * 4).fill(255) })

function luminance(data: Uint8ClampedArray, i: number) {
  return clamp(Math.round(0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]))
}

function setGray(target: Raster, i: number, value: number) {
  target.data[i] = value
  target.data[i + 1] = value
  target.data[i + 2] = value
}

export function orderedDither(source: Raster): Raster {
  const output = blank(source)
  for (let y = 0; y < source.height; y += 1) {
    for (let x = 0; x < source.width; x += 1) {
      const i = (y * source.width + x) * 4
      const threshold = ((BAYER[y % 4][x % 4] + 0.5) * 255) / 16
      setGray(output, i, luminance(source.data, i) >= threshold ? 255 : 0)
    }
  }
  return output
}

export function floydSteinberg(source: Raster): Raster {
  const { width, height } = source
  const output = blank(source)
  const values = new Float64Array(width * height)
  for (let p = 0; p < values.length; p += 1) values[p] = luminance(source.data, p * 4)
  const spread = (x: number, y: number, error: number) => {
    if (y < height && x >= 0 && x < width) values[y * width + x] = clamp(values[y * width + x] + error)
  }
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const old = values[y * width + x]
      const next = old < 128 ? 0 : 255
      setGray(output, (y * width + x) * 4, next)
      const error = old - next
      spread(x + 1, y, (error * 7) / 16)
      spread(x - 1, y + 1, (error * 3) / 16)
      spread(x, y + 1, (error * 5) / 16)
      spread(x + 1, y + 1, error / 16)
    }
  }
  return output
}

function quantizationTable(quality: number) {
  const factor = quality < 50 ? Math.trunc(5000 / quality) : 200 - quality * 2
  return QUANTIZATION.map((row) =>
    row.map((base) => Math.max(1, Math.min(255, Math.trunc((base * factor + 50) / 100)))))
}

/* Written as the direct four-loop sum, in the same order as the Java, so the
   floating point rounding is identical too. */
function forward(samples: Float64Array): Float64Array {
  const out = new Float64Array(64)
  for (let u = 0; u < N; u += 1) for (let v = 0; v < N; v += 1) {
    let sum = 0
    for (let x = 0; x < N; x += 1) for (let y = 0; y < N; y += 1) {
      sum += samples[x * N + y] * COSINE[x][u] * COSINE[y][v]
    }
    out[u * N + v] = 0.25 * scale(u) * scale(v) * sum
  }
  return out
}

function inverse(coefficients: Float64Array): Float64Array {
  const out = new Float64Array(64)
  for (let x = 0; x < N; x += 1) for (let y = 0; y < N; y += 1) {
    let sum = 0
    for (let u = 0; u < N; u += 1) for (let v = 0; v < N; v += 1) {
      const value = coefficients[u * N + v]
      if (value !== 0) sum += scale(u) * scale(v) * value * COSINE[x][u] * COSINE[y][v]
    }
    out[x * N + y] = 0.25 * sum
  }
  return out
}

export function dctCompress(source: Raster, quality: number) {
  const { width, height } = source
  const table = quantizationTable(Math.max(1, Math.min(100, quality)))
  const output = blank(source)
  let kept = 0
  let total = 0
  const block = new Float64Array(64)

  for (let by = 0; by < height; by += N) for (let bx = 0; bx < width; bx += N) {
    for (let channel = 0; channel < 3; channel += 1) {
      for (let r = 0; r < N; r += 1) for (let c = 0; c < N; c += 1) {
        const y = Math.min(height - 1, by + r)
        const x = Math.min(width - 1, bx + c)
        block[r * N + c] = source.data[(y * width + x) * 4 + channel] - 128
      }
      const coefficients = forward(block)
      for (let i = 0; i < 64; i += 1) {
        const step = table[i >> 3][i & 7]
        const quantized = Math.round(coefficients[i] / step)
        if (quantized !== 0) kept += 1
        total += 1
        coefficients[i] = quantized * step
      }
      const restored = inverse(coefficients)
      for (let r = 0; r < N && by + r < height; r += 1) for (let c = 0; c < N && bx + c < width; c += 1) {
        output.data[((by + r) * width + bx + c) * 4 + channel] = clamp(Math.round(restored[r * N + c] + 128))
      }
    }
  }
  return { image: output, keptPercent: (kept * 100) / total }
}

export function psnr(a: Raster, b: Raster): number {
  let squared = 0
  for (let i = 0; i < a.data.length; i += 1) {
    if (i % 4 !== 3) squared += (a.data[i] - b.data[i]) ** 2
  }
  return squared === 0 ? Infinity : 10 * Math.log10(255 ** 2 / (squared / (a.width * a.height * 3)))
}
