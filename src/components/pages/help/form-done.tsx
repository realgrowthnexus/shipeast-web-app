import { CircleCheck } from 'lucide-react'
import type { ReactNode } from 'react'

/** What a form turns into once it has sent: a calm confirmation in place of the fields. */
export function FormDone({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div
      role="status"
      className="flex animate-rise flex-col items-start gap-3 py-4 motion-reduce:animate-none"
    >
      <span className="grid size-12 place-items-center rounded-full bg-surface-muted text-ok">
        <CircleCheck className="size-6" aria-hidden />
      </span>
      <h3 className="font-display text-h3 font-semibold text-ink">{title}</h3>
      <p className="max-w-md text-small text-ink-body">{children}</p>
    </div>
  )
}
