import { air, geigerCounts } from './air.ts'

/* The two Balloon4 loggers, ported from Python so you can pull cables out of them.
   2024: legacy/2024/Code. 2026: src/balloon4/worker.py, health.py and hardware.py. */

export const sensors = ['temperature', 'environment', 'imu', 'geiger', 'gps', 'ultrasonic'] as const
export type SensorName = (typeof sensors)[number]
export type Version = '2024' | '2026'
export type State = 'logging' | 'retrying' | 'stuck'

export interface Status { state: State; reading: string; error: string; samples: number; retryIn: number }

const address: Partial<Record<SensorName, string>> = { temperature: '0x18', environment: '0x77', imu: '0x4a' }
const retrySeconds = 5
const interval = (name: SensorName) => (name === 'ultrasonic' ? 0.2 : 1)

interface Worker { samples: number; nextAt: number; reading: string; error: string; stuck: boolean }

export class FlightComputer {
  readonly version: Version
  readonly plugged: Record<SensorName, boolean>
  private readonly workers: Record<SensorName, Worker>
  private now = 0

  constructor(version: Version, plugged?: Record<SensorName, boolean>) {
    this.version = version
    this.plugged = plugged ?? (Object.fromEntries(sensors.map((name) => [name, true])) as Record<SensorName, boolean>)
    this.workers = Object.fromEntries(sensors.map((name) => [name, { samples: 0, nextAt: 0, reading: '', error: '', stuck: false }])) as unknown as Record<SensorName, Worker>
  }

  advance(seconds: number, km: number): void {
    this.now += seconds
    for (const name of sensors) {
      const worker = this.workers[name]
      // A loop with no exit never comes back, even once the cable is in again
      while (!worker.stuck && worker.nextAt <= this.now) this.step(name, worker, km)
    }
  }

  private step(name: SensorName, worker: Worker, km: number): void {
    if (!this.plugged[name]) {
      if (name === 'ultrasonic' && this.version === '2024') { worker.stuck = true; return }
      const error = name === 'ultrasonic' ? 'TimeoutError: no echo after 0.05 s' : address[name] ? `No I2C device at address ${address[name]}` : ''
      if (error) {
        worker.error = error
        worker.nextAt += retrySeconds
        return
      }
    }
    worker.error = ''
    worker.samples += 1
    worker.reading = this.read(name, km)
    worker.nextAt += interval(name)
  }

  private read(name: SensorName, km: number): string {
    const { celsius, hpa } = air(km)
    const wobble = Math.sin(this.now * 1.7 + sensors.indexOf(name))
    switch (name) {
      case 'temperature': return `${(celsius + wobble * 0.2).toFixed(1).replace('-', '−')} °C`
      case 'environment': return `${hpa.toFixed(hpa < 100 ? 1 : 0)} hPa`
      case 'imu': return `${(9.8 + wobble * 0.6).toFixed(2)} m/s²`
      // These two can’t tell a loose cable from a quiet sensor. Both versions log zeros or no fix.
      case 'geiger': return `${this.plugged.geiger ? Math.max(0, geigerCounts(km) + wobble).toFixed(0) : 0} counts/s`
      case 'gps': return this.plugged.gps ? `${Math.round(km * 1000).toLocaleString('en-CA')} m` : 'no fix'
      case 'ultrasonic': return `${(31 + wobble * 0.4).toFixed(1)} cm`
    }
  }

  status(name: SensorName): Status {
    const worker = this.workers[name]
    const state: State = worker.stuck ? 'stuck' : worker.error ? 'retrying' : 'logging'
    return { state, reading: worker.reading, error: worker.error, samples: worker.samples, retryIn: Math.max(0, Math.ceil(worker.nextAt - this.now)) }
  }
}
