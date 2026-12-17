import { useEffect, useRef, useState } from 'react'
import { calm, onDescent } from '../lib/descent'
import { alongStops, STOPS } from '../lib/ride'

const places: Record<number, string> = { 30: 'top', 19: 'rays', 11: 'airliners', 2: 'clouds', 0: 'contact' }

/* The fall as a strip of stops. On the page a stop scrolls you there, on a ride it drops you there. */
export function Strip({ onGo }: { onGo?: (km: number) => void }) {
  const marker = useRef<HTMLLIElement>(null)
  const [here, setHere] = useState<number>(30)

  useEffect(() => onDescent(({ km }) => {
    marker.current?.style.setProperty('--at', String(alongStops(km)))
    setHere(STOPS.reduce((near, stop) => (Math.abs(alongStops(stop) - alongStops(km)) < Math.abs(alongStops(near) - alongStops(km)) ? stop : near)))
  }), [])

  const label = (km: number) => <>{km}<span> km</span></>
  return (
    <nav className="strip" aria-label="Fall to a height">
      <ul>
        {STOPS.map((km) => (
          <li key={km}>
            {onGo
              ? <button type="button" aria-label={`${km} km`} aria-current={here === km ? 'true' : undefined} onClick={() => onGo(km)}>{label(km)}</button>
              : <a href={`#${places[km]}`} aria-current={here === km ? 'true' : undefined} onClick={(event) => {
                  const place = document.getElementById(places[km])
                  if (!place || calm()) return
                  event.preventDefault()
                  place.scrollIntoView({ behavior: 'smooth', block: km === 30 || km === 0 ? 'start' : 'center' })
                }}>{label(km)}</a>}
          </li>
        ))}
        <li className="strip-marker" ref={marker} aria-hidden="true" />
      </ul>
    </nav>
  )
}
