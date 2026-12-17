import { flight, links } from '../content'
import { FlightComputerDemo } from './FlightComputerDemo'
import { Photo } from './Photo'
import { Safe } from './Safe'

export function Flight() {
  const { balloon, rewrite, satellite } = flight
  return (
    <section className="sheet" id="flight" data-km="27" data-view="sheet" aria-labelledby="flight-title">
      <div className="inner">
        <h2 id="flight-title">{flight.heading}</h2>
        <p className="intro">{flight.intro}</p>
      </div>
      <div className="inner beside beside-even">
        <div>
          <h3>{balloon.title}</h3>
          <div className="prose">{balloon.paragraphs.map((text) => <p key={text}>{text}</p>)}</div>
          <p className="links"><a className="link" href={balloon.link.href}>{balloon.link.label}</a></p>
        </div>
        <Photo src="payload" alt="The Balloon4 payload on a table: a foam box held together with yellow tape, with its orange and red parachute" caption="The real payload. Yes, that’s what’s falling" />
      </div>
      <div className="inner beside beside-even">
        <div>
          <h3>{rewrite.title}</h3>
          <div className="prose">{rewrite.paragraphs.map((text) => <p key={text}>{text}</p>)}</div>
          <p className="links"><a className="link" href={links.waitingNote}>Read how I found it</a></p>
        </div>
        <Photo src="balloon-review" alt="The balloon team around a screen that reads Balloon 4 CDR" caption="Our critical design review, May 2024" />
      </div>
      <Safe message="This demo stopped working. The code link above still does."><FlightComputerDemo ask={rewrite.ask} /></Safe>
      <div className="inner">
        <h3>{satellite.title}</h3>
        <div className="prose">{satellite.paragraphs.map((text) => <p key={text}>{text}</p>)}</div>
        <p className="links">{satellite.links.map((link) => <a className="link" key={link.href} href={link.href}>{link.label}</a>)}</p>
        <div className="photos photos-2">
          <Photo src="cubesat" alt="CubeSat electronics and camera bolted to a round metal test fixture" caption="Hardware testing with ESA" />
          <Photo src="cleanroom" alt="Two team members in cleanroom suits and hair nets assembling a cube-shaped satellite" caption="Teammates assembling ALEASAT in the cleanroom" />
        </div>
      </div>
      <Photo className="bleed" src="satellite-team" alt="Members of the satellite team on stone steps, arms crossed" caption="Two universities, one satellite. UBC Orbit and SFU Satellite Design Team, June 2024" />
    </section>
  )
}
