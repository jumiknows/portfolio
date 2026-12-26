import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { links } from '../content'
import { calm, cue } from '../lib/descent'
import { isPaused } from '../lib/motion'
import { busyWith, check, checksNeeded, clock, minutesApart, type House, type Thing } from '../lib/sleep'
import { HomePicture } from './HomePicture'

const things: readonly { id: Thing; name: string; ask: string }[] = [
  { id: 'agent', name: 'AI agent', ask: 'Is an agent working?' },
  { id: 'backup', name: 'Backup', ask: 'Is a backup running?' },
  { id: 'movie', name: 'Movie', ask: 'Is someone watching a movie?' },
]
const everythingOn: House = { agent: true, backup: true, movie: true }
/* Someone is watching, but the movie app only answers with an error */
const movieAppBroken: House = { agent: false, backup: false, movie: null }

/* Switch off everything that keeps the server awake, then break one of its checks and decide what it should do. */
export function SleepDemo() {
  const news = useRef<HTMLParagraphElement>(null)
  const [house, setHouse] = useState(everythingOn)
  const [minutes, setMinutes] = useState(0)
  const [quiet, setQuiet] = useState(0)
  // What to do about the error, once there is one
  const [answer, setAnswer] = useState<'off' | 'on' | null>(null)

  const broken = house.movie === null
  const asleep = quiet === checksNeeded
  const on = things.filter(({ id }) => house[id])
  const waiting = !asleep && !busyWith(house)

  // With nothing left to do, the checks go by on their own
  useEffect(() => {
    if (!waiting) return
    const atOnce = calm() || isPaused()
    const timer = window.setTimeout(() => {
      const next = atOnce ? checksNeeded : check(quiet, house)
      setQuiet(next)
      setMinutes(minutes + (next - quiet) * minutesApart)
      if (next === checksNeeded) cue('purr')
    }, atOnce ? 0 : 550)
    return () => window.clearTimeout(timer)
  }, [waiting, quiet, minutes, house])

  function press(id: Thing) {
    if (asleep || broken) return
    const next = { ...house, [id]: !house[id] }
    setHouse(next)
    if (busyWith(next)) setQuiet(0)
  }

  // These buttons are under the picture and the news is above it, so bring people back up to it
  function start(next: House, at: number) {
    flushSync(() => { setHouse(next); setMinutes(at); setQuiet(0); setAnswer(null) })
    news.current?.focus({ preventScroll: true })
    if (news.current && news.current.getBoundingClientRect().top < 60) news.current.scrollIntoView({ block: 'start' })
  }

  return (
    <div className="puzzle sleep">
      <p className="ask" role="status" tabIndex={-1} ref={news}>
        {broken && 'Someone’s watching a movie, but the movie app is broken. When the server checks, all it gets is an error. What should it do?'}
        {asleep && `It’s ${clock(minutes)}. Nobody needed it for an hour, so it turned itself off.`}
        {waiting && 'Nobody needs it now. After 6 quiet checks in a row, it turns itself off.'}
        {on.length === 3 && 'Three things are keeping my server awake. Switch them off.'}
        {on.length === 2 && 'Two things are still keeping it awake.'}
        {on.length === 1 && `Only the ${on[0].id === 'agent' ? 'AI agent' : on[0].id} is keeping it awake now.`}
      </p>
      <div className="house">
        <HomePicture agent={house.agent} backup={house.backup} movie={house.movie ?? answer !== 'off'} power={!asleep && answer !== 'off'} asleep={asleep} minutes={minutes} />
        <div className="house-switches">
          {things.map(({ id, name }) => {
            const lit = house[id] ?? answer !== 'off'
            return <button key={id} type="button" role="switch" aria-checked={lit} aria-disabled={asleep || broken} onClick={() => press(id)}>{name}<span aria-hidden="true">{lit ? 'On' : 'Off'}</span></button>
          })}
        </div>
      </div>
      <div className="check">
        <h4>Check at {clock(minutes)}</h4>
        <ul className="asks">
          {things.map(({ id, ask }) => <li key={id}>{ask} {house[id] === null ? <strong>Error</strong> : house[id] ? <mark>Yes</mark> : <b>No</b>}</li>)}
        </ul>
        {!broken && (
          <>
            <p className="quiet-checks">Quiet checks in a row: <b>{quiet} of {checksNeeded}</b></p>
            <div className="ticks" aria-hidden="true">{Array.from({ length: checksNeeded }, (_, i) => <span key={i} data-on={i < quiet} />)}</div>
          </>
        )}
        {asleep && (
          <>
            <p>I can wake it up from my phone. A Raspberry Pi that’s always on sends the signal, and it’s back in about 90 seconds.</p>
            <button className="button button-main" type="button" onClick={() => start(movieAppBroken, minutes + 60)}>Wake it up</button>
          </>
        )}
        {broken && (
          <>
            <div className="choices" role="group" aria-label="What should it do?">
              <button type="button" aria-pressed={answer === 'off'} onClick={() => setAnswer('off')}>Turn off. Nobody said yes.</button>
              <button type="button" aria-pressed={answer === 'on'} onClick={() => setAnswer('on')}>Stay on. It can’t tell.</button>
            </div>
            <p className="reply" role="status">
              {answer === 'off' && 'That’s what my first version would have done. It counted the error as a no, so it could have turned off halfway through someone’s movie. It showed up while I was testing.'}
              {answer === 'on' && 'That’s how it works now. If it can’t tell, it stays on. Wasting a bit of power is better than ruining someone’s movie.'}
            </p>
            {answer === 'on' && (
              <>
                <p>My flight computer had the opposite problem. It <a className="link" href={links.waitingNote}>waited forever for an answer</a> that never came.</p>
                <button className="button" type="button" onClick={() => start(everythingOn, 0)}>Start over</button>
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}
