import type { ReactNode } from 'react'
import { links } from '../content'

export interface Note {
  slug: string
  title: string
  /** The line under the title, and the description in search results and link previews */
  summary: string
  date: string
  /** Which still from the fall sits behind the page */
  still: 'high' | 'mid' | 'low'
  body: ReactNode
}

// Notes live two folders down, at notes/<slug>/
export const root = '../../'

const sections = [
  { id: 'flight', label: 'Flight' },
  { id: 'work', label: 'Work' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
] as const

/* Each line knows its own indent, so a long line wraps under itself on a phone. */
export function Code({ caption, children }: { caption: string; children: string }) {
  const lines = children.split('\n')
  return (
    <figure>
      <pre><code>{lines.map((line, i) => <span key={i} data-indent={line.search(/\S/)}>{line}{i < lines.length - 1 && '\n'}</span>)}</code></pre>
      <figcaption>{caption}</figcaption>
    </figure>
  )
}

/* A plain page with no script. prerender.mjs writes each one to its own folder. */
export function NotePage({ note, others }: { note: Note; others: readonly Note[] }) {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="descent" aria-hidden="true">
        <picture className="is-shown">
          <source media="(max-width: 62rem) and (orientation: portrait)" srcSet={`${root}scene/still-${note.still}-tall.webp`} />
          <img src={`${root}scene/still-${note.still}.webp`} alt="" />
        </picture>
      </div>
      <header className="site-header note-header">
        <a className="brand" href={root} translate="no">Ernest Wong</a>
        <nav aria-label="Main">
          {sections.map(({ id, label }) => <a key={id} href={`${root}#${id}`}>{label}</a>)}
          <a href={root + links.resume.slice(2)}>Resume</a>
        </nav>
      </header>
      <main id="main">
        <article>
          <header className="note-top">
            <h1 className="tape"><span>{note.title}</span></h1>
            <p className="tape tape-small"><span>{note.summary}</span></p>
          </header>
          <div className="sheet note">
            <div className="inner">
              <p className="role">Ernest Wong, {note.date}</p>
              {note.body}
            </div>
          </div>
        </article>
        <footer className="note-end">
          <p className="tape"><span>What would you do differently?</span></p>
          <p className="email-line"><a className="email" href={`mailto:${links.email}`}>{links.email}</a></p>
          <div className="actions">
            <a className="button button-main" href={root}>Back to my portfolio</a>
            {others.map((other) => <a className="button" key={other.slug} href={`${root}notes/${other.slug}/`}>Next: {other.title}</a>)}
          </div>
        </footer>
      </main>
    </>
  )
}
