import type { ReactNode } from 'react'

/** The top of every admin page: title, one line of help and an optional action. */
export function AdminPageHead({
  title,
  lead,
  action,
}: {
  title: string
  lead?: ReactNode
  action?: ReactNode
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
      <div className="max-w-2xl">
        <h1 className="text-title text-ink">{title}</h1>
        {lead && <p className="mt-1.5 text-small text-ink-muted">{lead}</p>}
      </div>
      {action}
    </header>
  )
}

/** A preview-site notice: nothing is saved to a database there. */
export function PreviewNote() {
  return (
    <p className="rounded-md border border-warn-line bg-warn-tint px-4 py-3 text-small text-warn">
      Preview site: changes show on the shop at once but are kept in memory only, and reset when the
      server restarts. On the live site they are saved to the database.
    </p>
  )
}
