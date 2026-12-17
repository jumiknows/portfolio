import { Code, root, type Note } from './NotePage'

const repo = 'https://github.com/jumiknows/Balloon4-Flight-Computer'

const before = `try:
    ...
    while GPIO.input(self.ECHO_PIN) == 0:
        pass
    ...
except Exception as e:
    print(f"Error logging ultrasonic sensor: {e}")
    time.sleep(5)  # Wait before retrying`

const after = `deadline = monotonic() + timeout_seconds
while read_level() != target:
    if monotonic() >= deadline:
        raise TimeoutError(...)`

// Printed by health.py in the repo at its normal settings, with fake sensors standing in for the real ones
const health = [
  { sensor: 'environment', state: 'Healthy', samples: 30, detail: 'last sample 1.0s ago' },
  { sensor: 'geiger', state: 'Healthy', samples: 30, detail: 'last sample 1.0s ago' },
  { sensor: 'gps', state: 'Stale', samples: 20, detail: 'last sample 11.0s ago' },
  { sensor: 'imu', state: 'Healthy', samples: 30, detail: 'last sample 1.0s ago' },
  { sensor: 'temperature', state: 'Healthy', samples: 30, detail: 'last sample 1.0s ago' },
  { sensor: 'ultrasonic', state: 'Degraded', samples: 100, detail: 'TimeoutError: GPIO did not reach level 1 before timeout' },
]

export const waiting: Note = {
  slug: 'waiting-isnt-an-error',
  title: 'Waiting isn’t an error',
  summary: 'The bug our balloon’s error handling could never catch.',
  date: 'December 2026',
  still: 'high',
  body: (
    <>
      <div className="beside">
        <div>
          <p>In 2024 our student team wired six sensors to a Raspberry Pi Zero, for a weather balloon that reached 30&nbsp;km. Each sensor had its own thread, and every thread had the same safety net. If something raised an error, print it, wait five seconds and try again.</p>
          <p>In 2026 I went back and read that code. The safety net had a hole in it.</p>
        </div>
        <figure>
          <img src={`${root}photos/soldering.webp`} alt="A breadboard and perfboard covered in coloured wires beside a soldering iron" width="900" height="1332" />
          <figcaption>Soldering night, July 2024</figcaption>
        </figure>
      </div>

      <h2>The loop with no exit</h2>
      <p>The distance sensor works like a bat. It sends out a ping and times the echo. This is how we waited for that echo:</p>
      <Code caption="ultrasonic_sensor.py, 2024">{before}</Code>
      <p>If the echo never comes, the loop never ends. A loose wire is enough. And the safety net underneath never runs, because as far as Python can tell, nothing went wrong. No error was raised. The code is just waiting.</p>
      <p>That logger never writes another line, and nobody can press restart at 30&nbsp;km. The only sign is a file that stops growing.</p>

      <h2>It was there twice</h2>
      <p>Once I knew what to look for, I found it again. Five of our six loggers locked their file once, then kept writing forever without letting go. A seventh thread was meant to read back the newest line of every file. It needed the same locks, so it waited too.</p>
      <p>That one didn’t need a loose wire. It could happen on every run.</p>

      <h2>Give every wait a deadline</h2>
      <p>The fix is small. Every wait for a pin now has a time limit, and running out of time is a real error:</p>
      <Code caption="ultrasonic.py, 2026">{after}</Code>
      <p>Now the safety net works. The worker closes the sensor, marks it as degraded, and builds a fresh one five seconds later. The other five never notice.</p>
      <p>The clock matters too. A monotonic clock only counts forward. The Pi Zero has no battery to keep time while it’s off, so its normal clock can jump when it finds out what day it is.</p>

      <h2>Then assume you missed one</h2>
      <p>A deadline fixes the hang I know about. For the ones I don’t, every sensor also reports when it last gave a reading. If that gets too old it’s marked stale, even though no error ever happened.</p>
      <p>Here’s the health check ten seconds after the distance sensor is unplugged and the GPS freezes. The sensors are fake. The code watching them is real:</p>
      <table className="health">
        <thead><tr><th scope="col">Sensor</th><th scope="col">State</th><th scope="col">Samples</th><th scope="col">Detail</th></tr></thead>
        <tbody>
          {health.map((row) => <tr key={row.sensor} data-state={row.state}><th scope="row">{row.sensor}</th><td>{row.state}</td><td>{row.samples}</td><td>{row.detail}</td></tr>)}
        </tbody>
      </table>
      <p>One sensor failed loudly. The other just went quiet, and you can still see it. Plug them back in and both are healthy again within a few seconds.</p>

      <h2>Test the echo that never comes</h2>
      <p>Nobody wants a test that waits around for a broken wire. So the wait takes its pin and its clock as inputs. The test hands it a pin that never changes and a clock that skips ahead, and checks that the loop ends. All 15 tests finish in under a second, with no Pi in the room.</p>

      <h2>What’s still missing</h2>
      <p>The new version hasn’t flown. It has only met fake sensors, and it needs time on a real Pi first.</p>
      <p>There’s also at least one wait left without a deadline. Three of the sensors share the same two wires, so they take turns using a lock. If one freezes while it’s holding that lock, the other two freeze behind it. The health check would show all three as stale, but nothing restarts them yet. That’s next.</p>
      <p>I used to ask what happens if this fails. Now I also ask what happens if it never comes back.</p>

      <p className="links">
        <a className="link" href={`${root}#flight`}>Unplug the sensor yourself</a>
        <a className="link" href={repo}>Balloon4 code</a>
        <a className="link" href={`${repo}/blob/main/legacy/2024/Code/ULTRASONIC/ultrasonic_sensor.py`}>The 2024 loop</a>
      </p>
    </>
  ),
}
