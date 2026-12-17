import { useRef } from 'react'
import { links, profile, quick } from '../content'
import { calm, cue } from '../lib/descent'
import { MotionButton } from './MotionButton'
import { RideButton } from './RideButton'

export function Hero() {
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useRef<HTMLHeadingElement>(null)

  function pop() {
    cue('pop')
    window.setTimeout(() => {
      document.getElementById('falling')?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' })
    }, calm() ? 0 : 1300)
  }

  // Browsers focus the first button, which scrolls a phone past the photo. Start at the heading.
  function openQuick() {
    dialog.current?.showModal()
    title.current?.focus({ preventScroll: true })
    if (dialog.current) dialog.current.scrollTop = 0
  }

  return (
    <section className="hero" id="top" data-km="30" data-view="hero">
      <h1><span>{profile.greeting}<b className="surname">{profile.surname}</b>.</span> <span>{profile.headline}</span></h1>
      <div className="hero-facts">
        <h2 className="hero-lead">Internships</h2>
        <ul className="hero-jobs">
          {profile.jobs.map((job) => <li key={job.where}><b>{job.where}</b><span>{job.what}</span><span className="when">{job.when}</span></li>)}
        </ul>
        <p>{profile.proof}</p>
        {profile.facts.map((fact) => <p key={fact}>{fact}</p>)}
        <p className="hero-links">
          <a className="link" href={links.github}>GitHub</a>
          <a className="link" href={links.linkedin}>LinkedIn</a>
          <a className="link" href={`mailto:${links.email}`}>Email</a>
        </p>
      </div>
      <div className="actions">
        <a className="button button-main" href={links.resume}>Resume (PDF)</a>
        <button className="button" type="button" onClick={openQuick}>30-second version</button>
        <RideButton />
        <button className="button pop" type="button" onClick={pop}>Pop the balloon</button>
        <MotionButton className="button narrow-only" />
      </div>
      <dialog className="quick" ref={dialog} aria-labelledby="quick-title" onClick={(event) => { if (event.target === dialog.current) dialog.current.close() }}>
        <div>
          <img src="./photos/ernest.webp" alt="Ernest Wong, smiling in a red SFU shirt" width="900" height="900" loading="lazy" />
          <h2 id="quick-title" ref={title} tabIndex={-1}>Ernest, in 30 seconds</h2>
          <dl>
            {quick.map((row) => <div key={row.label}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}
            <div><dt>Read</dt><dd><a className="link" href={links.waitingNote}>Waiting isn’t an error</a>, on a bug our balloon’s error handling could never catch</dd></div>
          </dl>
          <div className="actions">
            <a className="button button-main" href={links.resume}>Resume (PDF)</a>
            <a className="button" href={links.github}>GitHub</a>
            <a className="button" href={links.linkedin}>LinkedIn</a>
            <a className="button" href={`mailto:${links.email}`}>Email</a>
            <button className="button" type="button" onClick={() => dialog.current?.close()}>Close</button>
          </div>
        </div>
      </dialog>
    </section>
  )
}
