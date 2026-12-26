import { links, morePhotos, wall } from '../content'
import { calm, cue } from '../lib/descent'
import { Photo } from './Photo'
import { RideButton } from './RideButton'

export function OffTheClock() {
  return (
    <section className="sheet" data-km="1" data-view="sheet" aria-labelledby="ground-title">
      <div className="inner">
        <h2 id="ground-title">When I’m not coding</h2>
        <p className="intro">I go fishing, build LEGO, take photos and travel when I can. I’m also a certified cat dad.</p>
      </div>
      <div className="wall">{wall.map((photo) => <Photo key={photo.src} {...photo} />)}</div>
      <details className="more-photos">
        <summary>{morePhotos.length} more photos</summary>
        <div className="wall">{morePhotos.map((photo) => <Photo key={photo.src} {...photo} />)}</div>
      </details>
    </section>
  )
}

/* On a phone these words are in front of him, so go up to where you can see him */
function petStitch() {
  cue('purr')
  const landing = document.getElementById('contact')
  if (!landing || !document.body.classList.contains('scene-live') || !window.matchMedia('(max-width: 62rem) and (orientation: portrait)').matches) return
  window.scrollTo({ top: landing.getBoundingClientRect().top + window.scrollY, behavior: calm() ? 'instant' : 'smooth' })
}

export function Landing() {
  return (
    <section className="landing" id="contact" data-km="0.4" data-view="sea" aria-labelledby="contact-title">
      <h2 className="tape" id="contact-title"><span>Thanks for falling with us!</span></h2>
      <p className="tape tape-small"><span>If you’re hiring for summer 2028, starting something new or need one more person for a hackathon, I’d love to hear from you. Let’s build something meaningful and have fun along the way~</span></p>
      <p className="email-line"><a className="email" href={`mailto:${links.email}`}>{links.email}</a></p>
      <div className="actions">
        <a className="button button-main" href={links.resume}>Resume (PDF)</a>
        <a className="button" href={links.github}>GitHub</a>
        <a className="button" href={links.linkedin}>LinkedIn</a>
        <button className="button" type="button" onClick={petStitch}>Pet Stitch</button>
        <RideButton label="Ride back up with Stitch" />
      </div>
      <details>
        <summary>How this page works</summary>
        <p>The view is drawn live in your browser with WebGL. The coastline comes from survey data and the main summits are at their real heights. The slopes in between are simulated erosion, and the downtown towers are just boxes.</p>
        <p>The sky works out how sunlight scatters through the air at your height, so it goes from black to blue as you fall. The sun goes down on the way, so you always land at sunset.</p>
        <p>If your device can’t draw it, or you’ve asked for less motion, you get pictures instead.</p>
        <p><a className="link" href="https://github.com/jumiknows/portfolio">Source code</a></p>
      </details>
    </section>
  )
}
