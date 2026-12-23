import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const notes = ['0-for-23', 'waiting-isnt-an-error']

test('the site links to every note', async ({ page, request }) => {
  await page.goto('/')
  for (const slug of notes) {
    expect(await page.locator(`a[href="./notes/${slug}/"]`).count()).toBeGreaterThan(0)
    expect((await request.get(`/notes/${slug}/`)).ok()).toBe(true)
  }
})

for (const slug of notes) {
  test(`note ${slug} opens, reads well and links back`, async ({ page, request }) => {
    const problems: string[] = []
    page.on('console', (message) => { if (message.type() === 'error') problems.push(message.text()) })
    page.on('response', (response) => { if (response.status() >= 400) problems.push(`${response.status()} ${response.url()}`) })
    await page.goto(`/notes/${slug}/`, { waitUntil: 'networkidle' })
    await expect(page.getByRole('heading', { level: 1 })).toBeInViewport()
    expect(await page.locator('script').count(), 'a note is a finished page').toBe(0)
    expect(await page.locator('meta[property="og:image"]').getAttribute('content'), 'has its own share picture').toContain(`/notes/${slug}.jpg`)
    expect((await request.get(`/notes/${slug}.jpg`)).headers()['content-type']).toContain('jpeg')

    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze()
    expect(violations.map((v) => `${v.id} on ${v.nodes[0].target}`)).toEqual([])

    const home = await (await request.get('/')).text()
    const hrefs = await page.locator('a[href^="../../"]').evaluateAll((links) => links.map((link) => link.getAttribute('href')!))
    for (const href of new Set(hrefs)) {
      const [path, id] = href.slice(6).split('#')
      expect((await request.get(`/${path}`)).ok(), href).toBe(true)
      if (id) expect(home, href).toContain(`id="${id}"`)
    }

    for (const width of [320, 390, 768, 1100, 1920]) {
      await page.setViewportSize({ width, height: 800 })
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), `${width} wide`).toBeLessThanOrEqual(0)
    }
    expect(problems).toEqual([])
  })
}
