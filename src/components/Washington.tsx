import type { ReactNode, Ref } from 'react'
import { frame, outline, towns, upright, type Square } from '../lib/wildfire'

const box = `${frame.x} ${frame.y} ${frame.width} ${frame.height}`

/* The map in the game and in the note. Town names sit between the land and whatever is drawn on it. */
export function Washington({ children, layer }: { children: ReactNode; layer?: Ref<SVGGElement> }) {
  return (
    <>
      <svg className="drawing" viewBox={box} aria-hidden="true">
        <defs><pattern id="squares" width="1" height="1" patternUnits="userSpaceOnUse"><path d="M0 0H1V1" /></pattern></defs>
        <g transform={upright}><path className="land" d={outline} /><path fill="url(#squares)" d={outline} /></g>
      </svg>
      {towns.map(({ name, beside, left, top }) => <span className={beside ? 'town beside-town' : 'town'} key={name} style={{ left: `${left}%`, top: `${top}%` }}>{name}</span>)}
      <svg className="drawing" viewBox={box} aria-hidden="true"><g ref={layer} transform={upright}>{children}</g></svg>
    </>
  )
}

export const Pick = ({ at: [column, row] }: { at: Square }) => <rect className="pick" x={column} y={row} width="1" height="1" />

export function Fire({ at: [column, row], hit }: { at: Square; hit?: boolean }) {
  return (
    <g transform={`translate(${column + 0.5} ${row + 0.5})`}>
      <circle className="fire" r=".75" />
      {hit && <circle className="hit" r="1.7" />}
    </g>
  )
}
