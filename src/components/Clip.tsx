import { useEffect, useRef, useState } from 'react'

/* A short film without sound. It loads when someone presses play, and its still when it comes into view.
   Otherwise browsers fetch the still with the page, even for a film nobody has opened. */
export function Clip({ name, label, caption }: { name: string; label: string; caption: string }) {
  const video = useRef<HTMLVideoElement>(null)
  const [seen, setSeen] = useState(false)

  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setSeen(true)
      watch.disconnect()
    }, { rootMargin: '50%' })
    watch.observe(video.current!)
    return () => watch.disconnect()
  }, [])

  return (
    <figure>
      <video
        className="clip" ref={video} src={`./clips/${name}.mp4`} poster={seen ? `./clips/${name}.webp` : undefined}
        width="960" height="528" controls loop muted playsInline preload="none" aria-label={label}
      />
      <figcaption>{caption}</figcaption>
    </figure>
  )
}
