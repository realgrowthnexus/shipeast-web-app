import { LockKeyhole } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { Suspense } from 'react'
import { CheckoutSteps, FlowColumn, FlowTitle, Note } from '@/components/account/flow'
import { OrderSummary } from '@/components/order/order-summary'
import { Skeleton } from '@/components/ui/card'
import { PageEnd } from '@/components/ui/page-section'
import { listAddresses } from '@/lib/account/store'
import { getAccount } from '@/lib/auth/session'
import { readBasket } from '@/lib/basket/cookie'
import { priceBasket } from '@/lib/basket/pricing'
import { getCatalogue } from '@/lib/data/catalogue'
import { getSettings } from '@/lib/data/site'
import { formatUsd } from '@/lib/format'
import { deliveryOptions } from '@/lib/orders/delivery'
import { availablePaymentMethods } from '@/lib/orders/payment-methods'
import { CheckoutForm } from './checkout-form'

export const metadata: Metadata = {
  title: 'Checkout',
  robots: { index: false },
}

export default function CheckoutPage() {
  return (
    <>
      <FlowColumn>
        <FlowTitle title="Checkout" back={{ href: '/basket', label: 'Basket' }}>
          Who receives it, when, and how you pay.
        </FlowTitle>
        <CheckoutSteps current={2} className="mt-5 max-w-xl" />
        <div className="mt-6">
          <Suspense fallback={<CheckoutSkeleton />}>
            <CheckoutView />
          </Suspense>
        </div>
      </FlowColumn>
      <PageEnd />
    </>
  )
}

async function CheckoutView() {
  // Pricing and delivery days read the clock, so this part always renders per request.
  await connection()
  const [basket, catalogue, settings, account] = await Promise.all([
    readBasket(),
    getCatalogue(),
    getSettings(),
    getAccount(),
  ])
  const priced = priceBasket(basket, catalogue)
  if (!priced.canCheckout || !priced.zone) redirect('/basket')
  const saved = account ? await listAddresses(account) : []
  const parish = priced.zone.parish

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
      <div className="animate-rise [animation-delay:120ms]">
        <CheckoutForm
          parish={priced.zone.parish}
          community={priced.area?.name ?? null}
          deliveryDays={deliveryOptions(priced.zone, new Date())}
          paymentMethods={availablePaymentMethods(settings)}
          totalLabel={formatUsd(priced.totalCents)}
          sender={
            account && { fullName: account.fullName, email: account.email, phone: account.phone }
          }
          addresses={saved.filter((a) => a.parish === parish)}
          otherParishAddresses={saved.filter((a) => a.parish !== parish).length}
        />
      </div>
      <div className="flex animate-rise flex-col gap-4 [animation-delay:180ms] lg:sticky lg:top-28">
        <OrderSummary
          lines={priced.lines.map((l) => ({
            key: `${l.kind}-${l.id}`,
            name: l.name,
            quantity: l.quantity,
            totalCents: l.totalCents,
          }))}
          subtotalCents={priced.subtotalCents}
          discountCents={priced.discountCents}
          taxCents={priced.taxCents}
          taxPercent={priced.taxPercent}
          deliveryCents={priced.deliveryCents ?? 0}
          totalCents={priced.totalCents}
          jmdPerUsd={settings.jmdPerUsd}
          parish={priced.area ? `${priced.area.name}, ${priced.zone.parish}` : priced.zone.parish}
          footer={
            <Link
              href="/basket"
              className="text-small font-semibold text-crimson underline-offset-2 hover:underline"
            >
              Change your basket
            </Link>
          }
        />
        <Note icon={<LockKeyhole aria-hidden />} className="px-1">
          Payments are handled by PayPal or your bank. We never see or store your card details.
        </Note>
      </div>
    </div>
  )
}

function CheckoutSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]" aria-hidden>
      <Skeleton className="h-[40rem] rounded-xl" />
      <Skeleton className="h-80 rounded-xl" />
    </div>
  )
}
