import { StrictMode } from 'react'
import { renderToStaticMarkup, renderToString } from 'react-dom/server'
import App from './App'
import { notes } from './notes'
import { NotePage } from './notes/NotePage'

export const render = () => renderToString(<StrictMode><App /></StrictMode>)

export const renderNotes = () => notes.map((note) => ({
  slug: note.slug,
  title: note.title,
  summary: note.summary,
  still: note.still,
  html: renderToStaticMarkup(<NotePage note={note} others={notes.filter((other) => other !== note)} />),
}))
