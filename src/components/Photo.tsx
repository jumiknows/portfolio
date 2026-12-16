import type { CSSProperties } from 'react'
import sizes from '../photoSizes.json'

export type PhotoName = keyof typeof sizes
export interface PhotoDetail { src: PhotoName; alt: string; caption?: string }

interface PhotoProps extends PhotoDetail { className?: string }

/* Every photo opens larger. Lightbox.tsx listens for this event. */
export function Photo({ src, alt, caption, className }: PhotoProps) {
  const [width, height] = sizes[src]
  const open = () => window.dispatchEvent(new CustomEvent<PhotoDetail>('open-photo', { detail: { src, alt, caption } }))
  return (
    <figure className={className} style={{ '--shape': (width / height).toFixed(3) } as CSSProperties}>
      <button className="photo" type="button" onClick={open} aria-label={`Enlarge photo: ${alt}`}>
        <img src={`./photos/${src}.webp`} alt="" width={width} height={height} loading="lazy" decoding="async" />
      </button>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}
