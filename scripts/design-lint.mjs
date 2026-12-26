/* Fails the build on the habits that make a site look generated.
   Each rule reads the shipped CSS, the rendered HTML or the source. */
import { readFile, readdir } from 'node:fs/promises'
import { join } from 'node:path'

const walk = async (dir) => (await Promise.all((await readdir(dir, { withFileTypes: true })).map((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)])))).flat()
const files = await walk('src')
const read = async (pattern) => (await Promise.all(files.filter((f) => pattern.test(f)).map((f) => readFile(f, 'utf8')))).join('\n')
const css = (await read(/\.css$/)).replace(/\/\*[\s\S]*?\*\//g, '')
const code = await read(/\.tsx?$/)
const built = ['dist/index.html', ...(await walk('dist/notes')).filter((f) => f.endsWith('.html'))]
const html = (await Promise.all(built.map((f) => readFile(f, 'utf8')))).join('\n')
const { dependencies } = JSON.parse(await readFile('package.json', 'utf8'))
const text = html.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ')
const headings = [...html.matchAll(/<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/g)].map((m) => m[1])
const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selector, body]) => ({ selector: selector.trim(), body }))
const gradients = css.match(/[a-z-]*gradient\((?:[^()]|\([^()]*\))*\)/g) ?? []

const luminance = (hex) => {
  const full = hex.length === 4 ? hex.replace(/[0-9a-f]/gi, '$&$&') : hex
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(full.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a, b) => { const [x, y] = [luminance(a), luminance(b)].toSorted((p, q) => q - p); return (x + 0.05) / (y + 0.05) }
const hue = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const max = Math.max(r, g, b), d = max - Math.min(r, g, b)
  if (d < 0.15) return -1
  return 60 * (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4)
}
const token = Object.fromEntries([...css.matchAll(/--([a-z]+): (#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]))
const pairs = [['ink', 'paper'], ['ink', 'chute'], ['ink', 'tape'], ['paper', 'hem'], ['quiet', 'paper'], ['tape', 'ink']]
const buzz = /\b(engineered|leverag\w+|streamlin\w+|spearhead\w+|seamless\w*|cutting.edge|passionate|innovative|robust|empower\w*|elevate\w*|unlock\w*|delve|game.chang\w+|world.class|next.gen\w*|supercharge\w*)\b/i

/* Lines that sound written by a copywriter or an AI instead of by Ernest */
const slogan = /\b(load.bearing|at scale|not just|more than just|minus the|with nothing to say|the (surprise|catch|twist|kicker) (was|is|here)|quiet(ly)? (mistakes?|fail\w*|breaks?)|(isn|aren|wasn)[’']t (a|an|about) [^.!?]{3,40}[.,] (it|they)[’'](s|re))\b/i
/* Three tiny sentences in a row read like an advert, so join some of them up */
const prose = [...html.matchAll(/<(p|li|dd|figcaption)[^>]*>([\s\S]*?)<\/\1>/g)].map((m) => m[2].replace(/<[^>]+>/g, '').replace(/&nbsp;|\u00a0/g, ' ').trim())
const clipped = prose.filter((p) => {
  let run = 0
  return p.split(/(?<=[.!?])\s+/).some((sentence) => { run = sentence.split(/\s+/).length <= 6 ? run + 1 : 0; return run >= 3 })
})

const sizes = [...css.matchAll(/font(?:-size)?:\s*([^;}]+)/g)].map((m) => m[1]).filter((v) => !/^inherit|var\(--size-/.test(v))

const spaces = [...css.matchAll(/(?<![a-z-])(?:margin|padding|gap|column-gap|row-gap)(?:-[a-z]+)*:\s*([^;}]+)/g)].map((m) => m[1])
  .filter((v) => v.replace(/calc\([^;]*\)|max\([^;]*\)/g, (f) => (/var\(--|vh/.test(f) ? '' : f)).split(/\s+/).some((part) => part && !/^(0|auto|-?[0-9.]+em|[0-9]+ch|2px|[0-9]+s?vh|var\(--(s[1-8]|gutter|bar)\)|!important|\)|\+|-|\*|1)$/.test(part)))

const checks = [
  ['1. Purple to blue gradient', !gradients.some((g) => (g.match(/#[0-9a-f]{6}/gi) ?? []).some((h) => hue(h) > 245 && hue(h) < 320))],
  ['2. Gradient text', !/background-clip:\s*text/.test(css)],
  ['3. Emoji in headings', !headings.some((h) => /\p{Extended_Pictographic}/u.test(h))],
  ['4. Inter', !/\bInter\b/.test(css + code)],
  ['5. Coloured border cards', !rules.some((r) => /border-left:\s*[2-9]px/.test(r.body))],
  ['6. Glass panels', !/backdrop-filter/.test(css)],
  ['7. Low contrast', pairs.every(([a, b]) => contrast(token[a], token[b]) >= 4.5)],
  // Maps and floor plans are marked class="drawing". Everything else drawn as SVG counts as an icon.
  ['8. Three icon boxes in a row', (html.match(/<svg(?! class="drawing")/g) ?? []).length < 3],
  ['9. Badge above the headline', !/<(p|span|div)[^>]*class="[^"]*(badge|eyebrow|kicker|pill|tag)/.test(html) && !/<section class="hero"[^>]*>(?!<h1)/.test(html)],
  ['10. Lucide icons', !Object.keys(dependencies).some((d) => /lucide|icon/.test(d))],
  ['11. shadcn UI', !Object.keys(dependencies).some((d) => /radix|shadcn|tailwind/.test(d))],
  ['12. Fade in on scroll', !/@keyframes|animation-timeline/.test(css) && !/aos|framer/.test(Object.keys(dependencies).join())],
  ['13. Beam that follows the cursor', !/radial-gradient/.test(css)],
  ['14. Buttons that fade on hover', !rules.some((r) => /:hover/.test(r.selector) && /opacity|transition/.test(r.body)) && !rules.some((r) => /button/.test(r.selector) && /transition/.test(r.body))],
  ['15. Inconsistent spacing', spaces.length === 0],
  ['16. Em dashes', !/[–—]/.test(text)],
  ['17. Buzzwords', !buzz.test(text)],
  ['Slogans', !slogan.test(text)],
  ['Three tiny sentences in a row', clipped.length === 0],
  ['18. Serif italic accents', !/font-style:\s*italic|<(em|i)>/.test(css + html)],
  ['19. Space Grotesk and Instrument Serif', !/Space Grotesk|Instrument/.test(css + code)],
  ['20. Grain over a gradient', !/feTurbulence|noise\.(png|svg|webp)/.test(css + code)],
  ['21. Star logo', !/[★☆✦✧⭐✨]/u.test(html)],
  ['Font sizes outside the scale', sizes.length === 0],
  ['All-caps labels', !/text-transform:\s*uppercase/.test(css)],
  ['Arrow glued to links', !/[→↗]/.test(text)],
  ['Middle dots between facts', !/ · /.test(text)],
  ['One radius on everything', !/border-radius:\s*(?:[89]|\d\d)\d*(px|rem)|border-radius:\s*[1-9]\d*(\.\d+)?rem/.test(css)],
  ['Soft grey card shadows', !/box-shadow:[^;]*rgba?\(0/.test(css)],
]

if (spaces.length) console.log('Off the spacing scale:', spaces)
if (sizes.length) console.log('Off the type scale:', sizes)
const failed = checks.filter(([, ok]) => !ok)
for (const [name, ok] of checks) console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}`)
if (failed.length) process.exit(1)
