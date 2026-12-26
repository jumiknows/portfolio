import { useMemo, useState, type ReactNode } from 'react'
import { findSecrets } from '../lib/detector'

const sample = `Account settings
Name: Ernest Example
Password: stitch-the-cat-2026
API key: sk-demo-not-a-real-key-123456
Card: 4242 4242 4242 4242
Order number: 4242 4242 4242 4241`

function redact(text: string): ReactNode[] {
  const parts: ReactNode[] = []
  let cursor = 0
  for (const span of findSecrets(text)) {
    parts.push(text.slice(cursor, span.start))
    parts.push(<mark key={span.start} role="img" aria-label="hidden">{'█'.repeat(span.end - span.start)}</mark>)
    cursor = span.end
  }
  parts.push(text.slice(cursor))
  return parts
}

export function ShareGuardDemo() {
  const [text, setText] = useState(sample)
  const audience = useMemo(() => redact(text), [text])

  return (
    <>
      <h4>ShareGuard</h4>
      <p className="role">JavaScript, Chrome extension, Playwright</p>
      <div className="prose">
        <p>ShareGuard is a Chrome extension for screen sharing. You keep your normal tab while your audience sees a copy with the secrets covered. If the scanner loses track of the page, it hides everything instead of guessing.</p>
      </div>
      <div className="guard">
        <label>
          <span>What you see. Type anything.</span>
          <textarea value={text} onChange={(event) => setText(event.target.value)} spellCheck={false} autoComplete="off" rows={8} />
        </label>
        <div>
          <span id="audience-label">What your audience sees</span>
          <pre tabIndex={0} role="group" aria-labelledby="audience-label">{audience}</pre>
        </div>
      </div>
      <p className="remark">The order number stays visible because it fails the Luhn checksum that real card numbers pass. Change its last digit to 2 and it gets covered.</p>
      <p className="links"><a className="link" href="https://github.com/jumiknows/shareguard">ShareGuard code</a></p>
    </>
  )
}
