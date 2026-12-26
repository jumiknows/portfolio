import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const isPhone = (page: Page) => (page.viewportSize()?.width ?? 0) < 992

/* The page hides whatever sticks out sideways, so no scroll bar gives away words that are cut off */
const cutOff = (page: Page) => page.evaluate(() => [...document.querySelectorAll('main *, header *')].filter((element) => {
  const { left, right, width, height } = element.getBoundingClientRect()
  return width > 1 && height > 1 && (left < -1 || right > window.innerWidth + 1) && element.checkVisibility() && !element.closest('svg, dialog, .timeline, .flyer')
}).map((element) => `${element.tagName} ${element.textContent?.slice(0, 30)}`))

async function scrollThrough(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += window.innerHeight) {
      window.scrollTo(0, y)
      await new Promise((done) => setTimeout(done, 60))
    }
  })
}

test.beforeEach(async ({ page }) => {
  const problems: string[] = []
  page.on('pageerror', (error) => problems.push(error.message))
  page.on('console', (message) => { if (message.type() === 'error') problems.push(message.text()) })
  page.on('response', (response) => { if (response.status() >= 400) problems.push(`${response.status()} ${response.url()}`) })
  Object.assign(page, { problems })
  await page.goto('/')
})

test.afterEach(({ page }) => {
  expect((page as Page & { problems: string[] }).problems).toEqual([])
})

test('the first screen says who, what, when and how to reach him', async ({ page }) => {
  await expect(page.getByRole('heading', { level: 1 })).toContainText(isPhone(page) ? 'Hi, I’m Ernest Wong.' : 'Hi, I’m Ernest.', { useInnerText: true })
  for (const fact of [/graduating December 2028/, /internships for summer 2028/, /release setup for 50\+.government apps/]) await expect(page.locator('.hero-facts').getByText(fact)).toBeInViewport()
  // On a short phone the button sits just below, so the one in the header has to be there
  await expect(page.getByRole('link', { name: /^Resume/ }).first()).toBeInViewport()
})

// The box of facts once covered Stitch on phones, and he's the first thing people remember
test('Stitch is in view on the first screen of every phone', async ({ page }) => {
  for (const [width, height] of [[360, 640], [390, 664], [412, 839]] as const) {
    await page.setViewportSize({ width, height })
    // His ears are about a third of the way down and the box he sits on ends just before halfway
    const headlineEnds = await page.locator('.hero h1 b span').evaluate((words) => words.getBoundingClientRect().bottom)
    const factsStart = await page.locator('.hero-facts').evaluate((box) => box.getBoundingClientRect().top)
    expect(headlineEnds / height, `${width} wide: the headline stays above him`).toBeLessThan(0.34)
    expect(factsStart / height, `${width} wide: the facts start below him`).toBeGreaterThan(0.48)
  }
})

test('his full name shows once on the first screen', async ({ page }) => {
  const shown = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('header a, .hero h1, .hero p')]
    .filter((element) => element.checkVisibility() && element.innerText.includes('Ernest Wong')).length)
  expect(shown).toBe(1)
  await expect(page.locator('.hero').getByRole('link', { name: 'GitHub' })).toBeInViewport()
  await expect(page.locator('.hero').getByRole('heading', { name: 'Internships' })).toBeInViewport()
})

test('every resume link opens the PDF', async ({ page }) => {
  const links = page.getByRole('link', { name: /^Resume/, includeHidden: true })
  expect(await links.count()).toBeGreaterThanOrEqual(3)
  for (const link of await links.all()) await expect(link).toHaveAttribute('href', './Ernest-Wong-Resume.pdf')
})

// resume.pdf is the old name. Links already sent out have to keep working.
test('the resume is a real PDF under both names', async ({ page, request }) => {
  const [named, old] = await Promise.all(['Ernest-Wong-Resume.pdf', 'resume.pdf'].map(async (name) => {
    const response = await request.get(new URL(name, page.url()).href)
    expect(response.headers()['content-type']).toContain('pdf')
    return response.body()
  }))
  expect(named.subarray(-1024).toString('latin1')).toContain('%%EOF')
  expect(old.equals(named)).toBe(true)
})

