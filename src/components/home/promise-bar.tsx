import { Camera, Clock, CreditCard, Store, type LucideIcon } from 'lucide-react'
import { formatClockTime } from '@/lib/format'

type Pledge = { icon: LucideIcon; title: string; line: string }

/**
 * The promise bar (docs/home-v4/PLAN.md): the four things a sender needs to know, each in two
 * short lines, in one white bar under the hero. It replaces the three cards, the trust strip
 * and the ledger that used to say the same things at length.
 */
export function HomePromiseBar({ cutoff }: { cutoff: string | null }) {
  const promises: Pledge[] = [
    { icon: CreditCard, title: 'Pay in US dollars', line: 'PayPal or any card' },
    { icon: Store, title: 'Bought in Jamaica', line: 'Nothing is shipped' },
    { icon: Camera, title: 'Two photos', line: 'The receipt and the door' },
    {
      icon: Clock,
      title: 'Same-day delivery',
      line: cutoff ? `Order by ${formatClockTime(cutoff)}` : 'In St. Thomas and Kingston',
    },
  ]
  return (
    <section aria-label="What you get" className="mx-auto max-w-wide gutter pt-3 md:pt-4">
      <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line lg:grid-cols-4">
        {promises.map(({ icon: Icon, title, line }) => (
          <li key={title} className="flex items-center gap-3 bg-surface px-4 py-4 sm:px-5 lg:py-5">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-surface-muted text-crimson">
              <Icon className="size-icon" aria-hidden />
            </span>
            <span className="min-w-0">
              <span className="block text-small leading-snug font-semibold text-ink">{title}</span>
              <span className="block text-xs leading-snug text-ink-muted sm:text-small">
                {line}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
