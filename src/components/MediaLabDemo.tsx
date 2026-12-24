import { useEffect, useRef, useState } from 'react'
import { dctCompress, floydSteinberg, orderedDither, psnr, type Raster } from '../lib/imageTransforms'

const SIZE = 320
const modes = [
  { id: 'original', label: 'Original', note: 'This is Stitch. Pick a transform.' },
  { id: 'floyd', label: 'Floyd-Steinberg', note: 'Every pixel is pure black or white. Each one pushes its rounding error onto its neighbours, so the fur survives.' },
  { id: 'ordered', label: 'Ordered dither', note: 'Also pure black and white, but each pixel only checks a 4 by 4 grid, so you can see the pattern.' },
  { id: 'dct', label: 'DCT compression', note: 'The idea behind JPEG. Drag quality down and watch the 8 by 8 blocks appear.' },
] as const
type Mode = (typeof modes)[number]['id']

export function MediaLabDemo() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [source, setSource] = useState<Raster | null>(null)
  const [mode, setMode] = useState<Mode>('floyd')
  const [quality, setQuality] = useState(40)
  const [stats, setStats] = useState('')
  const active = modes.find((item) => item.id === mode)!

  useEffect(() => {
    let cancelled = false
    const image = new Image()
    image.addEventListener('load', () => {
      const context = canvas.current?.getContext('2d', { willReadFrequently: true })
      if (cancelled || !context) return
      context.drawImage(image, 0, 0, SIZE, SIZE)
      setSource(context.getImageData(0, 0, SIZE, SIZE))
    })
    image.src = './photos/stitch-demo.webp'
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    const context = canvas.current?.getContext('2d')
    if (!source || !context) return
    let output = source
    let kept = ''
    if (mode === 'floyd') output = floydSteinberg(source)
    if (mode === 'ordered') output = orderedDither(source)
    if (mode === 'dct') {
      const result = dctCompress(source, quality)
      output = result.image
      kept = `, ${result.keptPercent.toFixed(1)}% of coefficients kept`
    }
    const frame = context.createImageData(SIZE, SIZE)
    frame.data.set(output.data)
    context.putImageData(frame, 0, 0)
    setStats(mode === 'original' ? '' : `PSNR\u00a0${psnr(source, output).toFixed(1)}\u00a0dB${kept}`)
  }, [source, mode, quality])

  return (
    <>
      <h4>Image lab</h4>
      <p className="role">Java 17, no third-party libraries</p>
      <div className="media">
        <canvas ref={canvas} width={SIZE} height={SIZE} role="img" aria-label={`Photo of a tabby cat, ${active.label.toLowerCase()}`} />
        <div>
          <p>Image compression made a lot more sense once I could see it happen. This is a Java 17 desktop app with WAV parsing, Huffman coding, dithering, DCT and FFT. I ported three of its transforms to run here, and they match the Java output.</p>
          <div className="choices" role="group" aria-label="Image transform">
            {modes.map((item) => (
              <button key={item.id} type="button" aria-pressed={item.id === mode} onClick={() => setMode(item.id)}>{item.label}</button>
            ))}
          </div>
          <p className="remark" role="status">{active.note}{stats && <b> {stats}</b>}</p>
          <label className="quality" hidden={mode !== 'dct'}>
            Quality {quality}
            <input type="range" min="1" max="90" value={quality} onChange={(event) => setQuality(Number(event.target.value))} />
          </label>
        </div>
      </div>
      <p className="links"><a className="link" href="https://github.com/jumiknows/multimedia-systems-lab">Image lab code</a></p>
    </>
  )
}
