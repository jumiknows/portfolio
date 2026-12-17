/* Makes the picture that LinkedIn and chat apps show for each note.
   Run after a build: npm run cards. Set CHROME_PATH to use a Chrome you already have. */
import { mkdir, readdir } from 'node:fs/promises'
import { chromium } from '@playwright/test'
import { preview } from 'vite'

const port = 4180
const server = await preview({ preview: { port, strictPort: true } })
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH })
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
await mkdir('public/notes', { recursive: true })
for (const entry of await readdir('dist/notes', { withFileTypes: true })) {
  if (!entry.isDirectory()) continue
  await page.goto(`http://localhost:${port}/notes/${entry.name}/`, { waitUntil: 'networkidle' })
  await page.addStyleTag({ content: `
    .site-header, .note, .note-end { display: none }
    .note-top { height: 630px; padding: 48px; gap: 20px }
    .note-top h1 { max-width: 11em; font-size: 68px }
    .note-top .tape-small { font-size: 30px }` })
  await page.evaluate(() => {
    const name = document.querySelector('.note-top .tape-small').cloneNode(true)
    name.firstChild.textContent = 'Ernest Wong'
    document.querySelector('.note-top').prepend(name)
    return document.fonts.ready
  })
  await page.screenshot({ path: `public/notes/${entry.name}.jpg`, type: 'jpeg', quality: 86 })
  console.log(`public/notes/${entry.name}.jpg`)
}
await browser.close()
await server.close()
