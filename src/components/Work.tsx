import { awards, community, jobs, oakmont, skills } from '../content'
import { Photo } from './Photo'

export function Work() {
  return (
    <section className="sheet" id="work" data-km="17" data-view="sheet" aria-labelledby="work-title">
      <div className="inner">
        <h2 id="work-title">Where I’ve worked</h2>
      </div>
      <div className="block oakmont">
        <div className="beside">
          <div>
            <h3>{oakmont.title}</h3>
            <p className="role"><b>{oakmont.organization}</b>, {oakmont.role}<br />{oakmont.dates}</p>
            <div className="prose">{oakmont.paragraphs.map((text) => <p key={text}>{text}</p>)}</div>
          </div>
          <Photo src="oakmont-desk" alt="Ernest at his desk behind a laptop covered in stickers" caption="My desk at Oakmont, stickers and all" />
        </div>
        <ol className="flow">{oakmont.flow.map((item) => <li key={item.step}><b>{item.step}</b><span>{item.detail}</span></li>)}</ol>
        <div className="loop prose">{oakmont.loop.map((text) => <p key={text}>{text}</p>)}</div>
        <Photo src="review-app" alt="The takeoff review app: a floor plan with numbered flags on its doors, beside a panel asking the reviewer to decide flag 1" caption="The review app, with a made-up project for the demo" />
        <p className="links">{oakmont.links.map((link) => <a className="link" key={link.href} href={link.href}>{link.label}</a>)}</p>
      </div>
      <div className="inner">
        {jobs.map((job, index) => (
          <article className="job" key={job.organization}>
            <h3>{job.organization}</h3>
            <p className="role">{job.role}<br />{job.dates}</p>
            <ul>{job.points.map((point) => <li key={point}>{point}</li>)}</ul>
            {index === 0 && (
              <div className="photos photos-2">
                <Photo src="ised-trophy" alt="Ernest and two teammates holding golden thumbs-up trophies" caption="Our AI hackathon trophies. We built an inclusion course with Gemini in under six hours" />
                <Photo src="ai-talk" alt="Ernest in suspenders with a briefcase, beside two co-hosts in a lab coat and tie" caption="We dressed up for our AI talk to 300 people" />
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  )
}

export function Community() {
  return (
    <section className="sheet" id="community" data-km="1.9" data-view="sheet" aria-labelledby="community-title">
      <div className="inner">
        <h2 id="community-title">{community.heading}</h2>
        <dl className="pairs">
          {community.items.map((item) => <div key={item.title}><dt>{item.title}</dt><dd>{item.detail}</dd></div>)}
        </dl>
        <div className="photos photos-3">
          <Photo src="outreach-booth" alt="Ernest and three teammates behind a table of satellite models" caption="Satellites at the Surrey City Orchestra’s space concert" />
          <Photo src="mountainhacks" alt="Ernest and another volunteer at a hackathon check-in table" caption="Volunteering at the Mountain Madness hackathon" />
          <Photo src="stormhacks-2025" alt="Ernest and two teammates at a hackathon table with laptops" caption="StormHacks 2025" />
        </div>
      </div>
      <div className="inner">
        <h3>Tools</h3>
        <dl className="pairs">{skills.map((group) => <div key={group.label}><dt>{group.label}</dt><dd>{group.value}</dd></div>)}</dl>
      </div>
      <div className="inner">
        <h3>Awards and certifications</h3>
        <dl className="pairs">{awards.map((award) => <div key={award.title}><dt>{award.title}</dt><dd>{award.detail}</dd></div>)}</dl>
      </div>
    </section>
  )
}
