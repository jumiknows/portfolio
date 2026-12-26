import week from '../wildfireWeek.json' with { type: 'json' }

/* One real week of wildfires in Washington, on the same map squares as the ESPER model.
   wildfire/build.mjs says where the numbers come from. */
export type Square = readonly [column: number, row: number]

export const days = week.days as unknown as readonly { date: string; picks: Square[]; fires: Square[] }[]
export const fires = days.flatMap((day) => day.fires)
export const crewLimit = 5

const name = ([column, row]: Square) => `${column},${row}`
const ground = week.land.flatMap(([row, first, count]) => Array.from({ length: count }, (_, i): Square => [first + i, row]))
const onGround = new Set(ground.map(name))
export const squares = ground.length

/* The state's outline as one path, a strip at a time */
export const outline = week.land.map(([row, first, count]) => `M${first} ${row}h${count}v1h-${count}z`).join('')

/* The model's flat map leans over this far west, so the drawing is turned until north is up */
const middle = [week.columns / 2, week.rows / 2] as const
export const upright = `rotate(${-week.lean} ${middle.join(' ')})`
export const frame = { x: -2, y: 3, width: 60, height: 40 }
const turn = (-week.lean * Math.PI) / 180
// Spokane sits right under the model's favourite squares, so its name goes to the left
export const towns = week.towns.filter((town) => ['Bellingham', 'Seattle', 'Yakima', 'Spokane'].includes(town.name)).map(({ name: town, at: [x, y] }) => {
  const [dx, dy] = [x - middle[0], y - middle[1]]
  return {
    name: town,
    beside: town === 'Spokane',
    left: ((dx * Math.cos(turn) - dy * Math.sin(turn) + middle[0] - frame.x) / frame.width) * 100,
    top: ((dx * Math.sin(turn) + dy * Math.cos(turn) + middle[1] - frame.y) / frame.height) * 100,
  }
})
export function townNear([column, row]: Square): string {
  const far = ({ at: [x, y] }: (typeof week.towns)[number]) => Math.hypot(x - column - 1, y - row - 1)
  return week.towns.toSorted((a, b) => far(a) - far(b))[0].name
}

/* A crew watches a block of four squares, named by its top left one */
export const watched = ([column, row]: Square): Square[] => [[column, row], [column + 1, row], [column, row + 1], [column + 1, row + 1]]

export function fits(at: Square, crews: readonly Square[]): boolean {
  const taken = new Set(crews.flatMap(watched).map(name))
  return watched(at).every((square) => onGround.has(name(square)) && !taken.has(name(square)))
}

/* The free block closest to where someone tapped, unless they tapped well out to sea */
export function nearest(x: number, y: number, crews: readonly Square[]): Square | null {
  const far = ([column, row]: Square) => Math.hypot(column + 1 - x, row + 1 - y)
  const best = ground.filter((at) => far(at) < 4 && fits(at, crews)).toSorted((a, b) => far(a) - far(b))
  return best[0] ?? null
}

/* Stitch doesn't look at the map */
export function stitchPicks(random: () => number = Math.random): Square[] {
  const crews: Square[] = []
  while (crews.length < crewLimit) {
    const at = ground[Math.floor(random() * ground.length)]
    if (fits(at, crews)) crews.push(at)
  }
  return crews
}

export function caught(crews: readonly Square[]): Square[] {
  const seen = new Set(crews.flatMap(watched).map(name))
  return fires.filter((fire) => seen.has(name(fire)))
}

export const dayName = (date: string) =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString('en-CA', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' })
