import type { Metadata } from 'next'
import { Check, Mail, RotateCcw } from 'lucide-react'
import { AdminPageHead, PreviewNote } from '@/components/admin/page-head'
import { setMessageHandledAction } from '@/lib/admin/actions'
import { requireAdmin } from '@/lib/admin/guard'
import { type ContactMessage, listContactMessages } from '@/lib/contact/store'
import { formatDateTime } from '@/lib/format'

export const metadata: Metadata = { title: 'Messages' }

const TOPICS: Record<string, string> = {
  order: 'An order',
  delivery: 'Delivery',
  payment: 'Paying',
  other: 'Something else',
}

/** What senders wrote on the contact page, newest first. Open ones come before handled ones. */
export default async function AdminMessages() {
  const admin = await requireAdmin()
  const messages = admin.preview ? [] : await listContactMessages()
  const open = messages.filter((m) => !m.handled)
  const handled = messages.filter((m) => m.handled)
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5 p-4 sm:p-8">
      <AdminPageHead
        title="Messages"
        lead="What senders wrote on the contact page. Reply by email, then mark the message handled."
      />
      {admin.preview && <PreviewNote />}
      {messages.length === 0 && (
        <p className="rounded-lg border border-line bg-surface p-card text-small text-ink-muted">
          No messages yet. They appear here as soon as someone sends one.
        </p>
      )}
      {open.length > 0 && (
        <section aria-labelledby="open-h" className="flex flex-col gap-3">
          <h2 id="open-h" className="text-h3 text-ink">
            To answer ({open.length})
          </h2>
          {open.map((m) => (
            <MessageCard key={m.id} message={m} />
          ))}
        </section>
      )}
      {handled.length > 0 && (
        <details className="rounded-lg border border-line bg-surface">
          <summary className="flex min-h-control cursor-pointer items-center px-4 text-small font-semibold text-ink">
            Handled ({handled.length})
          </summary>
          <div className="flex flex-col gap-3 border-t border-line p-card">
            {handled.map((m) => (
              <MessageCard key={m.id} message={m} />
            ))}
          </div>
        </details>
      )}
    </div>
  )
}

function MessageCard({ message: m }: { message: ContactMessage }) {
  const subject = `Re: your message to ShipEast${m.orderNo ? ` about ${m.orderNo}` : ''}`
  return (
    <article className="rounded-lg border border-line bg-surface p-card">
      <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="text-small font-semibold text-ink">
          {m.name} <span className="font-normal text-ink-muted">· {m.email}</span>
        </h3>
        <p className="text-xs text-ink-muted">{formatDateTime(m.createdAt)}</p>
      </header>
      <p className="mt-1 text-xs font-medium text-ink-muted">
        {TOPICS[m.topic] ?? m.topic}
        {m.orderNo && ` · ${m.orderNo}`}
      </p>
      <p className="mt-3 text-small whitespace-pre-wrap text-ink-body">{m.message}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <a
          href={`mailto:${m.email}?subject=${encodeURIComponent(subject)}`}
          className="inline-flex min-h-control items-center gap-2 rounded-md bg-crimson px-4 text-small font-semibold text-on-dark hover:bg-crimson-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
        >
          <Mail className="size-icon" aria-hidden />
          Reply by email
        </a>
        <form action={setMessageHandledAction}>
          <input type="hidden" name="id" value={m.id} />
          <input type="hidden" name="handled" value={m.handled ? 'false' : 'true'} />
          <button
            type="submit"
            className="inline-flex min-h-control items-center gap-2 rounded-md border border-line-strong bg-surface px-4 text-small font-semibold text-ink hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
          >
            {m.handled ? (
              <RotateCcw className="size-icon" aria-hidden />
            ) : (
              <Check className="size-icon" aria-hidden />
            )}
            {m.handled ? 'Mark as open' : 'Mark handled'}
          </button>
        </form>
      </div>
    </article>
  )
}
