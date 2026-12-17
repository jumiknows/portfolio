/* Makes the pictures LinkedIn and chat apps show when someone shares the site or a note.
   Run after a build, then build again: npm run cards. Set CHROME_PATH to use a Chrome you already have. */
import { mkdir, readdir } from 'node:fs/promises'
import { chromium } from '@playwright/test'
import { preview } from 'vite'

const port = 4180
const server = await preview({ preview: { port, strictPort: true } })
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH })
const context = await browser.newContext({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' })
const page = await context.newPage()
const save = async (path) => {
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path, type: 'jpeg', quality: 86 })
  console.log(path)
}

await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle' })
await page.addStyleTag({ content: `
  .site-header, .strip, .hero .actions, .hero-lead, .hero-jobs, .hero-links, .hero-facts p:nth-of-type(1) { display: none !important }
  .surname { display: inline !important }
  .hero { min-height: 0; height: 630px; padding: 44px 48px }
  .hero h1 { max-width: 13em; font-size: 56px }
  .hero-facts { max-width: none; padding: 20px 28px; font-size: 24px }` })
await save('public/og.jpg')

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
  })
  await save(`public/notes/${entry.name}.jpg`)
}
await browser.close()
await server.close()