test('sound starts on the first click and stays muted once muted', async ({ page }) => {
  const heading = page.getByRole('heading', { level: 1 })
  await page.waitForLoadState('networkidle')
  await expect(page.getByRole('button', { name: 'Play sound' })).toBeVisible()
  await heading.click()
  await page.getByRole('button', { name: 'Mute sound' }).click()
  await expect(page.getByRole('button', { name: 'Play sound' })).toBeVisible()
  await heading.click()
  await expect(page.getByRole('button', { name: 'Play sound' })).toBeVisible()
  await page.reload({ waitUntil: 'networkidle' })
  await heading.click()
  await expect(page.getByRole('button', { name: 'Play sound' })).toBeVisible()
})

test('opening a resume or a profile never starts the sound', async ({ page }) => {
  await page.waitForLoadState('networkidle')
  await page.evaluate(() => document.addEventListener('click', (event) => { if ((event.target as Element).closest('a')) event.preventDefault() }))
  for (const name of ['GitHub', 'LinkedIn', 'Email']) await page.locator('.hero').getByRole('link', { name }).click()
  await page.locator('.hero').getByRole('link', { name: 'Resume (PDF)' }).click()
  await expect(page.getByRole('button', { name: 'Play sound' })).toBeVisible()
  await page.getByRole('heading', { level: 1 }).click()
  await expect(page.getByRole('button', { name: 'Mute sound' })).toBeVisible()
})

test('the altitude strip takes you to each height', async ({ page }) => {
  const strip = page.getByRole('navigation', { name: 'Fall to a height' })
  if (isPhone(page)) { await expect(strip).toBeHidden(); return }
  for (const [stop, words] of [['11 km', /Planes fly at/], ['0 km', /Thanks for falling/], ['30 km', /build software/]] as const) {
    await strip.getByRole('link', { name: stop, exact: true }).click()
    await expect(page.getByText(words).first()).toBeInViewport()
    await expect(strip.getByRole('link', { name: stop, exact: true })).toHaveAttribute('aria-current', 'true')
  }
})

// The test machines have no graphics card, so this checks everything on the ride except the picture
test('you can ride with Stitch to the sea and come back to the same place', async ({ page }) => {
  // Some machines start the scene, find it slow and stop it, which would end the ride halfway through
  await page.addInitScript(() => {
    const real = HTMLCanvasElement.prototype.getContext as (...args: unknown[]) => unknown
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...args: unknown[]) { return args[0] === 'webgl2' ? null : real.apply(this, args) } as typeof HTMLCanvasElement.prototype.getContext
  })
  await page.reload()
  const start = page.locator('.hero').getByRole('button', { name: 'Ride with Stitch' })
  await expect(start, 'needs the live scene').toBeHidden()
  await page.evaluate(() => document.body.classList.add('scene-live'))
  await start.click()
  const place = await page.evaluate(() => window.scrollY)
  const ride = page.getByRole('dialog', { name: 'Riding with Stitch' })
  await expect(ride.getByText('Stitch is ready for launch')).toBeInViewport()
  await expect(page.getByRole('heading', { level: 1 })).toBeHidden()
  for (const button of await ride.getByRole('button').all()) await expect(button).toBeInViewport({ ratio: 1 })
  // Popping the balloon on the way up starts the fall from the same height. Paused, only the arrow keys move it.
  // It pauses before the audit, because on a busy machine the balloon would climb too high in the meantime.
  await ride.getByRole('button', { name: 'Pause motion' }).click()
  const { violations } = await new AxeBuilder({ page }).include('.ride').analyze()
  expect(violations.map((v) => v.id)).toEqual([])
  for (let i = 0; i < 12; i += 1) await page.keyboard.press('ArrowDown')
  await expect(ride.getByText('Up through the clouds')).toBeVisible()
  await page.evaluate(() => window.dispatchEvent(new CustomEvent('cue', { detail: 'pop' })))
  await expect(ride.getByText('Planes fly at this height')).toBeVisible()
  await ride.getByRole('button', { name: 'Play motion' }).click()
  await ride.getByRole('button', { name: '30 km', exact: true }).click()
  await expect(ride.getByText('Pop! We made it to 30 km')).toBeVisible()
  await ride.getByRole('button', { name: '0 km', exact: true }).click()
  await expect(ride.getByText('Splashdown')).toBeVisible()
  await expect(ride.getByRole('link', { name: 'Email Ernest' })).toBeInViewport()
  await page.keyboard.press('Escape')
  await expect(ride).toBeHidden()
  expect(await page.evaluate(() => window.scrollY)).toBeCloseTo(place, 0)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(start).toBeFocused()
})

