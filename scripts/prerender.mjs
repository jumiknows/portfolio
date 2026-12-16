/* Writes the rendered page into dist/index.html, so link previews, crawlers and
   resume-screening tools see the content without running JavaScript. */
import { readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { build } from 'vite'

await build({ logLevel: 'warn', build: { ssr: 'src/entry-server.tsx', outDir: 'dist-ssr', copyPublicDir: false } })
const { render } = await import('../dist-ssr/entry-server.js')
const page = await readFile('dist/index.html', 'utf8')
const empty = '<div id="root"></div>'
if (!page.includes(empty)) throw new Error('dist/index.html has no empty root to fill')

/* The two fonts in the first screen load with the page instead of after the stylesheet. */
const assets = await readdir('dist/assets')
const font = (start) => {
  const file = assets.find((name) => name.startsWith(start) && name.endsWith('.woff2'))
  if (!file) throw new Error(`No built font starts with ${start}`)
  return `<link rel="preload" as="font" type="font/woff2" crossorigin href="./assets/${file}" />`
}
/* GitHub Pages can't send headers, so the policy goes in the page. Nothing loads from other sites. */
const policy = "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; object-src 'none'; base-uri 'self'; form-action 'none'"
const head = [
  `<meta http-equiv="Content-Security-Policy" content="${policy}" />`,
  font('anybody-latin-standard'), font('atkinson-hyperlegible-next-latin-wght'),
  '<link rel="preload" as="image" href="./scene/still-hero.webp" media="(min-width: 62.0625rem)" />',
  '<link rel="preload" as="image" href="./scene/still-hero-tall.webp" media="(max-width: 62rem)" />',
].join('\n    ')

await writeFile('dist/index.html', page
  .replace(empty, () => `<div id="root">${render()}</div>`)
  .replace('<meta charset="UTF-8" />', (charset) => `${charset}\n    ${head}`))
await rm('dist-ssr', { recursive: true })
console.log('Prerendered dist/index.html')
