import { useEffect, useRef, useState } from 'react'
import { altitude } from '../lib/descent'
import { FlightComputer, sensors, type SensorName, type Status, type Version } from '../lib/flightComputer'

const labels: Record<SensorName, { name: string; part: string }> = {
  temperature: { name: 'Temperature', part: 'MCP9808' },
  environment: { name: 'Pressure', part: 'BME680' },
  imu: { name: 'Acceleration', part: 'BNO08X' },
  geiger: { name: 'Radiation', part: 'Geiger tube' },
  gps: { name: 'GPS altitude', part: 'Serial GPS' },
  ultrasonic: { name: 'Distance', part: 'Ultrasonic' },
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

function describe(status: Status) {
  if (status.state === 'stuck') return 'Still waiting for an echo'
  if (status.state === 'retrying') return `${status.error}. Retry in ${status.retryIn} s`
  return `${status.samples} ${status.samples === 1 ? 'sample' : 'samples'}`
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
    <div className="block computer" ref={root}>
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
          const status = rows[i]
          return (
            <li key={name} data-state={status.state}>
              <b>{labels[name].name}</b>
              <span className="part">{labels[name].part}</span>
              <span className="reading">{status.reading || 'starting'}</span>
              <span className="state">{describe(status)}</span>
              <button type="button" onClick={() => toggle(name)} aria-label={`${plugged ? 'Unplug' : 'Plug in'} ${labels[name].name}`}>{plugged ? 'Unplug' : 'Plug in'}</button>
            </li>
          )
        })}
      </ul>
      <pre tabIndex={0} role="group" aria-label={`The ${version} code that waits for the echo`}><code>{code[version]}</code></pre>
      <p className="verdict" role="status">
        {stuck ? 'The old code is still waiting for an echo that got lost, so plugging the sensor back in does nothing. Only a restart fixes it.' : 'The readings follow your height on this page, so they change as you scroll.'}
      </p>
    </div>
  )
}
