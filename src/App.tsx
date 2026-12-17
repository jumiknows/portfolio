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
      <Safe><Descent /></Safe>
      <SiteHeader />
      <main id="main">
        <Hero />
        <Altitude id="falling" action={<RideButton />} km={29} title="30 km up. About 1% of the air is left.">It’s −47 °C out there, and Stitch is sitting on the flight computer. <i className="needs-scene">You can pet him.</i></Altitude>
        <Flight />
        <Altitude id="rays" km={19} title="19 km. Cosmic rays peak around here.">That’s what the Geiger counter was for.</Altitude>
        <Work />
        <Altitude flyer id="airliners" km={11} title="11 km. Airliners cruise at this height.">That’s me, minus the parachute.</Altitude>
        <Projects />
        <Altitude id="clouds" km={2} title="2 km. Into the clouds.">Nearly home.</Altitude>
        <div id="about">
          <Community />
          <OffTheClock />
        </div>
        <Landing />
      </main>
      <Strip />
      <Lightbox />
      <Safe><Ride /></Safe>
    </>
  )
}
