import { ArrowRight, CircleCheck, Hourglass, UserRoundPlus } from 'lucide-react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { Suspense } from 'react'
import { CheckoutSteps, FlowColumn, flowCard } from '@/components/account/flow'
import { KitLink } from '@/components/account/kit-button'
import { OrderSummary } from '@/components/order/order-summary'
import { Alert } from '@/components/ui/alert'
import { Skeleton } from '@/components/ui/card'
import { actionLink, arrow, iconDisc } from '@/components/ui/kit'
import { PageEnd } from '@/components/ui/page-section'
import { CopyButton } from '@/components/ui/copy-button'
import { getAccount } from '@/lib/auth/session'
import { formatDate } from '@/lib/format'
import { orderForPage, trackingPath } from '@/lib/orders/page-order'
import { bankPath, failedPath } from '@/lib/orders/payments'
import { site } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Order confirmed',
  robots: { index: false },
}

export default function ConfirmedPage(props: PageProps<'/order/[orderRef]/confirmed'>) {
  return (
    <>
      <FlowColumn narrow="md">
        <Suspense fallback={<Skeleton className="h-[34rem] rounded-xl" />}>
          <Confirmed {...props} />
        </Suspense>
      </FlowColumn>
      <PageEnd />
    </>
  )
}

async function Confirmed({ params, searchParams }: PageProps<'/order/[orderRef]/confirmed'>) {
  const [{ orderRef }, { t }] = await Promise.all([params, searchParams])
  const [order, account] = await Promise.all([orderForPage(orderRef, t), getAccount()])
  if (order.status === 'payment_failed') redirect(failedPath(order))
  if (order.status === 'awaiting_payment' && order.paymentMethod === 'bank_transfer') {
    redirect(bankPath(order))
  }
  const processing = order.status === 'awaiting_payment'
  const trackUrl = `${site.url}${trackingPath(order)}`
  const shareText = `Your groceries from ShipEast are on the way. Follow the order here: ${trackUrl}`
  const day = formatDate(`${order.deliveryDate}T17:00:00Z`)

  const steps = [
    ['We check your order', 'and line up a driver in ' + order.parish + '.'],
    ['The driver shops', 'and sends a photo of the store receipt.'],
    [
      'Delivered on ' + day,
      `to ${order.recipientName}, with a photo at the door. They get a WhatsApp message before the driver arrives.`,
    ],
  ]

  return (
    <div className="flex flex-col gap-4">
      <CheckoutSteps current={processing ? 3 : 5} className="mx-auto mb-2 w-full max-w-xl" />

      <section
        aria-labelledby="page-h1"
        className={`${flowCard} flex animate-rise flex-col items-center gap-6 text-center sm:p-10`}
      >
        <span className="grid size-14 animate-settle place-items-center rounded-full bg-ok-tint text-ok [animation-delay:120ms]">
          {processing ? (
            <Hourglass className="size-7" aria-hidden />
          ) : (
            <CircleCheck className="size-7" aria-hidden />
          )}
        </span>
        <div className="flex flex-col items-center gap-2">
          <h1 id="page-h1" className="font-display text-h1 font-semibold text-balance text-ink">
            {processing ? 'Your payment is being processed' : 'Thank you, your order is in'}
          </h1>
          <p className="max-w-xl text-body text-ink-muted">
            {processing
              ? 'Your order is saved. PayPal is still confirming the payment. We start as soon as it clears, usually within minutes.'
              : 'Your order is paid. We’ll take it from here.'}
          </p>
          <p className="mt-1 inline-flex items-center gap-2 rounded-full bg-surface-muted py-0.5 pr-1 pl-4 text-small text-ink-body">
            Order number <strong className="font-semibold text-ink">{order.orderNo}</strong>
            <CopyButton value={order.orderNo} label="order number" />
          </p>
        </div>

        {order.preview && (
          <Alert tone="info" title="Preview only" className="w-full text-left">
            This is a sample order on the preview site. Nothing was charged and nothing will be
            delivered.
          </Alert>
        )}

        <div className="w-full border-t border-line pt-6 text-left">
          <h2 id="next" className="text-body font-semibold text-ink">
            What happens next
          </h2>
          <ol aria-labelledby="next" className="mt-4 grid gap-4 sm:grid-cols-3">
            {steps.map(([title, body], i) => (
              <li key={title} className="flex gap-3 sm:flex-col">
                <span className={`${iconDisc} text-small font-semibold tabular-nums`}>{i + 1}</span>
                <span className="flex flex-col gap-0.5 text-small">
                  <span className="font-semibold text-ink">{title}</span>
                  <span className="text-ink-muted">{body}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>

        <div className="flex w-full flex-col gap-3 border-t border-line pt-6 text-left">
          <h2 id="share" className="text-body font-semibold text-ink">
            Share the tracking link
          </h2>
          <p className="-mt-2 text-small text-ink-muted">
            Anyone with this link can follow the order and see the photos. No account needed.
          </p>
          <div className="flex items-center gap-2 rounded-md bg-surface-muted py-1 pr-1 pl-4">
            <span className="min-w-0 flex-1 truncate text-small text-ink-body">{trackUrl}</span>
            <CopyButton value={trackUrl} label="tracking link" />
          </div>
          <div className="flex flex-wrap gap-3">
            <KitLink href={trackingPath(order)} lg className="group">
              Track this order
              <ArrowRight className={arrow} aria-hidden />
            </KitLink>
            <KitLink
              href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
              variant="outline"
              lg
            >
              Send on WhatsApp
            </KitLink>
          </div>
        </div>
      </section>

      {!account && (
        <section
          aria-labelledby="account-offer"
          className={`${flowCard} flex animate-rise flex-col gap-4 [animation-delay:120ms] sm:flex-row sm:items-center sm:justify-between`}
        >
          <div className="flex gap-3">
            <span className={iconDisc}>
              <UserRoundPlus aria-hidden />
            </span>
            <div>
              <h2 id="account-offer" className="text-body font-semibold text-ink">
                Send again in one tap next time
              </h2>
              <p className="mt-0.5 text-small text-ink-muted">
                Create a free account with {order.senderEmail} and this order moves into it, with
                its receipt and door photo.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 pl-13 sm:pl-0">
            <KitLink
              href={`/signup?email=${encodeURIComponent(order.senderEmail)}&next=%2Faccount%2Forders`}
            >
              Create account
            </KitLink>
            <Link href="/signin?next=%2Faccount%2Forders" className={actionLink}>
              Sign in
            </Link>
          </div>
        </section>
      )}

      <OrderSummary
        className="animate-rise [animation-delay:180ms]"
        lines={order.items.map((i, n) => ({
          key: String(n),
          name: i.name,
          quantity: i.quantity,
          totalCents: i.unitPriceCents * i.quantity,
        }))}
        subtotalCents={order.subtotalCents}
        discountCents={order.discountCents}
        taxCents={order.taxCents}
        taxPercent={order.taxPercent}
        deliveryCents={order.deliveryFeeCents}
        totalCents={order.totalCents}
        jmdPerUsd={order.jmdPerUsd}
        parish={order.parish}
      />
    </div>
  )
}
