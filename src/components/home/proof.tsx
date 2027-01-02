import { ArrowRight, CircleCheck, ReceiptText } from 'lucide-react'
import Link from 'next/link'
import { WhatsAppLogo } from '@/components/brand/whatsapp-logo'
import { Reveal } from '@/components/motion/reveal'
import { StockPhoto } from '@/components/site/stock-photo'
import { formatJmd } from '@/lib/format'
import type { Receipt } from '@/lib/home'

const steps = [
  { title: 'You fill a basket', line: 'And pay in US dollars, from anywhere.' },
  { title: 'We shop in Jamaica', line: 'And photograph the till receipt for you.' },
  { title: 'We deliver to the door', line: 'And send you a photo of the bags there.' },
]

/**
 * Proof (docs/home-v4/PLAN.md): the one dark band on the page and the reason to choose us. The
 * three steps sit beside the two things a sender gets: the till receipt and the photo at the
 * door, with the WhatsApp message the family gets. Straight, calm, no tilts.
 */
export function HomeProof({ receipt }: { receipt: Receipt | null }) {
  return (
    <section
      aria-labelledby="home-proof"
      className="mt-12 bg-oxblood text-on-dark on-dark-focus md:mt-16"
    >
      <div className="mx-auto grid max-w-wide items-center gap-10 gutter py-12 md:py-16 lg:grid-cols-12 lg:gap-12">
        <Reveal y={0} className="lg:col-span-5">
          <h2 id="home-proof" className="font-display text-h2 font-semibold text-balance">
            See the receipt. See the door.
          </h2>
          <p className="mt-3 max-w-md text-body text-on-oxblood-muted">
            Every order comes with two photos, so you know it arrived.
          </p>
          <ol className="mt-8 space-y-5">
            {steps.map((s, i) => (
              <li key={s.title} className="flex gap-4">
                <span
                  aria-hidden
                  className="grid size-9 shrink-0 place-items-center rounded-full border border-line-on-dark text-small font-semibold text-blush tabular-nums"
                >
                  {i + 1}
                </span>
                <span>
                  <span className="block font-semibold text-on-dark">{s.title}</span>
                  <span className="block text-small text-on-oxblood-muted">{s.line}</span>
                </span>
              </li>
            ))}
          </ol>
          <Link
            href="/how-it-works"
            className="group mt-8 inline-flex min-h-control items-center gap-2 text-small font-semibold text-on-dark underline decoration-blush decoration-2 underline-offset-4 transition-colors hover:decoration-on-dark"
          >
            How it works
            <ArrowRight
              className="size-icon transition-transform duration-250 group-hover:translate-x-1"
              aria-hidden
            />
          </Link>
        </Reveal>

        <div className="grid items-start gap-4 sm:grid-cols-2 lg:col-span-7 lg:gap-5">
          {receipt && (
            <Reveal as="figure" y={16}>
              <div className="rounded-t-lg bg-surface px-5 pt-5 pb-9 text-ink paper-edge">
                <p className="flex items-center gap-2 text-small font-semibold">
                  <ReceiptText className="size-icon text-crimson" aria-hidden />
                  {receipt.basketName}
                </p>
                <ul className="mt-4 space-y-2 border-t border-dashed border-line-strong pt-4 text-small text-ink-body">
                  {receipt.lines.slice(0, 5).map((l) => (
                    <li key={l.name} className="flex justify-between gap-3">
                      <span className="truncate">
                        {l.qty} × {l.name}
                      </span>
                      <span className="shrink-0 tabular-nums">{formatJmd(l.jmd)}</span>
                    </li>
                  ))}
                  {receipt.lines.length + receipt.more > 5 && (
                    <li className="text-ink-muted">
                      and {receipt.lines.length + receipt.more - 5} more items
                    </li>
                  )}
                </ul>
                <p className="mt-4 flex justify-between border-t border-dashed border-line-strong pt-4 font-semibold text-ink">
                  <span>Total</span>
                  <span className="tabular-nums">{formatJmd(receipt.totalJmd)}</span>
                </p>
              </div>
              <figcaption className="mt-3 text-xs font-medium text-on-oxblood-muted">
                The till receipt. Example, at today&rsquo;s prices.
              </figcaption>
            </Reveal>
          )}

          <Reveal as="figure" y={16} delay={0.1}>
            <div className="relative overflow-hidden rounded-xl bg-surface p-1.5">
              <StockPhoto
                name="homeStepToDoor"
                sizes="(min-width: 1024px) 380px, (min-width: 640px) 45vw, 92vw"
                className="aspect-[4/5] rounded-lg sm:aspect-[4/5]"
              />
              <p className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1.5 text-xs font-semibold text-ink shadow-lift">
                <CircleCheck className="size-icon-sm text-leaf" aria-hidden />
                Delivered
              </p>
              <p className="absolute inset-x-4 bottom-4 flex items-start gap-2.5 rounded-lg rounded-bl-sm bg-surface px-3.5 py-3 text-small text-ink shadow-float">
                <WhatsAppLogo className="mt-0.5 size-icon shrink-0 text-whatsapp" />
                <span>Your groceries from Marcia were delivered. Enjoy!</span>
              </p>
            </div>
            <figcaption className="mt-3 text-xs font-medium text-on-oxblood-muted">
              The photo at the door, and the WhatsApp message your family gets. Example.
            </figcaption>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
