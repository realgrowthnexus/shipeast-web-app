import { DoorOpen, PackageSearch, ReceiptText, Route } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Reveal } from '@/components/motion/reveal'
import { TrackForm } from '@/components/pages/help/track-form'
import { PageBreadcrumb } from '@/components/sections/page-breadcrumb'
import { card, chip, iconDisc } from '@/components/ui/kit'
import { HeroFrame, PageEnd, PageSection } from '@/components/ui/page-section'
import { cn } from '@/lib/cn'
import { demoOrders } from '@/lib/demo/orders'
import { isDemoMode } from '@/lib/env'
import { ORDER_STATUS } from '@/lib/order-status'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  title: 'Track Your Grocery Order in Jamaica',
  path: '/track',
  description:
    'Track a ShipEast order with your order number and email: see each step from shopping to the door, the till receipt photo and the photo at the door.',
})

const shows = [
  {
    icon: Route,
    title: 'Every step, as it happens',
    body: 'Paid, shopping, on the way, delivered, with the time of each.',
  },
  {
    icon: ReceiptText,
    title: 'The till receipt',
    body: 'A photo of the store’s receipt, once the driver has shopped.',
  },
  {
    icon: DoorOpen,
    title: 'The photo at the door',
    body: 'The bags at the door, and who received them.',
  },
]

/**
 * Track an order (pages v4, docs/pages-v4/PLAN-C-content.md §1.5): a white centred statement
 * with the find row, then what the tracking link shows.
 */
export default function TrackPage() {
  return (
    <>
      <PageBreadcrumb items={[{ label: 'Track an order' }]} />
      <HeroFrame tone="surface" className="lg:min-h-[22rem]">
        <div className="mx-auto flex max-w-3xl flex-col items-center px-5 py-10 text-center sm:px-10 md:py-14">
          <div className="flex animate-rise flex-col items-center motion-reduce:animate-none">
            <span className={cn(iconDisc, 'size-12')}>
              <PackageSearch aria-hidden />
            </span>
            <h1
              id="page-h1"
              className="mt-4 font-display text-h1 font-semibold text-balance text-ink"
            >
              Track an order
            </h1>
            <p className="mt-2 max-w-xl text-body text-ink-body">
              Open the link in your order email, or enter your order number and the email you
              ordered with. Your family can use the same link; no account needed.
            </p>
          </div>
          <div
            className="mt-8 w-full animate-settle motion-reduce:animate-none"
            style={{ animationDelay: '140ms' }}
          >
            <TrackForm />
          </div>
          {isDemoMode() && (
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-small">
              <span className="text-ink-muted">Preview orders:</span>
              {demoOrders.map((o) => (
                <Link
                  key={o.token}
                  href={`/track/${o.token}`}
                  className={cn(chip, 'min-h-9 hover:border-crimson hover:text-crimson')}
                >
                  {o.orderNo}
                  <span className="font-normal text-ink-muted">{ORDER_STATUS[o.status].label}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </HeroFrame>

      <PageSection
        id="track-shows"
        title="What your tracking link shows"
        sub="The same page for you and your family, updated as the order moves."
      >
        <ul className="grid gap-3 sm:gap-4 md:grid-cols-3">
          {shows.map(({ icon: Icon, title, body }, i) => (
            <Reveal as="li" key={title} delay={i * 0.08} className={cn(card, 'flex gap-4 p-5')}>
              <span className={iconDisc}>
                <Icon aria-hidden />
              </span>
              <span>
                <span className="block text-body font-semibold text-ink">{title}</span>
                <span className="mt-0.5 block text-small text-ink-muted">{body}</span>
              </span>
            </Reveal>
          ))}
        </ul>
        <p className="mt-6 text-small text-ink-muted">
          No email from us?{' '}
          <Link
            href="/contact"
            className="font-semibold text-crimson underline-offset-4 hover:underline"
          >
            Contact us
          </Link>{' '}
          with your name and the day you ordered.
        </p>
      </PageSection>
      <PageEnd />
    </>
  )
}
