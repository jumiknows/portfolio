/* How my home server decides to turn itself off, from its real script. Every 10 minutes it checks if
   anyone needs it, and 6 quiet checks in a row turn it off. The real one also stays on for logins,
   downloads and a loaded AI model. */
export interface House {
  agent: boolean
  backup: boolean
  /* null means the movie app answered with an error */
  movie: boolean | null
}
export type Thing = keyof House

export const checksNeeded = 6
export const minutesApart = 10

/* What needs the server, or null when nothing does. The first version wasn't careful. To it, an error
   from the movie app looked the same as nobody watching. */
export function busyWith(house: House, careful = true): Thing | null {
  if (house.backup) return 'backup'
  if (house.agent) return 'agent'
  if (house.movie ?? careful) return 'movie'
  return null
}

/* How many quiet checks in a row there are after one more check. Anything busy starts the count again. */
export const check = (quiet: number, house: House, careful = true) => (busyWith(house, careful) ? 0 : quiet + 1)

/* Minutes since 10 pm, as a time */
export function clock(minutes: number): string {
  const total = (22 * 60 + minutes) % (24 * 60)
  const hour = Math.floor(total / 60)
  return `${hour % 12 || 12}:${String(total % 60).padStart(2, '0')} ${hour < 12 ? 'am' : 'pm'}`
}
