import { useEffect, useRef, useState } from 'react'
import sizes from '../photoSizes.json'
import type { PhotoDetail } from './Photo'

export function Lightbox() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [photo, setPhoto] = useState<PhotoDetail | null>(null)

  useEffect(() => {
    const show = (event: Event) => {
      setPhoto((event as CustomEvent<PhotoDetail>).detail)
      dialog.current?.showModal()
    }
    window.addEventListener('open-photo', show)
    return () => window.removeEventListener('open-photo', show)
  }, [])

  return (
    <dialog className="lightbox" ref={dialog} aria-label="Photo" onClick={() => dialog.current?.close()}>
      {photo && (
        <figure>
          <img src={`./photos/${photo.src}.webp`} alt={photo.alt} width={sizes[photo.src][0]} height={sizes[photo.src][1]} />
          <figcaption>{photo.caption ?? photo.alt}</figcaption>
        </figure>
      )}
      <button type="button" className="button button-main">Close</button>
    </dialog>
  )
}
