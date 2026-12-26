import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { flushSync } from 'react-dom'

/* A short film without sound. There's only a still until someone wants to watch it. A video with
   preload="none" isn't enough, because that's only a hint and one Safari build in the tests ignores it.
   Without JavaScript the link opens the film on its own. */
export function Clip({ name, label, caption }: { name: string; label: string; caption: string }) {
  const film = useRef<HTMLVideoElement>(null)
  const [watching, setWatching] = useState(false)

  // It stops when it's out of sight, so it doesn't slow down the sky
  useEffect(() => {
    if (!watching) return
    const sight = new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) film.current?.pause() })
    sight.observe(film.current!)
    return () => sight.disconnect()
  }, [watching])

  function watch(event: MouseEvent) {
    event.preventDefault()
    flushSync(() => setWatching(true))
    film.current!.focus({ preventScroll: true })
    film.current!.play().catch(() => { /* Its own play button is right there */ })
  }

  return (
    <figure>
      {watching
        ? (
          <video
            className="clip" ref={film} src={`./clips/${name}.mp4`} poster={`./clips/${name}.webp`}
            width="960" height="528" controls loop muted playsInline aria-label={label}
          />
        )
        : (
          <a className="clip" href={`./clips/${name}.mp4`} onClick={watch} aria-label={`Watch the clip: ${label}`}>
            <img src={`./clips/${name}.webp`} alt="" width="960" height="528" loading="lazy" decoding="async" />
            <span className="button button-main">Watch the clip</span>
          </a>
        )}
      <figcaption>{caption}</figcaption>
    </figure>
  )
}
