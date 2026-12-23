import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent } from 'react'
import { calm, cue } from '../lib/descent'
import { isPaused } from '../lib/motion'
import { caught, crewLimit, dayName, days, fires, nearest, stitchPicks, townNear, type Square } from '../lib/wildfire'
import { Fire, Pick, Washington } from './Washington'

const last = days.length - 1
const arrows: Record<string, Square> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }

function verdict(count: number, stitch: boolean): string {
  if (stitch) return count ? `Stitch picked at random and caught ${count}. He’ll never let me forget it.` : 'Stitch picked at random and caught none, so he tied with my model.'
  if (count > 2) return `You caught ${count} of the ${fires.length}. Did you peek?`
  if (count === 2) return `You caught 2 of the ${fires.length}. That’s what my model should catch in a normal week.`
  if (count === 1) return `You caught 1 of the ${fires.length}. That beats my model, so the job is yours. It pays in cat photos.`
  return 'You caught none, so you tied with my model. It’s harder than it looks.'
}

function Paw({ at: [column, row] }: { at: Square }) {
  return (
    <g className="paw" transform={`translate(${column + 1} ${row + 1}) scale(1.35)`}>
      <ellipse cy=".45" rx=".62" ry=".5" />
      {[[-0.75, -0.1], [-0.28, -0.6], [0.28, -0.6], [0.75, -0.1]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx=".23" ry=".32" />)}
    </g>
  )
}

/* Send five crews to a map of Washington, then watch one real week of fires go by. */
export function WildfireGame() {
  const map = useRef<SVGGElement>(null)
  const [crews, setCrews] = useState<readonly Square[]>([])
  const [stitch, setStitch] = useState(false)
  // -1 while picking, then the day on show
  const [day, setDay] = useState(-1)
  const [cursor, setCursor] = useState<Square | null>(null)
  const picking = day < 0

  useEffect(() => {
    if (day < 0 || day === last) return
    const timer = window.setTimeout(() => setDay(day + 1), 650)
    return () => window.clearTimeout(timer)
  }, [day])

  const play = () => setDay(calm() || isPaused() ? last : 0)
  function reset() { setCrews([]); setStitch(false); setDay(-1) }
  function letStitch() { setCrews(stitchPicks()); setStitch(true); cue('purr'); play() }

  function toggle(x: number, y: number) {
    if (!picking) return
    const there = crews.find(([column, row]) => x >= column && x < column + 2 && y >= row && y < row + 2)
    if (there) { setCrews(crews.filter((crew) => crew !== there)); return }
    // With everyone out, the first crew sent is the one that moves
    const kept = crews.length < crewLimit ? crews : crews.slice(1)
    const at = nearest(x, y, kept)
    if (at) setCrews([...kept, at])
  }

  function tap(event: MouseEvent) {
    const flat = map.current?.getScreenCTM()?.inverse()
    if (!flat) return
    const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(flat)
    toggle(x, y)
  }

  function press(event: KeyboardEvent) {
    const step = arrows[event.key]
    const here = cursor ?? [29, 20]
    if (step) {
      event.preventDefault()
      setCursor([Math.min(57, Math.max(0, here[0] + step[0])), Math.min(41, Math.max(0, here[1] + step[1]))])
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      toggle(here[0] + 1, here[1] + 1)
    }
  }

  const shown = days.slice(0, day + 1).flatMap((item) => item.fires)
  const hits = caught(crews)
  const left = crewLimit - crews.length
  return (
    <div className="wildfire">
      <p className="ask" id="map-help">Pick {crewLimit} spots on the map to send your crews. Each one watches 4 squares all week.</p>
      <div className="washington">
        <div
          className="map" role="application" aria-label="Map of Washington" aria-describedby="map-help" tabIndex={0} data-picking={picking}
          onClick={tap} onKeyDown={press} onFocus={(event) => { if (event.currentTarget.matches(':focus-visible')) setCursor([29, 20]) }} onBlur={() => setCursor(null)}
        >
          <Washington layer={map}>
            {!picking && days[day].picks.map((at) => <Pick key={at.join()} at={at} />)}
            {crews.map((at) => (stitch ? <Paw key={at.join()} at={at} /> : <rect className="crew" key={at.join()} x={at[0]} y={at[1]} width="2" height="2" />))}
            {shown.map((at, i) => <Fire key={i} at={at} hit={hits.includes(at)} />)}
            {cursor && picking && <rect className="cursor" x={cursor[0]} y={cursor[1]} width="2" height="2" />}
          </Washington>
        </div>
        <ul className="legend">
          <li style={{ '--stage': 'var(--paper)' } as CSSProperties}>{stitch ? 'Stitch’s crews' : 'Your crews'}</li>
          <li style={{ '--stage': 'var(--tape)' } as CSSProperties}>My model’s squares</li>
          <li className="round" style={{ '--stage': 'var(--fire)' } as CSSProperties}>Real fires</li>
        </ul>
      </div>
      <div className="turn">
        <div className="actions">
          {day === last ? <button className="button button-main" type="button" onClick={reset}>Play again</button> : <button className="button button-main" type="button" disabled={!picking} onClick={play}>See the fires</button>}
          <button className="button" type="button" disabled={!picking && day < last} onClick={letStitch}>Let Stitch pick</button>
        </div>
        <p className="verdict" role="status">
          {picking && cursor && <>Near {townNear(cursor)}. </>}
          {picking && (left === crewLimit ? 'All 5 are ready to go.' : left ? `${left} more to send.` : 'All 5 are out. Pick another spot to move one.')}
          {!picking && day < last && <>{dayName(days[day].date)}<br />{shown.length} {shown.length === 1 ? 'fire' : 'fires'} so far</>}
          {day === last && verdict(hits.length, stitch)}
        </p>
      </div>
    </div>
  )
}
