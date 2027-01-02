import {
  Baby,
  BookOpen,
  Cookie,
  MessageSquareText,
  Pill,
  ShoppingBag,
  SprayCan,
} from 'lucide-react'
import type { Metadata } from 'next'
import { WhatsAppLogo } from '@/components/brand/whatsapp-logo'
import { HelpTitle } from '@/components/pages/help/help-title'
import { RequestForm } from '@/components/pages/help/request-form'
import { PageBreadcrumb } from '@/components/sections/page-breadcrumb'
import { btn, card, chip, iconDisc } from '@/components/ui/kit'
import { PageEnd } from '@/components/ui/page-section'
import { cn } from '@/lib/cn'
import { getActiveZones, getSettings } from '@/lib/data/site'
import { formatJamaicanPhone } from '@/lib/format'
import { pageMetadata } from '@/lib/seo'
import Link from 'next/link'

export const metadata: Metadata = pageMetadata({
  title: 'Request an Item from a Store in Jamaica',
  path: '/request',
  description:
    "Can't find it in our shop? Tell us what your family needs and we check the stores in Jamaica for it, then add it to your order at the shelf price.",
})

/** Kinds of item, not real requests: a prompt for what can be asked for. */
const ideas = [
  { icon: Baby, text: 'Formula or diapers we don’t list' },
  { icon: Pill, text: 'Pharmacy items' },
  { icon: SprayCan, text: 'A certain soap or cleaner' },
  { icon: Cookie, text: 'A favourite snack or seasoning' },
  { icon: BookOpen, text: 'School supplies' },
  { icon: ShoppingBag, text: 'A kettle or a fan' },
]

/**
 * Request an item (pages v4, docs/pages-v4/PLAN-C-content.md §1.4): a plain title row and the
 * form at once, with what happens next and ideas beside it.
 */
export default async function RequestPage() {
  const [settings, zones] = await Promise.all([getSettings(), getActiveZones()])
  const on = settings.features.item_requests
  const wa = settings.whatsapp.replace(/\D/g, '')

  const steps = on
    ? [
        { title: 'You ask', body: 'The item, brand and size, how many, and the parish.' },
        {
          title: 'We check and price it',
          body: 'We look in the stores and email you a price, usually the same day.',
        },
        {
          title: 'You accept and pay',
          body: 'Only once you accept. Then we shop and deliver it like any order.',
        },
      ]
    : [
        { title: 'You message us', body: 'The item, brand and size, how many, and the parish.' },
        { title: 'We check the stores', body: 'We look for it in the stores in Jamaica.' },
        {
          title: 'We let you know',
          body: 'Within one working day, whether we can buy it for you.',
        },
      ]

  return (
    <>
      <PageBreadcrumb items={[{ label: 'Request an item' }]} />
      <HelpTitle
        title="Can’t find it in the shop?"
        lead={
          on
            ? 'Tell us what your family needs. We check the stores in Jamaica, send you a price, and you only pay once you accept it.'
            : 'Tell us what your family needs and we’ll let you know if we can buy it for you.'
        }
      />

      <div className="mx-auto grid w-full max-w-wide items-start gap-4 gutter pt-6 md:pt-8 lg:grid-cols-12 lg:gap-6">
        <section
          aria-labelledby="request-form-h"
          className={cn(card, 'animate-settle p-5 motion-reduce:animate-none sm:p-7 lg:col-span-7')}
          style={{ animationDelay: '120ms' }}
        >
          {on ? (
            <>
              <h2 id="request-form-h" className="font-display text-title font-semibold text-ink">
                Tell us what you need
              </h2>
              <p className="mt-1 mb-6 text-small text-ink-muted">
                The more detail, the closer we get to the one at home.
              </p>
              <RequestForm zones={zones.map(({ id, parish }) => ({ id, parish }))} />
            </>
          ) : (
            <div className="flex flex-col items-start gap-3">
              <span className={iconDisc}>
                <MessageSquareText aria-hidden />
              </span>
              <h2 id="request-form-h" className="font-display text-title font-semibold text-ink">
                Send us a message
              </h2>
              <p className="max-w-lg text-body text-ink-body">
                Include the item, the brand and size, how many you need and the parish it’s going
                to. We reply within one working day.
              </p>
              <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                <Link href="/contact" className={cn(btn.primary, btn.lg)}>
                  Message us
                </Link>
                {wa && (
                  <a
                    href={`https://wa.me/${wa}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(btn.outline, btn.lg)}
                  >
                    <WhatsAppLogo className="size-icon" />
                    WhatsApp {formatJamaicanPhone(settings.whatsapp)}
                  </a>
                )}
              </div>
            </div>
          )}
        </section>

        <aside
          aria-labelledby="request-next-h"
          className={cn(
            card,
            'animate-settle p-5 motion-reduce:animate-none sm:p-7 lg:sticky lg:top-[calc(var(--header-height)+1.5rem)] lg:col-span-5',
          )}
          style={{ animationDelay: '180ms' }}
        >
          <h2 id="request-next-h" className="font-display text-title font-semibold text-ink">
            What happens next
          </h2>
          <ol className="mt-5 flex flex-col gap-4">
            {steps.map((s, i) => (
              <li key={s.title} className="flex gap-4">
                <span
                  aria-hidden
                  className="grid size-9 shrink-0 place-items-center rounded-full bg-surface-muted text-small font-semibold text-crimson tabular-nums"
                >
                  {i + 1}
                </span>
                <span>
                  <span className="block text-body font-semibold text-ink">{s.title}</span>
                  <span className="block text-small text-ink-muted">{s.body}</span>
                </span>
              </li>
            ))}
          </ol>
          <div className="mt-6 border-t border-line pt-5">
            <h3 className="text-small font-semibold text-ink">You could ask for</h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {ideas.map(({ icon: Icon, text }) => (
                <li key={text} className={chip}>
                  <Icon className="size-3.5 text-crimson" aria-hidden />
                  {text}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-small text-ink-muted">
              If a store in St. Thomas or Kingston sells it, ask. We’ll tell you honestly if we
              can’t get it.
            </p>
          </div>
        </aside>
      </div>
      <PageEnd />
    </>
  )
}