// Phones once stretched every opened photo to its full height
test('an opened photo keeps its shape and fits the screen', async ({ page }) => {
  for (const name of [/duck/i, /satellite/i, /LEGO/i]) {
    const photo = page.locator('.photo').filter({ visible: true }).and(page.getByRole('button', { name })).first()
    await photo.click()
    const image = page.locator('.lightbox img')
    await expect(image).toBeInViewport({ ratio: 1 })
    await expect.poll(() => image.evaluate((img: HTMLImageElement) => Math.abs(img.width / img.height / (img.naturalWidth / img.naturalHeight) - 1))).toBeLessThan(0.02)
    await expect(page.locator('.lightbox').getByRole('button', { name: 'Close' })).toBeInViewport({ ratio: 1 })
    await page.keyboard.press('Escape')
  }
})

// Cropping to a fixed shape once cut two co-hosts out of their own photo
test('no photo is cropped', async ({ page }) => {
  const cropped = await page.evaluate(async () => {
    const panels = document.querySelectorAll<HTMLElement>('.panel')
    panels.forEach((panel) => { panel.removeAttribute('hidden'); panel.dataset.open = 'true' })
    document.querySelectorAll('details').forEach((details) => { details.open = true })
    const photos = [...document.querySelectorAll<HTMLImageElement>('.photo img, .card img')]
    const bad: string[] = []
    for (const photo of photos) {
      photo.loading = 'eager'
      await photo.decode()
      const box = (photo.closest('.photo') ?? photo).getBoundingClientRect()
      if (Math.abs(box.width / box.height / (photo.naturalWidth / photo.naturalHeight) - 1) > 0.02) bad.push(photo.src)
    }
    return bad
  })
  expect(cropped).toEqual([])
})

// A page that jumps under the mouse turns a click on one thing into a click on another
test('nothing jumps while you scroll', async ({ page }) => {
  const headings = () => page.evaluate(async () => {
    await document.fonts.ready
    return [...document.querySelectorAll('main h2, main h3')].filter((heading) => heading.getClientRects().length).map((heading) => heading.getBoundingClientRect().top + window.scrollY)
  })
  const before = await headings()
  await scrollThrough(page)
  await page.waitForLoadState('networkidle')
  const after = await headings()
  expect(Math.max(...after.map((top, i) => Math.abs(top - before[i])))).toBeLessThan(2)
})

test('meets WCAG 2.2 AA with every project open', async ({ page }) => {
  test.slow() // Nine full audits
  await scrollThrough(page)
  await page.evaluate(() => document.querySelectorAll('details').forEach((details) => { details.open = true }))
  const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']
  for (const id of ['wildfire-model', 'arm-flap-game', 'mind-the-nose', 'screen-privacy', 'cpu-simulator', 'home-server', 'cartoon-studio', 'street-in-3d', 'image-lab']) {
    const button = page.locator(`#${id} button`)
    if (await button.getAttribute('aria-expanded') !== 'true') await button.click()
    const { violations } = await new AxeBuilder({ page }).withTags(tags).analyze()
    expect(violations.map((v) => `${id}: ${v.id} on ${v.nodes[0].target}`)).toEqual([])
  }
})

