import { desk, links, morePhotos, wall } from '../content'
import { cue } from '../lib/descent'
import { Photo } from './Photo'

export function OffTheClock() {
  return (
    <section className="sheet" data-km="1" data-view="sheet" aria-labelledby="ground-title">
      <div className="inner beside beside-even beside-middle">
        <div>
          <h2 id="ground-title">Off the clock</h2>
          <p className="intro">I fish, build LEGO, travel when I can, and answer to a cat named Stitch.</p>
        </div>
        <Photo {...desk} />
      </div>
      <div className="wall">{wall.map((photo) => <Photo key={photo.src} {...photo} />)}</div>
      <details className="more-photos">
        <summary>{morePhotos.length} more photos</summary>
        <div className="wall">{morePhotos.map((photo) => <Photo key={photo.src} {...photo} />)}</div>
      </details>
    </section>
  )
}

export function Landing() {
  return (
    <section className="landing" id="contact" data-km="0.4" data-view="sea" aria-labelledby="contact-title">
      <h2 className="tape" id="contact-title"><span>Catch me when I land</span></h2>
      <p className="tape tape-small"><span>Hiring for summer 2028, starting something small, or one person short for a hackathon? Write to me.</span></p>
      <p className="email-line"><a className="email" href={`mailto:${links.email}`}>{links.email}</a></p>
      <div className="actions">
        <a className="button button-main" href={links.resume}>Resume (PDF)</a>
        <a className="button" href={links.github}>GitHub</a>
        <a className="button" href={links.linkedin}>LinkedIn</a>
        <button className="button" type="button" onClick={() => cue('purr')}>Pet Stitch</button>
      </div>
      <details>
        <summary>How this page works</summary>
        <p>The view is drawn live with WebGL. The coastline is survey data and the main summits are at their real heights. The slopes between them are simulated erosion, and the downtown towers are stand-ins.</p>
        <p>The sky is sunlight scattered through air at your altitude, which is why it goes from black to blue.</p>
        <p>If your device can’t draw the scene, or you’ve asked for less motion, you get stills instead.</p>
        <p><a className="link" href="https://github.com/jumiknows/portfolio">Source code</a></p>
      </details>
    </section>
  )
}
