import { awards, community, education, jobs, puzzle, skills, workIntro, type Job } from '../content'
import { DoorsDemo } from './DoorsDemo'
import { Names } from './Names'
import { Photo } from './Photo'
import { Safe } from './Safe'

/* The row says where, when and the best result. Opening it tells the rest, with or without JavaScript. */
function JobRow({ job }: { job: Job }) {
  return (
    <details className="job" id={job.id}>
      <summary>
        <h3>{job.where}</h3>
        <span className="when">{job.dates}</span>
        <span className="role">{job.role}</span>
        <span className="best">{job.best}</span>
      </summary>
      <div className="more">
        <div className="prose">{job.more.map((text) => <p key={text}>{text}</p>)}</div>
        {job.links && <p className="links">{job.links.map((link) => <a className="link" key={link.href} href={link.href}>{link.label}</a>)}</p>}
        {job.photos.length > 0 && <div className="photos">{job.photos.map((photo) => <Photo key={photo.src} {...photo} />)}</div>}
      </div>
    </details>
  )
}

export function Work() {
  return (
    <section className="sheet" id="work" data-km="17" data-view="sheet" aria-labelledby="work-title">
      <div className="inner">
        <h2 id="work-title">Where I’ve worked</h2>
        <p className="intro">{workIntro}</p>
        <div className="jobs">{jobs.map((job) => <JobRow key={job.id} job={job} />)}</div>
      </div>
      <div className="block" id="find-what-the-ai-missed">
        <h3>{puzzle.title}</h3>
        <p className="prose">{puzzle.text}</p>
        <Safe><DoorsDemo /></Safe>
      </div>
    </section>
  )
}

export function Community() {
  return (
    <section className="sheet" id="community" data-km="1.9" data-view="sheet" aria-labelledby="community-title">
      <div className="inner beside">
        <div>
          <h2 id="community-title">{community.heading}</h2>
          <dl className="facts">{community.items.map((item) => <div key={item.title}><dt>{item.title}</dt><dd>{item.detail}</dd></div>)}</dl>
        </div>
        <div>
          <Photo src="outreach-booth" alt="Ernest and three teammates behind a table of satellite models" caption="Satellites at the Surrey City Orchestra’s space concert" />
          <Photo src="mountainhacks" alt="Ernest and another volunteer at a hackathon check-in table" caption="Volunteering at the Mountain Madness hackathon" />
        </div>
      </div>
      <div className="inner beside beside-even">
        <div>
          <h3>School</h3>
          <dl className="facts">{education.map((school) => <div key={school.title}><dt>{school.title}</dt><dd>{school.detail}</dd></div>)}</dl>
          <h3>Tools</h3>
          <dl className="facts">{skills.map((group) => <div key={group.label}><dt>{group.label}</dt><dd><Names>{group.value}</Names></dd></div>)}</dl>
        </div>
        <div>
          <h3>Awards and certifications</h3>
          <dl className="facts">{awards.map((award) => <div key={award.title}><dt>{award.title}</dt><dd>{award.detail}</dd></div>)}</dl>
        </div>
      </div>
    </section>
  )
}