test('every control is big enough to hit', async ({ page }) => {
  const smallest = isPhone(page) ? 44 : 24
  const small = await page.evaluate((min) => [...document.querySelectorAll<HTMLElement>('a, button, input, select, summary, textarea')]
    .filter((element) => element.checkVisibility({ contentVisibilityAuto: true }) && element.offsetParent && !element.closest('dialog'))
    .map((element) => ({ name: element.getAttribute('aria-label') ?? element.textContent, box: (element.closest('label') ?? element).getBoundingClientRect() }))
    .filter(({ box }) => box.width > 0 && (Math.round(box.height) < min || Math.round(box.width) < min))
    .map(({ name, box }) => `${name} ${Math.round(box.width)}x${Math.round(box.height)}`), smallest)
  expect(small).toEqual([])
})

test('keyboard focus is always visible and never under the header', async ({ page }) => {
  test.skip(isPhone(page), 'Phones have no Tab key')
  test.slow() // Visits every control on the page
  const hidden: string[] = []
  let stops = 0
  for (; stops < 400; stops += 1) {
    await page.keyboard.press('Tab')
    const state = await page.evaluate(async () => {
      const element = document.activeElement as HTMLElement | null
      // After the last control, some browsers leave the page and others start again at the top
      if (!element || element === document.body || element.dataset.visited) return null
      element.dataset.visited = 'yes'
      const isBad = () => {
        const box = element.getBoundingClientRect()
        const covered = !element.closest('header') && box.bottom <= 52 && !element.matches('.skip-link')
        return covered || box.top >= window.innerHeight || getComputedStyle(element).outlineStyle === 'none'
      }
      // Safari moves focus first and scrolls to it a few frames later
      const giveUp = performance.now() + 1000
      while (isBad() && performance.now() < giveUp) await new Promise(requestAnimationFrame)
      return { name: (element.getAttribute('aria-label') ?? element.textContent ?? '').slice(0, 40), bad: isBad() }
    })
    if (!state) break
    if (state.bad) hidden.push(state.name)
  }
  expect(hidden).toEqual([])
  expect(stops).toBeGreaterThan(50)
  expect(stops, 'Tab reaches the end of the page').toBeLessThan(400)
})

