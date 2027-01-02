import { ArrowRight, CalendarDays, Gift, MapPin, Repeat, Truck } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { Reveal } from '@/components/motion/reveal'
import { ItemOutcome } from '@/components/order/item-outcome'
import { ProofFrame } from '@/components/pages/help/proof-frame'
import { TrackStepper } from '@/components/pages/help/track-stepper'
import { Alert } from '@/components/ui/alert'
import { StatusPill } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/card'
import { arrow, card, iconDisc } from '@/components/ui/kit'
import { Band, PageEnd, PageSection } from '@/components/ui/page-section'
import { cn } from '@/lib/cn'
import { formatDate, formatDateTime, formatUsd } from '@/lib/format'
import { ORDER_STATUS } from '@/lib/order-status'
import { stageTimes } from '@/lib/orders/page-order'
import { getSenderOrder } from '@/lib/orders/store'
import type { SenderOrder } from '@/lib/orders/types'
import { SUBSTITUTION_RULES } from '@/lib/substitution'
import { AutoRefresh } from './auto-refresh'

export const metadata: Metadata = {
  title: 'Order tracking',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
}

const FINAL: SenderOrder['status'][] = ['delivered', 'closed', 'cancelled', 'refunded']

export default function TrackOrderPage({ params }: PageProps<'/track/[token]'>) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-wide gutter pt-4 md:pt-6">
          <Skeleton className="h-10 w-72 rounded-md" />
          <Skeleton className="mt-6 h-48 rounded-2xl" />
          <Skeleton className="mt-12 h-96 rounded-2xl" />
        </div>
      }
    >
      <Tracking params={params} />
    </Suspense>
  )
}

/**
 * One order's tracking page (pages v4, docs/pages-v4/PLAN-C-content.md §1.6): the order and its
 * status first, the live stepper in one card, the receipt and the door as framed photos on the
 * one oxblood band, then the items.
 */
