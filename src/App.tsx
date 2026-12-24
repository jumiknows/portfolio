import { Altitude } from './components/Altitude'
import { Descent } from './components/Descent'
import { Flight } from './components/Flight'
import { Landing, OffTheClock } from './components/Ground'
import { Hero } from './components/Hero'
import { Safe } from './components/Safe'
import { Lightbox } from './components/Lightbox'
import { Projects } from './components/Projects'
import { Ride } from './components/Ride'
import { RideButton } from './components/RideButton'
import { SiteHeader } from './components/SiteHeader'
import { Strip } from './components/Strip'
import { Community, Work } from './components/Work'

export default function App() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Safe quiet><Descent /></Safe>
      <SiteHeader />
      <main id="main">
        <Hero />
        <Altitude id="falling" action={<RideButton />} km={29} title="We’re 30 km up, with about 1% of the air left.">It’s −47 °C out here, so Stitch is sitting on the flight computer to stay warm. <i className="needs-scene">You can pet him.</i></Altitude>
        <Flight />
        <Altitude id="rays" km={19} title="Cosmic rays are strongest around here, at 19 km.">That’s why we brought a Geiger counter.</Altitude>
        <Work />
        <Altitude flyer id="airliners" km={11} title="Planes fly at about 11 km.">That’s me. I forgot my parachute.</Altitude>
        <Projects />
        <Altitude id="clouds" km={2} title="Here come the clouds!">We’re 2 km up and almost home, Stitch.</Altitude>
        <div id="about">
          <Community />
          <OffTheClock />
        </div>
        <Landing />
      </main>
      <Strip />
      <Lightbox />
      <Safe quiet><Ride /></Safe>
    </>
  )
}
