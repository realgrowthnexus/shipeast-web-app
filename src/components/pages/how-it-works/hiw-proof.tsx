import { CircleCheck, DoorOpen, ReceiptText, type LucideIcon } from 'lucide-react'
import { Reveal, Stagger, StaggerItem } from '@/components/motion/reveal'
import { card, iconDisc } from '@/components/ui/kit'
import { PageSection } from '@/components/ui/page-section'
import { formatJmd, usdCentsToJmd } from '@/lib/format'
import { exampleRecipient } from './example-texts'

const photos: { icon: LucideIcon; title: string; line: string; when: string }[] = [
  {
    icon: ReceiptText,
    title: 'The till receipt',
    line: 'The store’s own receipt: every item, its price and the total, in Jamaican dollars.',
    when: 'When the driver has paid at the till',
  },
  {
    icon: DoorOpen,
    title: 'The photo at the door',
    line: 'Your order at their door, and the name of the person who took it in.',
    when: 'When it is handed over',
  },
]

/**
 * The two photos (PLAN-B §1 row 3): the drawn pair on a grey well, beside two plain cards that
 * say what each photo shows and when it lands in your email and on your tracking page.
 */
export function HiwProof({
  lines,
  jmdPerUsd,
}: {
  /** The example basket's first lines, quantity applied, in US cents. */
  lines: { name: string; cents: number }[]
  jmdPerUsd: number
}) {
  return (
    <PageSection
      id="proof"
      title="Two photos on every order"
      sub="Both arrive by email and on your tracking page, so you never have to take our word for it."
    >
      <div className="grid gap-3 sm:gap-4 lg:grid-cols-12 lg:gap-6">
        {lines.length > 0 && (
          <Reveal
            y={16}
            className="grid items-start gap-4 rounded-2xl bg-surface-muted p-5 sm:grid-cols-2 sm:p-8 lg:col-span-7"
          >
            <figure>
              <div className="rounded-t-lg bg-surface px-5 pt-5 pb-9 text-ink paper-edge">
                <p className="flex items-center gap-2 text-small font-semibold">
                  <ReceiptText className="size-icon text-crimson" aria-hidden />
                  Till receipt
                </p>
                <ul className="mt-4 space-y-2 border-t border-dashed border-line-strong pt-4 text-small text-ink-body">
                  {lines.map((l) => (
                    <li key={l.name} className="flex justify-between gap-3">
                      <span className="truncate">{l.name}</span>
                      <span className="shrink-0 tabular-nums">
                        {formatJmd(usdCentsToJmd(l.cents, jmdPerUsd))}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 flex justify-between border-t border-dashed border-line-strong pt-4 text-small font-semibold">
                  <span>Total</span>
                  <span className="tabular-nums">
                    {formatJmd(
                      usdCentsToJmd(
                        lines.reduce((t, l) => t + l.cents, 0),
                        jmdPerUsd,
                      ),
                    )}
                  </span>
                </p>
              </div>
              <figcaption className="mt-3 text-xs font-medium text-ink-muted">
                Example, at today&rsquo;s prices.
              </figcaption>
            </figure>
            <figure>
              <div className="rounded-lg bg-surface p-5 text-ink">
                <p className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-3 py-1 text-xs font-semibold">
                  <CircleCheck className="size-icon-sm text-ok" aria-hidden />
                  Delivered
                </p>
                <div className="mt-4 grid aspect-[4/3] place-items-center rounded-md bg-surface-muted">
                  <DoorOpen className="size-10 text-crimson" strokeWidth={1.5} aria-hidden />
                </div>
                <p className="mt-4 text-xs text-ink-muted">Handed to</p>
                <p className="text-small font-semibold">{exampleRecipient.name}</p>
                <p className="text-xs text-ink-muted">{exampleRecipient.place}</p>
              </div>
              <figcaption className="mt-3 text-xs font-medium text-ink-muted">
                Where the door photo goes. Example.
              </figcaption>
            </figure>
          </Reveal>
        )}
        <Stagger className="grid content-start gap-3 sm:grid-cols-2 sm:gap-4 lg:col-span-5 lg:grid-cols-1">
          {photos.map(({ icon: Icon, title, line, when }) => (
            <StaggerItem key={title} className={`${card} flex gap-4 p-5 sm:p-6`}>
              <span className={iconDisc}>
                <Icon aria-hidden />
              </span>
              <div>
                <h3 className="text-body font-semibold text-ink">{title}</h3>
                <p className="mt-1 text-small text-ink-body">{line}</p>
                <p className="mt-3 text-xs font-semibold text-ink-muted">{when}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </PageSection>
  )
}
