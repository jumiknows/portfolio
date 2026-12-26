import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { links } from '../content'
import { aiList, answerKey, buildings, extra, isRight, roomName, score, type Door } from '../lib/doors'
import { GaragePlan, size, spots } from './GaragePlan'

const guesses = [
  { guess: 'It can’t read the drawing', reply: 'It can. It found every door, and the hinges, locks and closers are all right. The drawing never mentions a kick plate.' },
  { guess: 'It needs a smarter model', reply: 'A smarter model gets the same drawing, and the answer still isn’t on it.' },
  { guess: 'He knows something it doesn’t', reply: 'That’s it. Bins, bikes and carts bang into those doors, so he always adds a metal plate at the bottom. He had just never needed to write it down.' },
] as const
const rightGuess = guesses.length - 1

/* Grade the AI's list against the project manager's, find out why it's wrong, and try the fix somewhere new. */
export function DoorsDemo() {
  const news = useRef<HTMLParagraphElement>(null)
  const [building, setBuilding] = useState(0)
  const [taught, setTaught] = useState(false)
  const [picked, setPicked] = useState(2)
  const [guess, setGuess] = useState<number | null>(null)

  const doors = buildings[building]
  const elsewhere = building > 0
  const door = doors[picked - 1]
  const right = score(doors, taught)

  // Each step ends with a button at the bottom, and the news is at the top. Bring people back up to it.
  function move(next: { building: number; taught: boolean; picked: number }) {
    flushSync(() => {
      setBuilding(next.building)
      setTaught(next.taught)
      setPicked(next.picked)
      setGuess(null)
    })
    news.current?.focus({ preventScroll: true })
    if (news.current && news.current.getBoundingClientRect().top < 60) news.current.scrollIntoView({ block: 'start' })
  }

  const place = ({ number }: Door) => {
    const [x, y] = spots[number - 1].tag
    return { left: `${((elsewhere ? size.width - x : x) / size.width) * 100}%`, top: `${(y / size.height) * 100}%` }
  }

  return (
    <div className="puzzle doors">
      <p className="ask" role="status" tabIndex={-1} ref={news}>
        {!taught && `The AI got ${right} of the ${doors.length} doors right. Pick a red one to see what it missed.`}
        {taught && !elsewhere && `Now it gets all ${right}. That’s easy, because the rule came from this building.`}
        {elsewhere && `This one is new to it, and it got ${right} of ${doors.length}. What did it miss this time?`}
      </p>
      <div>
        <div className="plan">
          <GaragePlan rooms={doors.map((item) => item.room)} flip={elsewhere} />
          <img src="./scene/stitch-asleep.webp" alt="" width="495" height="640" loading="lazy" style={{ left: `${elsewhere ? 48.6 : 45.3}%` }} />
          {doors.map((item) => (
            <button
              key={item.number} type="button" style={place(item)} aria-pressed={item.number === picked} data-wrong={!isRight(item, taught)}
              aria-label={`Door ${item.number}, ${roomName[item.room]}, ${isRight(item, taught) ? 'right' : 'wrong'}`} onClick={() => setPicked(item.number)}
            >{item.number}</button>
          ))}
        </div>
        <p className="fine">The building and the rule are made up. The cat is real.</p>
      </div>
      <div className="check">
        <h4>Door {door.number}, {roomName[door.room]}</h4>
        <div className="lists">
          {[{ who: 'The AI', list: aiList(door, taught) }, { who: 'Project manager', list: answerKey(door) }].map(({ who, list }) => (
            <div key={who}>
              <b>{who}</b>
              <ul>{list.map((part) => <li key={part}>{part === extra && !isRight(door, taught) ? <mark>{part}</mark> : part}</li>)}</ul>
            </div>
          ))}
        </div>
        {!taught && (
          <>
            <p><b>Why did it miss them?</b></p>
            <div className="choices" role="group" aria-label="Why did it miss them?">
              {guesses.map((item, i) => <button key={item.guess} type="button" aria-pressed={i === guess} onClick={() => setGuess(i)}>{item.guess}</button>)}
            </div>
            <p className="reply" role="status">{guess !== null && guesses[guess].reply}</p>
            {guess === rightGuess && <button className="button button-main" type="button" onClick={() => move({ building: 0, taught: true, picked })}>Teach the AI his rule</button>}
          </>
        )}
        {taught && !elsewhere && <button className="button button-main" type="button" onClick={() => move({ building: 1, taught: true, picked: 3 })}>Try a building it has never seen</button>}
        {elsewhere && (
          <>
            <p>Wet dogs scratch at the door, so he adds a plate there too. There’s always one more thing nobody wrote down. That’s why I graded the real agents on 7 past projects instead of one.</p>
            <p>To see the real thing, open the <a className="link" href={links.reviewApp}>review app</a> and press “Try the demo job”.</p>
            <button className="button" type="button" onClick={() => move({ building: 0, taught: false, picked: 2 })}>Start over</button>
          </>
        )}
      </div>
    </div>
  )
}
