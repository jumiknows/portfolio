import type { ReactNode } from 'react'
import type { Room } from '../lib/doors'

/* A parking level drawn the way an architect would, 640 by 440. The rooms can change, the walls don't. */
export const size = { width: 640, height: 440 }

interface Spot { box: [x: number, y: number, width: number, height: number]; door: [x: number, y: number, wall: 'top' | 'bottom' | 'left']; tag: [x: number, y: number]; icon: [x: number, y: number] }
export const spots: readonly Spot[] = [
  { box: [20, 20, 90, 100], door: [65, 120, 'bottom'], tag: [65, 147], icon: [65, 54] },
  { box: [410, 20, 100, 100], door: [460, 120, 'bottom'], tag: [460, 147], icon: [460, 58] },
  { box: [520, 20, 100, 130], door: [570, 150, 'bottom'], tag: [570, 177], icon: [570, 72] },
  { box: [530, 215, 90, 95], door: [530, 268, 'left'], tag: [502, 268], icon: [590, 262] },
  { box: [530, 320, 90, 100], door: [530, 370, 'left'], tag: [502, 370], icon: [590, 370] },
  { box: [110, 330, 90, 90], door: [155, 330, 'top'], tag: [155, 303], icon: [155, 390] },
  { box: [20, 330, 80, 90], door: [60, 330, 'top'], tag: [60, 303], icon: [60, 388] },
  { box: [250, 180, 140, 90], door: [250, 212, 'left'], tag: [222, 212], icon: [336, 225] },
]

const lines = (from: number, step: number, count: number, line: (at: number) => string) => Array.from({ length: count }, (_, i) => line(from + i * step)).join('')

const icons: Record<Room, ReactNode> = {
  stairs: <path d={`${lines(-24, 8, 7, (y) => `M-32 ${y}H32`)}M0 28V-22M-6 -14L0 -23L6 -14`} />,
  garbage: <path d="M-36 -16H-8M-33 -16L-30 22H-14L-11 -16M-26 -16V-21H-18V-16M8 -16H36M11 -16L14 22H30L33 -16M18 -16V-21H26V-16M-26 -8V14M-18 -8V14M18 -8V14M26 -8V14" />,
  bikes: <path d="M-24 12m-15 0a15 15 0 1 0 30 0a15 15 0 1 0 -30 0M24 12m-15 0a15 15 0 1 0 30 0a15 15 0 1 0 -30 0M-24 12L-12 -12H14L0 12H-24M0 12L-14 -18M-20 -18H-8M24 12L12 -20H22" />,
  storage: <path d="M-16 -38H20V38H-16ZM-16 -13H20M-16 13H20M-8 -32H4V-13M-10 -4H8V13M-4 19H14V38" />,
  fan: <path d="M0 0m-22 0a22 22 0 1 0 44 0a22 22 0 1 0 -44 0M0 0C-4 -9 2 -19 11 -16C11 -9 6 -2 0 0C10 1 15 11 8 17C2 14 -1 7 0 0C-6 8 -17 7 -19 -1C-13 -5 -6 -4 0 0" />,
  power: <path d="M5 -26L-12 4H-1L-6 26L13 -7H2Z" />,
  lobby: <path d="M-40 -34H-3V34H-40ZM5 -34H42V34H5ZM-40 -34L-3 34M-3 -34L-40 34M5 -34L42 34M42 -34L5 34" />,
  dogs: <path d="M-36 2H36L30 26H-30ZM-24 26V32M24 26V32M-22 2V-30H-8V-24M-15 -20H-1M-12 -14V-9M-4 -14V-9M10 -10a4 5 0 1 0 .1 0M20 -16a4 5 0 1 0 .1 0M30 -10a4 5 0 1 0 .1 0" />,
}

/* A gap in the wall, the open door and the arc it swings through, into the room */
function DoorSwing({ at: [x, y, wall] }: { at: Spot['door'] }) {
  const [gap, swing] = {
    bottom: [`M${x - 14} ${y}h28`, `M${x - 14} ${y}v-28a28 28 0 0 1 28 28`],
    top: [`M${x - 14} ${y}h28`, `M${x - 14} ${y}v28a28 28 0 0 0 28 -28`],
    left: [`M${x} ${y - 14}v28`, `M${x} ${y - 14}h28a28 28 0 0 1 -28 28`],
  }[wall]
  return <><path className="gap" d={gap} /><path d={swing} /></>
}

const car = (x: number, y: number) => <path className="car" key={`${x} ${y}`} d={`M${x - 13} ${y - 24}q0 -8 8 -8h10q8 0 8 8v50q0 8 -8 8h-10q-8 0 -8 -8zM${x - 10} ${y - 12}q10 -7 20 0l-2 9h-16zM${x - 9} ${y + 20}h18`} />

export function GaragePlan({ rooms, flip }: { rooms: readonly Room[]; flip: boolean }) {
  return (
    <svg className="drawing" viewBox={`0 0 ${size.width} ${size.height}`} aria-hidden="true">
      <g transform={flip ? `matrix(-1 0 0 1 ${size.width} 0)` : undefined}>
        <path className="stall" d={lines(120, 40, 8, (x) => `M${x} 24V104`) + lines(210, 40, 8, (x) => `M${x} 336V416`)} />
        <path className="stall" d={`M24 175H100M24 275H100${lines(36, 16, 4, (x) => `M${x} 184V266`)}M170 150H380M372 143L382 150L372 157M390 303H220M228 296L218 303L228 310`} />
        {[140, 220, 260, 340].map((x) => car(x, 62))}
        {[230, 270, 390, 430].map((x) => car(x, 378))}
        <path className="wall" d="M20 20H620V420H20Z" />
        {spots.map(({ box: [x, y, width, height], door, icon }, i) => (
          <g key={i}>
            <rect className="wall room" x={x} y={y} width={width} height={height} />
            <DoorSwing at={door} />
            <g transform={`translate(${icon.join(' ')})`}>{icons[rooms[i]]}</g>
          </g>
        ))}
      </g>
    </svg>
  )
}
