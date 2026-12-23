/* A small, made-up version of grading the takeoff agents. The project manager's list is the answer
   key, and he has one habit that isn't on any drawing. */
export type Room = 'stairs' | 'garbage' | 'bikes' | 'storage' | 'fan' | 'power' | 'lobby' | 'dogs'
export interface Door { number: number; room: Room }

export const roomName: Record<Room, string> = {
  stairs: 'stairs', garbage: 'garbage room', bikes: 'bike room', storage: 'storage room',
  fan: 'fan room', power: 'electrical room', lobby: 'elevator lobby', dogs: 'dog wash',
}

const plan = (rooms: Room[]): Door[] => rooms.map((room, i) => ({ number: i + 1, room }))
export const buildings: readonly (readonly Door[])[] = [
  plan(['stairs', 'garbage', 'bikes', 'storage', 'stairs', 'fan', 'power', 'lobby']),
  plan(['stairs', 'garbage', 'dogs', 'storage', 'stairs', 'fan', 'power', 'lobby']),
]

const onDrawing = ['3 hinges', '1 lock', '1 closer']
export const extra = '1 kick plate'
/* The rule the AI can be taught: things on wheels bang into the door */
const wheels = new Set<Room>(['garbage', 'bikes', 'storage'])
/* What the project manager does. The dog wash is one more thing nobody wrote down. */
const plated = new Set<Room>([...wheels, 'dogs'])

export const aiList = (door: Door, taught: boolean) => (taught && wheels.has(door.room) ? [...onDrawing, extra] : onDrawing)
export const answerKey = (door: Door) => (plated.has(door.room) ? [...onDrawing, extra] : onDrawing)
export const isRight = (door: Door, taught: boolean) => aiList(door, taught).join() === answerKey(door).join()
export const score = (doors: readonly Door[], taught: boolean) => doors.filter((door) => isRight(door, taught)).length
