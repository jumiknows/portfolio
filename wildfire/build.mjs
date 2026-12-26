/* Puts one real week of wildfires on the same map squares as the ESPER model, and writes
   src/wildfireWeek.json for the game and the note.

     node wildfire/build.mjs <folder with github.com/jumiknows/dubhacks-2026>

   fires-2026-10.csv is every wildfire (type WF) in Washington from October 10 to 17, 2026, in the
   National Interagency Fire Center's WFIGS Incident Locations, read on December 23, 2026.
   The model's picks are the files it wrote to data/risk/ on October 18, 2026. */
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const esper = process.argv[2]
if (!esper) throw new Error('Pass the folder that holds dubhacks-2026')
const json = async (path) => JSON.parse(await readFile(join(esper, path), 'utf8'))

/* Longitude and latitude to the model's flat map (EPSG:5070), in 10 km squares */
const rad = Math.PI / 180, e = 0.0818191910428
const q = (lat) => { const s = Math.sin(lat * rad); return (1 - e * e) * (s / (1 - e * e * s * s) - Math.log((1 - e * s) / (1 + e * s)) / (2 * e)) }
const m = (lat) => Math.cos(lat * rad) / Math.sqrt(1 - e * e * Math.sin(lat * rad) ** 2)
const n = (m(29.5) ** 2 - m(45.5) ** 2) / (q(45.5) - q(29.5))
const c = m(29.5) ** 2 + n * q(29.5)
const rho = (lat) => (6378137 * Math.sqrt(c - n * q(lat))) / n
const place = (lon, lat) => {
  const turn = n * (lon + 96) * rad
  return [(rho(lat) * Math.sin(turn)) / 1e4, (rho(23) - rho(lat) * Math.cos(turn)) / 1e4]
}

const grid = await json('data/risk/grid.json')
const cells = grid.cellIds.map((id) => id.slice(6).split('_').map(Number))
const west = Math.min(...cells.map(([col]) => col)), north = Math.max(...cells.map(([, row]) => row))
// Columns count from the west and rows from the north, so the top left square is 0,0
const flip = ([col, row]) => [col - west, north - row]
const inside = new Set(cells.map((cell) => flip(cell).join()))

// Every square's published corners have to land where this maths puts them
grid.polygons.forEach((corners, i) => {
  const [x, y] = [0, 1].map((k) => corners.slice(0, 4).reduce((sum, corner) => sum + place(...corner)[k], 0) / 4)
  if (Math.floor(x) !== cells[i][0] || Math.floor(y) !== cells[i][1]) throw new Error(`Square ${grid.cellIds[i]} is out of place`)
})

// Washington as runs of squares: [row, first column, how many]
const land = []
for (const [col, row] of cells.map(flip).toSorted((a, b) => a[1] - b[1] || a[0] - b[0])) {
  const last = land.at(-1)
  if (last && last[0] === row && last[1] + last[2] === col) last[2] += 1
  else land.push([row, col, 1])
}

const local = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' })
const fires = (await readFile(new URL('fires-2026-10.csv', import.meta.url), 'utf8')).trim().split('\n').slice(1).map((line) => {
  const [when, lon, lat, cause] = line.split(',')
  const [x, y] = place(+lon, +lat)
  return { date: local.format(+when * 1000), square: flip([Math.floor(x), Math.floor(y)]), cause }
})

const days = []
const reasons = new Set()
let near = 0
for (let day = 10; day <= 16; day++) {
  const date = `2026-10-${day}`
  const { cells: risk } = await json(`data/risk/${date}.json`)
  const order = risk.rank.map((rank, i) => [rank, i]).toSorted((a, b) => a[0] - b[0]).map(([, i]) => i)
  order.slice(0, 20).forEach((i) => reasons.add(risk.top[i][0][0]))
  const names = order.map((i) => flip(cells[i]).join())
  // Two reports from the same square on the same day are one fire, the way the model's own test counts them
  const today = [...new Set(fires.filter((fire) => fire.date === date).map((fire) => fire.square.join()))]
  for (const square of today) {
    if (!inside.has(square)) throw new Error(`A fire on ${date} is outside the map`)
    if (names.indexOf(square) < 100) near++
  }
  days.push({ date, picks: names.slice(0, 20).map((s) => s.split(',').map(Number)), fires: today.map((s) => s.split(',').map(Number)) })
}

const towns = { Seattle: [-122.33, 47.61], Spokane: [-117.42, 47.66], Yakima: [-120.51, 46.6], Bellingham: [-122.48, 48.75], Wenatchee: [-120.31, 47.42], Vancouver: [-122.66, 45.63] }
const week = {
  columns: Math.max(...cells.map(([col]) => col)) - west + 1, rows: north - Math.min(...cells.map(([, row]) => row)) + 1,
  // How far the flat map leans here. Turning it back by this much puts north at the top.
  lean: +(-n * (-120.7 + 96)).toFixed(1),
  land, days,
  towns: Object.entries(towns).map(([name, [lon, lat]]) => { const [x, y] = place(lon, lat); return { name, at: [+(x - west).toFixed(1), +(north + 1 - y).toFixed(1)] } }),
}
await writeFile(new URL('../src/wildfireWeek.json', import.meta.url), `${JSON.stringify(week)}\n`)

const all = days.flatMap((day) => day.fires.map((square) => ({ square: square.join(), caught: day.picks.some((pick) => pick.join() === square.join()) })))
const ranked2 = days.at(-1).picks[1].join()
console.log(`${cells.length} squares, ${all.length} fires, the model caught ${all.filter((fire) => fire.caught).length}`)
console.log(`${near} started in that day's top 100 squares`)
console.log(`Main reason behind every pick: ${[...reasons].join(', ')}`)
console.log(`Next day in its second favourite square: ${fires.some((fire) => fire.date === '2026-10-17' && fire.square.join() === ranked2)}`)
