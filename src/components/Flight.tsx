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
        <div className="beside beside-even">
          <p className="intro">{flight.intro}</p>
          <Photo src="satellite-team" alt="Members of the satellite team on stone steps, arms crossed" caption="UBC Orbit and the SFU Satellite Design Team, June 2024" />
        </div>
      </div>
      <div className="inner beside beside-even">
        <div>
          <h3>{balloon.title}</h3>
          <p className="prose">{balloon.text}</p>
          <p className="links"><a className="link" href={balloon.link.href}>{balloon.link.label}</a></p>
        </div>
        <Photo src="payload" alt="The Balloon4 payload on a table: a foam box held together with yellow tape, with its orange and red parachute" caption="The real payload. It’s mostly foam and tape" />
      </div>
      <div className="block">
        <h3>{rewrite.title}</h3>
        <p className="prose">{rewrite.text}</p>
        <p className="links"><a className="link" href={links.waitingNote}>Read the full story</a></p>
        <Safe message="This demo stopped working. The code link above still does."><FlightComputerDemo ask={rewrite.ask} /></Safe>
      </div>
      <div className="inner beside beside-even">
        <div>
          <h3>{satellite.title}</h3>
          <p className="prose">{satellite.text}</p>
          <p className="links">{satellite.links.map((link) => <a className="link" key={link.href} href={link.href}>{link.label}</a>)}</p>
        </div>
        <Photo src="cubesat" alt="CubeSat electronics and camera bolted to a round metal test fixture" caption="Hardware testing with ESA" />
      </div>
    </section>
  )
}
