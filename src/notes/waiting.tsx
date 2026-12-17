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
  title: 'The bug I found two years later',
  summary: 'Our balloon’s code could get stuck forever without ever showing an error.',
  date: 'December 2026',
  still: 'high',
  body: (
    <>
      <div className="beside">
        <div>
          <p>In 2024 our student team wired six sensors to a Raspberry Pi Zero and sent it up to 30&nbsp;km on a weather balloon. Each sensor had its own thread, and every thread handled errors the same way. If something went wrong, it printed the error, waited five seconds and tried again.</p>
          <p>Two years later I went back to read that code, and I found a way it could get stuck without ever showing an error.</p>
        </div>
        <figure>
          <img src={`${root}photos/soldering.webp`} alt="A breadboard and perfboard covered in coloured wires beside a soldering iron" width="900" height="1332" />
          <figcaption>Soldering night, July 2024</figcaption>
        </figure>
      </div>

      <h2>What went wrong</h2>
      <p>The distance sensor works a bit like a bat. It sends out a ping and times how long the echo takes to come back. This is how we waited for that echo:</p>
      <Code caption="ultrasonic_sensor.py, 2024">{before}</Code>
      <p>If the echo never comes back, this loop runs forever. All it takes is one loose wire. Our error handling can’t help either, because waiting doesn’t count as an error. As far as Python can tell, nothing is wrong and it just keeps waiting.</p>
      <p>That logger would never write another line, and nobody can press restart at 30&nbsp;km. The only clue would be a file that stopped growing.</p>

      <h2>Then I found it again</h2>
      <p>Once I knew what to look for, I found the same kind of bug in a second place. Five of our six loggers locked their file once, then kept writing forever without letting go. A seventh thread was supposed to read the newest line from every file. It needed the same locks, so it got stuck waiting too.</p>
      <p>That one didn’t even need a loose wire. It could happen every time we ran the program.</p>

      <h2>How I fixed it</h2>
      <p>The fix is pretty small. Every wait for a pin now has a time limit, and running out of time is a real error:</p>
      <Code caption="ultrasonic.py, 2026">{after}</Code>
      <p>Now the error handling can do its job. It closes the sensor, marks it as degraded and starts a fresh one five seconds later. The other five sensors keep going like nothing happened.</p>
      <p>I used a monotonic clock for the time limit because it only counts forward. The Pi Zero has no battery to keep time while it’s off, so its normal clock can jump once it finds out what day it is.</p>

      <h2>Catching the ones I missed</h2>
      <p>A time limit fixes the bug I know about, but there could be others. So every sensor also reports when it last gave a reading. If that was too long ago it gets marked as stale, even if there was never an error.</p>
      <p>This is the health check ten seconds after the distance sensor is unplugged and the GPS freezes. The sensors are fake, but the code watching them is real:</p>
      <table className="health">
        <thead><tr><th scope="col">Sensor</th><th scope="col">State</th><th scope="col">Samples</th><th scope="col">Detail</th></tr></thead>
        <tbody>
          {health.map((row) => <tr key={row.sensor} data-state={row.state}><th scope="row">{row.sensor}</th><td>{row.state}</td><td>{row.samples}</td><td>{row.detail}</td></tr>)}
        </tbody>
      </table>
      <p>One sensor failed with an error and the other just stopped talking, and you can spot both of them here. Once they’re plugged back in, they’re healthy again within a few seconds.</p>

      <h2>Testing it without a Pi</h2>
      <p>I didn’t want a test that sits around waiting for a broken wire. So the wait takes its pin and its clock as inputs, and the test gives it a pin that never changes and a clock that skips ahead. Then it checks that the loop ends. All 15 tests finish in under a second.</p>

      <h2>What’s left to do</h2>
      <p>The new version hasn’t flown yet. So far it has only met fake sensors, so it needs some time on a real Pi first.</p>
      <p>I also know about at least one more wait with no time limit. Three of the sensors share the same two wires, so they take turns using a lock. If one of them freezes while it has the lock, the other two get stuck behind it. The health check would show all three as stale, but nothing restarts them yet. That’s what I want to fix next.</p>
      <p>Now when I write code that waits for something, I also ask myself what happens if the answer never comes.</p>

      <p className="links">
        <a className="link" href={`${root}#flight`}>Try unplugging the sensor</a>
        <a className="link" href={repo}>Balloon4 code</a>
        <a className="link" href={`${repo}/blob/main/legacy/2024/Code/ULTRASONIC/ultrasonic_sensor.py`}>The 2024 code</a>
      </p>
    </>
  ),
}
