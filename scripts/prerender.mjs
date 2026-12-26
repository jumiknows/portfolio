/* Writes the rendered page into dist/index.html, so link previews, crawlers and
   resume-screening tools see the content without running JavaScript. */
import { existsSync } from 'node:fs'
import { copyFile, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { build } from 'vite'

await build({ logLevel: 'warn', build: { ssr: 'src/entry-server.tsx', outDir: 'dist-ssr', copyPublicDir: false } })
const { render, renderNotes } = await import('../dist-ssr/entry-server.js')
const page = await readFile('dist/index.html', 'utf8')
const empty = '<div id="root"></div>'
if (!page.includes(empty)) throw new Error('dist/index.html has no empty root to fill')

/* The two fonts in the first screen load with the page instead of after the stylesheet. */
const assets = await readdir('dist/assets')
const fontFile = (start) => {
  const file = assets.find((name) => name.startsWith(start) && name.endsWith('.woff2'))
  if (!file) throw new Error(`No built font starts with ${start}`)
  return file
}
const font = (start) => `<link rel="preload" as="font" type="font/woff2" crossorigin href="./assets/${fontFile(start)}" />`
/* GitHub Pages can't send headers, so the policy goes in the page. Nothing loads from other sites. */
const policy = "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; object-src 'none'; base-uri 'self'; form-action 'none'"
const head = [
  `<meta http-equiv="Content-Security-Policy" content="${policy}" />`,
  font('anybody-latin-standard'), font('atkinson-hyperlegible-next-latin-wght'),
  '<link rel="preload" as="image" href="./scene/still-hero.webp" media="(min-width: 62.0625rem), (orientation: landscape)" />',
  '<link rel="preload" as="image" href="./scene/still-hero-tall.webp" media="(max-width: 62rem) and (orientation: portrait)" />',
].join('\n    ')

await writeFile('dist/index.html', page
  .replace(empty, () => `<div id="root">${render()}</div>`)
  .replace('<meta charset="UTF-8" />', (charset) => `${charset}\n    ${head}`))

/* The resume used to be called resume.pdf. Links already sent out still open it. */
await copyFile('dist/Ernest-Wong-Resume.pdf', 'dist/resume.pdf')

/* A broken link can be any address, so this page asks for its fonts by their full path */
const face = (family, start, range) => `@font-face { font-family: '${family}'; font-display: swap; ${range} src: url('/portfolio/assets/${fontFile(start)}') format('woff2'); }`
const lost = await readFile('dist/404.html', 'utf8')
if (!lost.includes('<style>')) throw new Error('404.html has nowhere to put its fonts')
await writeFile('dist/404.html', lost.replace('<style>', `<style>
      ${face('Site heading', 'anybody-latin-standard', 'font-weight: 100 900; font-stretch: 50% 150%;')}
      ${face('Site body', 'atkinson-hyperlegible-next-latin-wght', 'font-weight: 200 800;')}`))

/* Notes are finished pages. They carry no script, so they open fast and read anywhere. */
const site = 'https://jumiknows.github.io/portfolio/'
const styles = assets.find((name) => /^index-.*\.css$/.test(name))
const escape = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const notes = renderNotes()
for (const note of notes) {
  const address = `${site}notes/${note.slug}/`
  const card = existsSync(`dist/notes/${note.slug}.jpg`) ? `notes/${note.slug}.jpg` : 'og.jpg'
  const up = (tag) => tag.replace('href="./', 'href="../../')
  await mkdir(`dist/notes/${note.slug}`, { recursive: true })
  await writeFile(`dist/notes/${note.slug}/index.html`, `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta http-equiv="Content-Security-Policy" content="${policy.replace("script-src 'self' 'wasm-unsafe-eval'", "script-src 'none'")}" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <meta name="theme-color" content="#0a1430" />
    <title>${escape(note.title)} | Ernest Wong</title>
    <meta name="author" content="Ernest Wong" />
    <meta name="description" content="${escape(note.summary)}" />
    <meta property="og:type" content="article" />
    <meta property="og:title" content="${escape(note.title)}" />
    <meta property="og:description" content="${escape(note.summary)}" />
    <meta property="og:url" content="${address}" />
    <meta property="og:image" content="${site}${card}" />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="canonical" href="${address}" />
    <link rel="icon" href="../../favicon.ico" sizes="32x32" />
    <link rel="icon" href="../../payload-icon.svg" type="image/svg+xml" />
    <link rel="apple-touch-icon" href="../../apple-touch-icon.png" />
    ${up(font('anybody-latin-standard'))}
    ${up(font('atkinson-hyperlegible-next-latin-wght'))}
    <link rel="stylesheet" href="../../assets/${styles}" />
  </head>
  <body>${note.html}</body>
</html>
`)
}

/* Search engines read this list. Add the address to Google Search Console once. */
const addresses = [site, ...notes.map((note) => `${site}notes/${note.slug}/`)]
await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${addresses.map((address) => `  <url><loc>${address}</loc></url>`).join('\n')}
</urlset>
`)
await rm('dist-ssr', { recursive: true })
console.log(`Prerendered dist/index.html and ${notes.length} note${notes.length === 1 ? '' : 's'}`)
