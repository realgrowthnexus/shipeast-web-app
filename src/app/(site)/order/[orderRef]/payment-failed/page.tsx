import { CircleAlert } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Suspense } from 'react'
import { FlowColumn, flowCard } from '@/components/account/flow'
import { KitLink, kitButton } from '@/components/account/kit-button'
import { Skeleton } from '@/components/ui/card'
import { PageEnd } from '@/components/ui/page-section'
import { getSettings } from '@/lib/data/site'
import { formatUsd } from '@/lib/format'
import { orderForPage } from '@/lib/orders/page-order'
import { availablePaymentMethods } from '@/lib/orders/payment-methods'
import { confirmedPath, payPath } from '@/lib/orders/payments'
import { changePaymentMethodAction } from '../../../checkout/pay/[orderRef]/actions'

export const metadata: Metadata = {
  title: 'Payment didn’t go through',
  robots: { index: false },
}

/** PayPal issue codes, in plain words. Anything else gets the general message. */
const REASONS: Record<string, string> = {
  INSTRUMENT_DECLINED: 'Your card or PayPal account declined the payment.',
  PAYER_ACTION_REQUIRED: 'Your bank asked for an extra check that wasn’t finished.',
  TRANSACTION_REFUSED: 'The payment was refused by your bank or PayPal.',
  PAYER_CANNOT_PAY: 'PayPal couldn’t take payment from this account.',
}

export default function PaymentFailedPage(props: PageProps<'/order/[orderRef]/payment-failed'>) {
  return (
    <>
      <FlowColumn narrow="sm">
        <Suspense fallback={<Skeleton className="h-96 rounded-xl" />}>
          <Failed {...props} />
        </Suspense>
      </FlowColumn>
      <PageEnd />
    </>
  )
}

async function Failed({ params, searchParams }: PageProps<'/order/[orderRef]/payment-failed'>) {
  const [{ orderRef }, query] = await Promise.all([params, searchParams])
  const [order, settings] = await Promise.all([orderForPage(orderRef, query.t), getSettings()])
  if (order.status !== 'payment_failed' && order.status !== 'awaiting_payment') {
    redirect(confirmedPath(order))
  }
  const reason = typeof query.reason === 'string' ? REASONS[query.reason] : undefined
  const methods = availablePaymentMethods(settings).filter((m) => m !== order.paymentMethod)
  const label = {
    paypal: 'Pay with PayPal',
    card: 'Pay by card',
    bank_transfer: 'Pay by bank transfer',
  }

  return (
    <div
      className={`${flowCard} flex animate-rise flex-col items-center gap-5 text-center sm:p-10`}
    >
      <span className="grid size-14 animate-settle place-items-center rounded-full bg-danger-tint text-danger [animation-delay:120ms]">
        <CircleAlert className="size-7" aria-hidden />
      </span>
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-h1 font-semibold text-balance text-ink">
          Your payment didn’t go through
        </h1>
        <p className="text-body text-pretty text-ink-muted">
          {reason ?? 'The payment wasn’t completed.'} Nothing was charged. Order{' '}
          <strong className="font-semibold text-ink">{order.orderNo}</strong> is saved, so you can
          try again without filling anything in.
        </p>
      </div>

      <div className="flex w-full max-w-sm flex-col gap-3">
        <KitLink href={payPath(order)} lg block>
          Try again, {formatUsd(order.totalCents)}
        </KitLink>
        {methods.length > 0 && (
          <form action={changePaymentMethodAction} className="flex flex-col gap-3">
            <input type="hidden" name="token" value={order.token} />
            {methods.map((m) => (
              <button
                key={m}
                type="submit"
                name="method"
                value={m}
                className={kitButton({ variant: 'outline', block: true })}
              >
                {label[m]} instead
              </button>
            ))}
          </form>
        )}
      </div>
      <p className="border-t border-line pt-5 text-small text-ink-muted">
        Still stuck?{' '}
        <Link
          href="/contact"
          className="font-semibold text-crimson underline-offset-2 hover:underline"
        >
          Message us
        </Link>{' '}
        with your order number and we’ll help.
      </p>
    </div>
  )
}
