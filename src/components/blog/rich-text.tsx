import Link from 'next/link'
import type { ReactNode } from 'react'

/**
 * Inline text from the blog data: `[label](/path)` becomes a link (internal links stay in the
 * app), `**bold**` becomes strong. Nothing else is parsed, so no HTML can slip in.
 */
export function RichText({ text }: { text: string }) {
  const parts: ReactNode[] = []
  const re = /\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*/g
  let last = 0
  let m: RegExpExecArray | null
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index))
    if (m[1]) {
      const href = m[2]
      parts.push(
        href.startsWith('/') ? (
          <Link
            key={m.index}
            href={href}
            className="font-semibold text-crimson underline decoration-line-hover decoration-2 underline-offset-4 transition-colors duration-200 hover:decoration-crimson"
          >
            {m[1]}
          </Link>
        ) : (
          <a
            key={m.index}
            href={href}
            rel="noopener noreferrer"
            className="font-semibold text-crimson underline underline-offset-4"
          >
            {m[1]}
          </a>
        ),
      )
    } else {
      parts.push(
        <strong key={m.index} className="font-semibold text-ink">
          {m[3]}
        </strong>,
      )
    }
    last = m.index + m[0].length
  }
  if (last < text.length) parts.push(text.slice(last))
  return <>{parts}</>
}
