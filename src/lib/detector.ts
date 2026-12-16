/* TypeScript port of extension/detector.js from github.com/jumiknows/shareguard.
   Same patterns and same overlap rules. Nothing leaves the page. */
export type SecretKind = 'passwords' | 'tokens' | 'cards'
export interface Span { start: number; end: number; kind: SecretKind }

const TOKEN = /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b|\b(?:gh[pousr]_[A-Za-z0-9_]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk-(?:proj-)?[A-Za-z0-9_-]{16,}|xox[baprs]-[A-Za-z0-9-]{15,}|glpat-[A-Za-z0-9_-]{16,})\b/g
const LABELED_SECRET = /\b(?:password|passcode|passwd|pwd|api[ _-]?key|access[ _-]?token|auth(?:orization)?[ _-]?token|client[ _-]?secret|secret[ _-]?key|bearer|private[ _-]?key)\b\s*[:=#-]\s*(?:["'`])?([^\s"'`,;<>]{4,})/gi
const BEARER = /\bBearer\s+([A-Za-z0-9._~+/-]{10,}={0,2})/gi
const CARD = /\b(?:\d[ -]?){12,18}\d\b/g

export function luhn(value: string): boolean {
  const digits = value.replace(/\D/g, '')
  if (digits.length < 13 || digits.length > 19 || /^(\d)\1+$/.test(digits)) return false
  let sum = 0
  for (let i = digits.length - 1, j = 0; i >= 0; i -= 1, j += 1) {
    let n = Number(digits[i])
    if (j % 2) n = n * 2 > 9 ? n * 2 - 9 : n * 2
    sum += n
  }
  return sum % 10 === 0
}

export function findSecrets(text: string): Span[] {
  const hits: Span[] = []
  const addValue = (match: RegExpMatchArray, kind: SecretKind) => {
    const start = match.index! + match[0].lastIndexOf(match[1])
    hits.push({ start, end: match.index! + match[0].length, kind })
  }

  for (const m of text.matchAll(TOKEN)) hits.push({ start: m.index, end: m.index + m[0].length, kind: 'tokens' })
  for (const m of text.matchAll(BEARER)) addValue(m, 'tokens')
  for (const m of text.matchAll(LABELED_SECRET)) {
    const label = m[0].slice(0, m[0].indexOf(m[1])).toLowerCase()
    addValue(m, /password|passcode|passwd|\bpwd\b/.test(label) ? 'passwords' : 'tokens')
  }
  for (const m of text.matchAll(CARD)) {
    if (luhn(m[0])) hits.push({ start: m.index, end: m.index + m[0].length, kind: 'cards' })
  }

  hits.sort((a, b) => a.start - b.start || b.end - a.end)
  const unique: Span[] = []
  for (const hit of hits) {
    const last = unique.at(-1)
    if (last && hit.start >= last.start && hit.end <= last.end) continue
    unique.push(hit)
  }
  return unique
}
