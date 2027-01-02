import type { ReactNode } from 'react'

/** Title block for the sign-in pages: the h1 and one line, no eyebrow (PAGE-RULES §5). */
export function AuthHeading({
  title,
  children,
}: {
  /** Kept for callers; the sign-in pages no longer show an eyebrow. */
  eyebrow?: string
  title: string
  children?: ReactNode
}) {
  return (
    <div className="mb-8">
      <h1 className="font-display text-h1 font-semibold text-balance text-ink">{title}</h1>
      {children && <div className="mt-2 text-body text-ink-muted">{children}</div>}
    </div>
  )
}
