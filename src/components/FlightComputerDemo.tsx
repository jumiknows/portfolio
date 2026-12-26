import { useEffect, useRef, useState } from 'react'
import { altitude } from '../lib/descent'
import { FlightComputer, sensors, type SensorName, type Status, type Version } from '../lib/flightComputer'
import { CodeLines } from './CodeLines'

const labels: Record<SensorName, string> = {
  temperature: 'Temperature', environment: 'Pressure', imu: 'Acceleration',
  geiger: 'Radiation', gps: 'GPS altitude', ultrasonic: 'Distance',
}

const code: Record<Version, string> = {
  2024: `# wait for the echo
while GPIO.input(self.ECHO_PIN) == 0:
    pass`,
  2026: `# wait for the echo, but not forever
deadline = monotonic() + timeout_seconds
while read_level() != target:
    if monotonic() >= deadline:
        raise TimeoutError(...)`,
}

const blank: Status = { state: 'logging', reading: '', error: '', samples: 0, retryIn: 0 }

/* Always two short lines, so nothing below moves when a sensor fails */
function describe({ state, reading, error, samples, retryIn }: Status) {
  if (state === 'retrying') return { news: error, count: `retry in ${retryIn} s` }
  const count = `${samples} ${samples === 1 ? 'sample' : 'samples'}`
  return { news: state === 'stuck' ? 'Still waiting for an echo' : reading || 'starting', count }
}

export function FlightComputerDemo({ ask }: { ask: string }) {
  const root = useRef<HTMLDivElement>(null)
  const computer = useRef(new FlightComputer('2024'))
  const [version, setVersion] = useState<Version>('2024')
  const [rows, setRows] = useState<Status[]>(() => sensors.map(() => blank))
  const [unplugged, setUnplugged] = useState<readonly SensorName[]>([])

  useEffect(() => {
    let timer = 0
    const tick = () => {
      computer.current.advance(0.2, altitude())
      setRows(sensors.map((name) => computer.current.status(name)))
    }
    const watch = new IntersectionObserver(([entry]) => {
      window.clearInterval(timer)
      if (entry.isIntersecting) timer = window.setInterval(tick, 200)
    })
    watch.observe(root.current!)
    return () => { watch.disconnect(); window.clearInterval(timer) }
  }, [])

  function boot(next: Version) {
    computer.current = new FlightComputer(next)
    setVersion(next)
    setUnplugged([])
    setRows(sensors.map(() => blank))
  }

  function toggle(name: SensorName) {
    const out = !unplugged.includes(name)
    computer.current.plugged[name] = !out
    setUnplugged(out ? [...unplugged, name] : unplugged.filter((item) => item !== name))
    setRows(sensors.map((sensor) => computer.current.status(sensor)))
  }

  const stuck = rows[sensors.indexOf('ultrasonic')].state === 'stuck'
  return (
    <div className="computer" ref={root}>
      <p className="ask">{ask}</p>
      <div className="choices" role="group" aria-label="Flight software version">
        {(['2024', '2026'] as const).map((item) => (
          <button key={item} type="button" aria-pressed={item === version} onClick={() => boot(item)}>{item} code</button>
        ))}
        <button type="button" onClick={() => boot(version)}>Restart</button>
      </div>
      <ul className="sensors">
        {sensors.map((name, i) => {
          const plugged = !unplugged.includes(name)
          const { news, count } = describe(rows[i])
          return (
            <li key={name} data-state={rows[i].state}>
              <p><b>{labels[name]}</b> <span className="count">{count}</span></p>
              <p className="reading">{news}</p>
              <button type="button" onClick={() => toggle(name)} aria-label={`${plugged ? 'Unplug' : 'Plug in'} ${labels[name]}`}>{plugged ? 'Unplug' : 'Plug in'}</button>
            </li>
          )
        })}
      </ul>
      <pre role="group" aria-label={`The ${version} code that waits for the echo`}><CodeLines>{code[version]}</CodeLines></pre>
      <p className="verdict" role="status">
        {stuck ? 'The old code is still waiting for an echo that got lost, so plugging the sensor back in does nothing. Only a restart fixes it.' : 'The readings follow your height on this page, so they change as you scroll.'}
      </p>
    </div>
  )
}