test('each project has its own link', async ({ page }) => {
  await page.goto('/#image-lab')
  await expect(page.locator('#image-lab button')).toHaveAttribute('aria-expanded', 'true')
  await expect(page.locator('#image-lab')).toBeInViewport()
  await page.locator('#wildfire-model button').click()
  await expect(page).toHaveURL(/#wildfire-model$/)
  await expect(page.locator('#image-lab button')).toHaveAttribute('aria-expanded', 'false')
  await expect(page.locator('#wildfire-model-panel').getByText('nearly twice as many fires')).toBeVisible()
})

// Closing a tall project further up used to pull the next one out from under the mouse.
// Then Safari 27 kept the page shaking by one pixel after a half-pixel scroll.
test('a picture stays where you clicked it', async ({ page }) => {
  await page.locator('#wildfire-model button').click()
  const next = page.locator('#street-in-3d button')
  await next.scrollIntoViewIfNeeded()
  const before = await next.boundingBox()
  await next.click()
  await expect(page.locator('#wildfire-model button')).toHaveAttribute('aria-expanded', 'false')
  await expect(page.getByRole('heading', { level: 4, name: '3D street' })).toBeVisible()
  // Where the picture is over at least eight frames and half a second. It should never move.
  const tops = await next.evaluate((button) => new Promise<number[]>((done) => {
    const seen: number[] = []
    const start = performance.now()
    const look = () => {
      seen.push(button.getBoundingClientRect().top)
      if (seen.length < 8 || performance.now() - start < 500) requestAnimationFrame(look)
      else done(seen)
    }
    requestAnimationFrame(look)
  }))
  expect([...new Set(tops)], 'the picture moved by itself after opening').toHaveLength(1)
  expect(Math.abs(tops[0] - before!.y)).toBeLessThan(2)
  await next.click()
  await expect(next).toHaveAttribute('aria-expanded', 'false')
})

test('the strongest projects come first and biggest', async ({ page }) => {
  await expect(page.locator('.card h3')).toHaveText(['ESPER', 'Flap or Flop', 'Mind the Nose', 'ShareGuard', 'CPU simulator', 'Home server', 'Cartoon studio', '3D street', 'Image lab'])
  const widths = await page.locator('.card img').evaluateAll((pictures) => pictures.map((picture) => Math.round(picture.getBoundingClientRect().width)))
  // On a phone only the first one is big, and the rest are a list
  const steps = isPhone(page) ? [0, 1] : [0, 1, 3]
  expect(widths, 'pictures only ever get smaller').toEqual(widths.toSorted((a, b) => b - a))
  expect(new Set(steps.map((i) => widths[i])).size).toBe(steps.length)
})

for (const project of ['cartoon-studio', 'mind-the-nose']) {
  test(`the ${project} clip only loads once someone wants it`, async ({ page, request }) => {
    const clips: string[] = []
    page.on('request', (sent) => { if (sent.url().includes('/clips/')) clips.push(sent.url()) })
    await page.reload({ waitUntil: 'networkidle' })
    expect(clips, 'the page loads without it, and without its still').toEqual([])

    const card = page.locator(`#${project} button`)
    const panel = page.locator(`#${project}-panel`)
    const watch = panel.getByRole('link', { name: 'Watch the clip' })
    const films = () => clips.filter((url) => url.endsWith('.mp4')).length
    await card.click()
    await watch.scrollIntoViewIfNeeded()
    await expect.poll(() => clips.length, 'the still loads when it comes into view').toBe(1)
    await page.waitForTimeout(300)
    expect(films(), 'opening the project loads the still, not the film').toBe(0)
    const file = await request.get(new URL((await watch.getAttribute('href'))!, page.url()).href)
    expect(file.headers()['content-type']).toContain('mp4')
    expect((await file.body()).length).toBeLessThan(2_000_000)

    await watch.click()
    const film = panel.locator('video')
    await expect(film, 'the keyboard is on the film now').toBeFocused()
    await expect.poll(films).toBeGreaterThan(0)
    await card.click()
    await expect(film, 'closing the project stops it').toHaveJSProperty('paused', true)
  })
}

test('the game is shown, but not given away', async ({ page, request }) => {
  await expect(page.locator('a[href*="mind-the-nose/"]')).toHaveCount(0)
  const answer = await request.get('/mind-the-nose/')
  expect(await answer.text()).not.toContain('<title>Mind the Nose</title>')
})

test('the smaller projects are one click away', async ({ page }) => {
  const row = page.locator('#more-code')
  await expect(row.getByRole('link').first()).toBeHidden()
  await row.locator('summary').click()
  await expect(row.getByRole('link').filter({ visible: true })).toHaveCount(5)
})

test('every job shows its best result before you open it', async ({ page }) => {
  const jobs = page.locator('#work .job')
  await expect(jobs).toHaveCount(4)
  for (const job of await jobs.all()) {
    await expect(job.locator('.best')).toBeVisible()
    await expect(job.locator('.more')).toBeHidden()
    await job.locator('summary').click()
    await expect(job.locator('.more')).toBeVisible()
  }
})

test('flight computer: the 2024 loop hangs, the 2026 one recovers', async ({ page }) => {
  const distance = page.locator('.sensors li').last()
  const cable = distance.getByRole('button')
  await cable.scrollIntoViewIfNeeded()
  await expect(distance.locator('.reading')).toContainText('cm')
  await cable.click()
  await expect(distance).toHaveAttribute('data-state', 'stuck')
  await cable.click()
  await page.waitForTimeout(5500)
  await expect(distance).toHaveAttribute('data-state', 'stuck')

  await page.getByRole('button', { name: '2026 code' }).click()
  await cable.click()
  await expect(distance).toHaveAttribute('data-state', 'retrying')
  await cable.click()
  await expect(distance).toHaveAttribute('data-state', 'logging', { timeout: 7000 })
})

test('the parking garage puzzle goes from 5 of 8 to a building it has never seen', async ({ page }) => {
  const puzzle = page.locator('.doors')
  const news = puzzle.locator('.ask')
  await puzzle.scrollIntoViewIfNeeded()
  await expect(news).toContainText('5 of the 8')
  await puzzle.getByRole('button', { name: 'Door 4, storage room, wrong' }).click()
  await expect(puzzle.getByRole('heading')).toHaveText('Door 4, storage room')
  await puzzle.getByRole('button', { name: 'It needs a smarter model' }).click()
  await expect(puzzle.getByText('A smarter model gets the same drawing')).toBeVisible()
  await expect(puzzle.getByRole('button', { name: 'Teach the AI his rule' })).toHaveCount(0)
  await puzzle.getByRole('button', { name: 'He knows something it doesn’t' }).click()
  await puzzle.getByRole('button', { name: 'Teach the AI his rule' }).click()
  await expect(news).toContainText('Now it gets all 8')
  await expect(news, 'the news is above the button, so the page goes back up to it').toBeInViewport()
  await expect(puzzle.locator('[data-wrong="true"]')).toHaveCount(0)
  await puzzle.getByRole('button', { name: 'Try a building it has never seen' }).click()
  await expect(news).toContainText('7 of 8')
  await expect(puzzle.getByRole('button', { name: 'Door 3, dog wash, wrong' })).toBeVisible()
  await puzzle.getByRole('button', { name: 'Start over' }).click()
  await expect(news).toContainText('5 of the 8')
})

test('the door numbers never sit on top of each other', async ({ page }) => {
  for (const width of isPhone(page) ? [320, 360, 390, 768] : [1000, 1280, 1920]) {
    await page.setViewportSize({ width, height: 800 })
    const boxes = await page.locator('.plan button').evaluateAll((doors) => doors.map((door) => { const { left, right, top, bottom } = door.getBoundingClientRect(); return { left, right, top, bottom } }))
    const clashes = boxes.flatMap((a, i) => boxes.slice(i + 1).filter((b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom))
    expect(clashes, `${width} wide`).toEqual([])
  }
})

test('a button on a dark panel keeps its outline under the mouse', async ({ page }) => {
  test.skip(isPhone(page), 'Phones have no mouse')
  await page.locator('#wildfire-model button').click()
  const see = page.getByRole('button', { name: 'See the fires' })
  await see.hover()
  await expect(see).toHaveCSS('border-top-color', 'rgb(255, 255, 255)')
})

test('beat my model: a tie, a win and a turn for Stitch', async ({ page }) => {
  await page.locator('#wildfire-model button').click()
  const news = page.locator('.turn .verdict')
  const see = page.getByRole('button', { name: 'See the fires' })
  await see.scrollIntoViewIfNeeded()
  await see.click()
  await expect(news).toContainText('so far')
  await expect(news).toContainText('you tied with my model', { timeout: 20_000 })
  await expect(page.locator('.map .fire')).toHaveCount(23)
  await expect(page.locator('.map .hit')).toHaveCount(0)

  // A crew on the spot where a fire just was has to catch it
  await page.locator('.map').scrollIntoViewIfNeeded()
  const map = (await page.locator('.map').boundingBox())!
  const fire = (await page.locator('.map .fire').nth(5).boundingBox())!
  const position = { x: fire.x + fire.width / 2 - map.x, y: fire.y + fire.height / 2 - map.y }
  await page.getByRole('button', { name: 'Play again' }).click()
  await page.locator('.map').click({ position })
  await expect(page.locator('.map .crew')).toHaveCount(1)
  await expect(news).toContainText('4 more to send')
  await see.click()
  await expect(news).toContainText('You caught 1 of the 23', { timeout: 20_000 })

  await page.getByRole('button', { name: 'Let Stitch pick' }).click()
  await expect(page.locator('.map .paw')).toHaveCount(5)
  await expect(news).toContainText('Stitch picked at random', { timeout: 20_000 })
})

test('beat my model works from the keyboard', async ({ page }) => {
  test.skip(isPhone(page), 'Phones have no arrow keys')
  await page.locator('#wildfire-model button').click()
  await page.getByRole('application', { name: 'Map of Washington' }).focus()
  for (const key of ['ArrowRight', 'ArrowDown', 'Enter']) await page.keyboard.press(key)
  await expect(page.locator('.map .crew')).toHaveCount(1)
  await expect(page.locator('.turn .verdict')).toContainText('4 more to send')
  await page.keyboard.press('Enter')
  await expect(page.locator('.map .crew'), 'Enter on a crew calls it back').toHaveCount(0)
})

test('the home server falls asleep once nobody needs it, and an error keeps it on', async ({ page }) => {
  await page.locator('#home-server button').click()
  const puzzle = page.locator('.sleep')
  const news = puzzle.locator('.ask')
  const movie = puzzle.getByRole('switch', { name: 'Movie' })
  await expect(news).toContainText('Three things are keeping my server awake')
  for (const name of ['AI agent', 'Backup']) await puzzle.getByRole('switch', { name }).click()
  await expect(news).toContainText('Only the movie is keeping it awake')
  await expect(puzzle.getByText('0 of 6')).toBeVisible()
  await movie.click()
  await expect(news).toContainText('Nobody needed it for an hour', { timeout: 20_000 })
  await expect(puzzle.getByText('6 of 6')).toBeVisible()

  await puzzle.getByRole('button', { name: 'Wake it up' }).click()
  await expect(news).toContainText('all it gets is an error')
  await expect(news, 'the news is above the button, so the page goes back up to it').toBeInViewport()
  await puzzle.getByRole('button', { name: /^Turn off/ }).click()
  await expect(puzzle.getByText('what my first version would have done')).toBeVisible()
  await expect(movie, 'the movie stops with the server').not.toBeChecked()
  await puzzle.getByRole('button', { name: /^Stay on/ }).click()
  await expect(puzzle.getByText('That’s how it works now')).toBeVisible()
  await expect(movie).toBeChecked()
  await puzzle.getByRole('button', { name: 'Start over' }).click()
  await expect(news).toContainText('Three things')
})

test('you can press the TV in the picture instead of its switch', async ({ page }) => {
  await page.locator('#home-server button').click()
  const room = page.locator('.sleep .room')
  await room.scrollIntoViewIfNeeded()
  const box = (await room.boundingBox())!
  await page.mouse.click(box.x + box.width * 0.83, box.y + box.height * 0.5)
  await expect(page.locator('.sleep').getByRole('switch', { name: 'Movie' })).not.toBeChecked()
})

test('jumping to the end leaves no strip of the page above under the header', async ({ page }) => {
  test.skip(isPhone(page), 'A phone skips past the sunset to the text')
  await page.locator('.site-header').getByRole('link', { name: 'Contact' }).click()
  await expect.poll(() => page.evaluate(() => Math.abs(document.querySelector('#contact')!.getBoundingClientRect().top - document.querySelector('.site-header')!.getBoundingClientRect().bottom))).toBeLessThan(1.5)
})

// The C++ counts one last cycle that empties the pipeline, so 8 simple instructions take 8 + 4 + 1
test('CPU simulator runs the C++ build', async ({ page }) => {
  await page.locator('#cpu-simulator button').click()
  await page.locator('.pipeline').scrollIntoViewIfNeeded()
  await expect(page.locator('.score')).toContainText('16 cycles')
  await page.getByRole('button', { name: 'Straight line' }).click()
  await expect(page.locator('.score')).toContainText('13 cycles')
})

test('screen privacy demo covers secrets as you type', async ({ page }) => {
  await page.locator('#screen-privacy button').click()
  const box = page.locator('.guard textarea')
  await expect(page.locator('.guard mark')).toHaveCount(3)
  await box.fill((await box.inputValue()).replace('4241', '4242'))
  await expect(page.locator('.guard mark')).toHaveCount(4)
})

test('dialogs open, close with Escape and give focus back', async ({ page }) => {
  const opener = page.getByRole('button', { name: '30-second version' })
  await opener.click()
  await expect(page.getByRole('dialog', { name: 'Ernest, in 30 seconds' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Ernest, in 30 seconds' }), 'opens at the top, even on a phone').toBeInViewport()
  await expect(page.locator('.quick img')).toBeInViewport()
  await page.locator('.quick').evaluate((box) => box.scrollTo(0, box.scrollHeight))
  await expect(page.locator('.quick').getByRole('button', { name: 'Close' }), 'the way out never scrolls away').toBeInViewport({ ratio: 1 })
  await page.keyboard.press('Escape')
  await expect(page.locator('.quick')).not.toBeVisible()
  await expect(opener).toBeFocused()
})

test('nothing scrolls sideways, down to 320 pixels', async ({ page }) => {
  for (const width of [320, 360, 768, 1000, 1100, 1920]) {
    await page.setViewportSize({ width, height: 800 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), `${width} wide`).toBeLessThanOrEqual(0)
  }
})

test('nothing is cut off on a small phone, whichever project is open', async ({ page }) => {
  test.skip(!isPhone(page))
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 800 })
    expect(await cutOff(page), `${width} wide`).toEqual([])
    for (const project of await page.locator('.card button').all()) {
      await project.click()
      expect(await cutOff(page), `${width} wide`).toEqual([])
    }
  }
})

test('a phone shows the sunset before the text, and Contact skips to the text', async ({ page }) => {
  test.skip(!isPhone(page))
  const thanks = page.getByRole('heading', { name: 'Thanks for falling with us!' })
  const gap = await thanks.evaluate((heading) => heading.getBoundingClientRect().top - document.querySelector('#contact')!.getBoundingClientRect().top)
  expect(gap / page.viewportSize()!.height).toBeGreaterThan(0.7)
  await page.getByRole('banner').getByRole('link', { name: 'Contact' }).click()
  await expect(thanks).toBeInViewport({ ratio: 1 })
  await expect(page.getByRole('link', { name: 'ernest_wong@sfu.ca' })).toBeInViewport({ ratio: 1 })
})

test('code on a phone is never cut off', async ({ page }) => {
  test.skip(!isPhone(page))
  for (const version of ['2024 code', '2026 code']) {
    await page.getByRole('button', { name: version }).click()
    expect(await page.locator('.computer pre').evaluate((box) => box.scrollWidth - box.clientWidth), version).toBeLessThanOrEqual(0)
  }
})

test('text still fits with the spacing some readers need', async ({ page }) => {
  await page.addStyleTag({ content: '* { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important } p { margin-bottom: 2em !important }' })
  const cut = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('h1, h2, h3, h4, p, a, button, li, dd')]
    .filter((element) => element.checkVisibility() && getComputedStyle(element).overflowX === 'hidden' && element.scrollWidth > element.clientWidth + 1)
    .map((element) => element.textContent))
  expect(cut).toEqual([])
})

test.describe('without motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } })
  test('shows stills and never downloads the 3D scene', async ({ page }) => {
    const files: string[] = []
    page.on('request', (request) => files.push(request.url()))
    await page.reload()
    await scrollThrough(page)
    await expect(page.locator('.descent picture.is-shown')).toHaveCount(1)
    expect(files.filter((url) => /assets\/flight/.test(url))).toEqual([])
  })
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  test('every project is readable', async ({ page }) => {
    let end = 0
    for (const title of ['ESPER', 'Flap or Flop', 'Mind the Nose', 'ShareGuard', 'CPU simulator', 'Home server', 'Cartoon studio', '3D street', 'Image lab']) {
      const heading = page.getByRole('heading', { level: 4, name: title, exact: true })
      await expect(heading).toBeVisible()
      // They were all written on top of each other once
      const top = (await heading.boundingBox())!.y
      expect(top, title).toBeGreaterThan(end + 200)
      end = top
    }
  })
})
