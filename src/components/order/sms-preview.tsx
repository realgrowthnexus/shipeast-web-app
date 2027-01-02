import { WhatsAppLogo } from '@/components/brand/whatsapp-logo'
import { cn } from '@/lib/cn'

/**
 * What the family sees on their phone: WhatsApp messages from ShipEast's own number, drawn as
 * simple bubbles under a WhatsApp header, not a smartphone mock-up.
 */
export function SmsPreview({
  messages,
  label,
  sender = 'ShipEast',
  className,
}: {
  messages: string[]
  /** The figure caption, e.g. "Examples of the WhatsApp messages your family gets". */
  label: string
  sender?: string
  className?: string
}) {
  return (
    <figure className={cn('rounded-xl bg-surface p-card text-ink', className)}>
      <figcaption className="sr-only">{label}</figcaption>
      <p className="flex items-center gap-2 text-small font-semibold text-ink" aria-hidden>
        <span className="grid size-7 place-items-center rounded-full bg-whatsapp text-on-dark">
          <WhatsAppLogo className="size-4" />
        </span>
        {sender} on WhatsApp
      </p>
      <div className="mt-3 flex flex-col gap-3">
        {messages.map((m) => (
          <p
            key={m}
            className="max-w-[85%] rounded-lg rounded-bl-sm bg-surface-muted px-4 py-3 text-body text-ink"
          >
            {m}
          </p>
        ))}
      </div>
    </figure>
  )
}
