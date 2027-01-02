import { CreditCard, LockKeyhole, Wallet } from 'lucide-react'
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { Suspense } from 'react'
import { CheckoutSteps, FlowColumn, FlowTitle, Note, flowCard } from '@/components/account/flow'
import { KitButton, kitButton } from '@/components/account/kit-button'
import { OrderSummary } from '@/components/order/order-summary'
import { Alert } from '@/components/ui/alert'
import { Skeleton } from '@/components/ui/card'
import { iconDisc } from '@/components/ui/kit'
import { PageEnd } from '@/components/ui/page-section'
import { getSettings } from '@/lib/data/site'
import { isDemoMode } from '@/lib/env'
import { formatJmd, formatUsd, usdCentsToJmd } from '@/lib/format'
import { orderForPage } from '@/lib/orders/page-order'
import { availablePaymentMethods } from '@/lib/orders/payment-methods'
import { bankPath, confirmedPath } from '@/lib/orders/payments'
import { changePaymentMethodAction, simulatePaymentAction } from './actions'
import { PayPalButtons } from './paypal-buttons'

export const metadata: Metadata = {
  title: 'Pay for your order',
  robots: { index: false },
}

export default function PayPage(props: PageProps<'/checkout/pay/[orderRef]'>) {
  return (
    <>
      <FlowColumn>
        <Suspense fallback={<Skeleton className="h-[30rem] rounded-xl" />}>
          <Pay {...props} />
        </Suspense>
      </FlowColumn>
      <PageEnd />
    </>
  )
}

async function Pay({ params, searchParams }: PageProps<'/checkout/pay/[orderRef]'>) {
  const [{ orderRef }, { t }] = await Promise.all([params, searchParams])
  const [order, settings] = await Promise.all([orderForPage(orderRef, t), getSettings()])
  if (order.status !== 'awaiting_payment' && order.status !== 'payment_failed') {
    redirect(confirmedPath(order))
  }
  if (order.paymentMethod === 'bank_transfer') redirect(bankPath(order))

  const method = order.paymentMethod === 'card' ? 'card' : 'paypal'
  const other = method === 'card' ? 'paypal' : 'card'
  const methods = availablePaymentMethods(settings)
  const clientId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID

  return (
    <>
      <FlowTitle
        title={`Pay ${formatUsd(order.totalCents)}`}
        kicker={`Order ${order.orderNo} is saved`}
      >
        About {formatJmd(usdCentsToJmd(order.totalCents, order.jmdPerUsd))}. We start shopping as
        soon as payment is confirmed.
      </FlowTitle>
      <CheckoutSteps current={3} className="mt-5 max-w-xl" />
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="flex animate-rise flex-col gap-4 [animation-delay:120ms]">
          {order.status === 'payment_failed' && (
            <Alert tone="warn" title="Your last payment didn’t go through">
              Nothing was charged. Try again below, or choose another way to pay.
            </Alert>
          )}

          <section aria-labelledby="pay-with" className={`${flowCard} flex flex-col gap-5`}>
            <h2 id="pay-with" className="flex items-center gap-3 text-h3 font-semibold text-ink">
              <span className={iconDisc}>
                {method === 'card' ? <CreditCard aria-hidden /> : <Wallet aria-hidden />}
              </span>
              {method === 'card' ? 'Pay by debit or credit card' : 'Pay with PayPal'}
            </h2>

            {isDemoMode() ? (
              <div className="flex flex-col gap-3">
                <Alert tone="info" title="Preview only">
                  The live site shows PayPal’s secure {method === 'card' ? 'card form' : 'button'}{' '}
                  here. On the preview you can try both outcomes.
                </Alert>
                <form action={simulatePaymentAction} className="flex flex-wrap gap-3">
                  <input type="hidden" name="token" value={order.token} />
                  <KitButton type="submit" name="outcome" value="paid" lg>
                    Simulate a successful payment
                  </KitButton>
                  <KitButton type="submit" name="outcome" value="failed" lg variant="outline">
                    Simulate a declined card
                  </KitButton>
                </form>
              </div>
            ) : clientId ? (
              <PayPalButtons clientId={clientId} token={order.token} method={method} />
            ) : (
              <Alert tone="warn" title="Card and PayPal payments aren’t switched on yet">
                Please pay by bank transfer instead.
              </Alert>
            )}

            <Note icon={<LockKeyhole aria-hidden />} className="border-t border-line pt-5">
              PayPal processes the payment. We never see or store your card details.
            </Note>
          </section>

          <form
            action={changePaymentMethodAction}
            className="flex flex-wrap items-center gap-3 px-1"
          >
            <input type="hidden" name="token" value={order.token} />
            <span className="w-full text-small text-ink-muted sm:w-auto">Prefer another way?</span>
            {methods.includes(other) && (
              <button
                type="submit"
                name="method"
                value={other}
                className={kitButton({ variant: 'soft' })}
              >
                {other === 'card' ? 'Pay by card instead' : 'Pay with PayPal instead'}
              </button>
            )}
            {methods.includes('bank_transfer') && (
              <button
                type="submit"
                name="method"
                value="bank_transfer"
                className={kitButton({ variant: 'soft' })}
              >
                Pay by bank transfer instead
              </button>
            )}
          </form>
        </div>

        <OrderSummary
          className="animate-rise [animation-delay:180ms] lg:sticky lg:top-28"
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
    </>
  )
}
