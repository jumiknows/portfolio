/* International Standard Atmosphere up to 32 km, plus a fit for cosmic radiation. */
const layers = [
  { base: 0, temperature: 288.15, pressure: 1013.25, lapse: -6.5 },
  { base: 11, temperature: 216.65, pressure: 226.32, lapse: 0 },
  { base: 20, temperature: 216.65, pressure: 54.749, lapse: 1 },
]

export function air(km: number): { celsius: number; hpa: number } {
  // The standard is defined in geopotential height, slightly less than distance above the sea
  const z = Math.min(32, Math.max(0, km))
  const h = (6356.766 * z) / (6356.766 + z)
  const layer = layers.findLast((l) => h >= l.base)!
  const rise = h - layer.base
  const kelvin = layer.temperature + layer.lapse * rise
  const hpa = layer.lapse === 0
    ? layer.pressure * Math.exp((-34.1632 * rise) / layer.temperature)
    : layer.pressure * (kelvin / layer.temperature) ** (-34.1632 / layer.lapse)
  return { celsius: kelvin - 273.15, hpa }
}

/* How wide the balloon is, compared with its width at 30 km. The gas inside spreads out as the air
   outside gets thinner, so on the ground it's only a quarter as wide. */
const spread = (km: number) => { const { celsius, hpa } = air(km); return (celsius + 273.15) / hpa }
export const balloonWidth = (km: number): number => Math.cbrt(spread(km) / spread(30))

/* Rough counts per second for a small Geiger tube. Cosmic rays peak near 19 km. */
export function geigerCounts(km: number): number {
  return 0.4 + 14 * Math.exp(-(((km - 19) / (km > 19 ? 14 : 6.2)) ** 2))
}
