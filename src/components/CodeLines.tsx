import type { CSSProperties } from 'react'

/* Each line knows its own indent, so a long line wraps under itself on a phone. */
export function CodeLines({ children }: { children: string }) {
  const lines = children.split('\n')
  return <code>{lines.map((line, i) => <span key={i} style={{ '--indent': Math.max(0, line.search(/\S/)) } as CSSProperties}>{line}{i < lines.length - 1 && '\n'}</span>)}</code>
}