async function Tracking({ params }: { params: PageProps<'/track/[token]'>['params'] }) {
  const { token } = await params
  const order = await getSenderOrder(token)
  if (!order) notFound()

  const info = ORDER_STATUS[order.status]
  const rule = SUBSTITUTION_RULES.find((r) => r.value === order.substitutionRule)
  const refunds = order.items.reduce((n, i) => n + i.refundCents, 0)
  const outcomeShown = order.items.some((i) => i.outcome !== 'pending')
  const moving = !FINAL.includes(order.status)
  const hasPhoto = Boolean(order.photos.receipt || order.photos.door)

  return (
    <>
      {moving && <AutoRefresh />}

      <section aria-labelledby="page-h1" className="mx-auto w-full max-w-wide gutter pt-4 md:pt-6">
        <div className="animate-rise motion-reduce:animate-none">
          <div className="flex flex-wrap items-center gap-3">
            <h1 id="page-h1" className="font-display text-h1 font-semibold text-ink">
              Order {order.orderNo}
            </h1>
            <StatusPill status={order.status} />
          </div>
          <ul className="mt-3 flex flex-col gap-x-6 gap-y-1.5 text-body text-ink-body sm:flex-row sm:flex-wrap">
            <li className="flex gap-2">
              <MapPin className="mt-1 size-icon-sm shrink-0 text-crimson" aria-hidden />
              <span>
                For {order.recipientName}, {order.community},{' '}
                <span className="whitespace-nowrap">{order.parish}</span>
              </span>
            </li>
            <li className="flex gap-2">
              <CalendarDays className="mt-1 size-icon-sm shrink-0 text-crimson" aria-hidden />
              {order.deliveredAt
                ? `Delivered ${formatDateTime(order.deliveredAt)}`
                : `Delivery day ${formatDate(`${order.deliveryDate}T17:00:00Z`)}`}
            </li>
          </ul>
        </div>

        {(order.preview || info.stage === null) && (
          <div className="mt-6 flex flex-col gap-3">
            {order.preview && (
              <Alert tone="info" title="Preview only">
                This is a sample order on the preview site, with made-up details.
              </Alert>
            )}
            {info.stage === null && (
              <Alert tone={info.tone === 'danger' ? 'danger' : 'warn'} title={info.label}>
                {info.senderText}
              </Alert>
            )}
          </div>
        )}

        <div
          className={cn(
            card,
            'mt-6 animate-settle rounded-2xl p-5 motion-reduce:animate-none sm:p-7',
          )}
          style={{ animationDelay: '120ms' }}
        >
          <h2 className="sr-only">Progress</h2>
          <div className="mb-6 hidden flex-wrap items-center justify-between gap-3 md:flex">
            <p className="font-display text-h3 font-semibold text-balance text-ink">
              {info.senderText}
            </p>
            {order.driverFirstName && moving && (
              <p className="inline-flex items-center gap-2 text-small text-ink-body">
                <Truck className="size-icon text-crimson" aria-hidden />
                Your driver is {order.driverFirstName}.
              </p>
            )}
          </div>
          <TrackStepper status={order.status} times={stageTimes(order.events)} />
          {order.driverFirstName && moving && (
            <p className="mt-5 flex items-center gap-2 border-t border-line pt-4 text-small text-ink-body md:hidden">
              <Truck className="size-icon text-crimson" aria-hidden />
              Your driver is {order.driverFirstName}.
            </p>
          )}
        </div>
      </section>

      <Band
        tone="oxblood"
        labelledBy="proof"
        innerClassName="grid items-center gap-8 md:grid-cols-12 lg:gap-12"
      >
        <Reveal y={0} className="md:col-span-5">
          <h2 id="proof" className="font-display text-h2 font-semibold text-balance">
            The receipt and the door
          </h2>
          <p className="mt-3 max-w-md text-body text-on-oxblood-muted">
            Two photos from the driver: the store’s till receipt, and the bags at the door.
          </p>
          {order.receiverName && (
            <p className="mt-4 text-small text-on-dark">
              Received by <strong className="font-semibold">{order.receiverName}</strong>
              {order.deliveredAt && ` at ${formatDateTime(order.deliveredAt)}`}.
            </p>
          )}
          {hasPhoto && (
            <Link
              href={`/track/${order.token}/photos`}
              className="group mt-6 inline-flex min-h-control items-center gap-2 text-small font-semibold text-on-dark underline decoration-blush decoration-2 underline-offset-4 transition-colors hover:decoration-on-dark"
            >
              See them full size
              <ArrowRight className={arrow} aria-hidden />
            </Link>
          )}
        </Reveal>
        <div className="grid w-full max-w-xl grid-cols-2 gap-3 justify-self-end sm:gap-5 md:col-span-7">
          <Reveal y={16}>
            <ProofFrame
              kind="receipt"
              photo={order.photos.receipt}
              alt={`Store receipt for order ${order.orderNo}`}
            />
          </Reveal>
          <Reveal y={16} delay={0.08}>
            <ProofFrame
              kind="door"
              photo={order.photos.door}
              alt={`Delivery to ${order.recipientName}`}
            />
          </Reveal>
        </div>
      </Band>

      <PageSection
        id="items"
        title="Items"
        sub={
          outcomeShown ? 'What the driver found at the store.' : 'What the driver will shop for.'
        }
      >
        <div className="grid items-start gap-4 lg:grid-cols-12 lg:gap-6">
          <Reveal className="lg:col-span-8">
            <ul className={cn(card, 'divide-y divide-line overflow-hidden')}>
              {order.items.map((item, i) => (
                <li
                  key={i}
                  className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 px-5 py-4"
                >
                  <div className="flex min-w-0 flex-col">
                    <span className="text-body font-semibold text-ink">
                      {item.name}{' '}
                      <span className="font-normal text-ink-muted">× {item.quantity}</span>
                    </span>
                    <span className="text-small text-ink-muted">{item.size}</span>
                    {item.substituteNote && (
                      <span className="text-small text-ink-body">
                        Swapped: {item.substituteNote}
                      </span>
                    )}
                  </div>
                  <ItemOutcome item={item} />
                </li>
              ))}
            </ul>
            {refunds > 0 && (
              <p className="mt-3 text-small text-ink-body">
                {formatUsd(refunds)} is being refunded for items the store didn’t have.
              </p>
            )}
          </Reveal>

          {(order.giftMessage || (!outcomeShown && rule)) && (
            <div className="flex flex-col gap-4 lg:col-span-4">
              {order.giftMessage && (
                <Reveal as="section" aria-labelledby="gift" className={cn(card, 'flex gap-4 p-5')}>
                  <span className={iconDisc}>
                    <Gift aria-hidden />
                  </span>
                  <div>
                    <h3 id="gift" className="text-body font-semibold text-ink">
                      Gift message
                    </h3>
                    <p className="mt-1 text-small text-ink-body">{order.giftMessage}</p>
                  </div>
                </Reveal>
              )}
              {!outcomeShown && rule && (
                <Reveal delay={0.08} className={cn(card, 'flex gap-4 p-5')}>
                  <span className={iconDisc}>
                    <Repeat aria-hidden />
                  </span>
                  <div>
                    <h3 className="text-body font-semibold text-ink">
                      If something is out of stock
                    </h3>
                    <p className="mt-1 text-small text-ink-body">
                      {rule.title}. {rule.body}
                    </p>
                  </div>
                </Reveal>
              )}
            </div>
          )}
        </div>
      </PageSection>
      <PageEnd />
    </>
  )
}
