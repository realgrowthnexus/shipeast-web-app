import { Clock, Landmark } from 'lucide-react'
import type { Metadata } from 'next'
import { Suspense } from 'react'
import { CheckoutSteps, FlowColumn, FlowTitle, Note, flowCard } from '@/components/account/flow'
import { KitLink } from '@/components/account/kit-button'
import { OrderSummary } from '@/components/order/order-summary'
import { Alert } from '@/components/ui/alert'
import { Skeleton } from '@/components/ui/card'
import { iconDisc } from '@/components/ui/kit'
import { PageEnd } from '@/components/ui/page-section'
import { CopyButton } from '@/components/ui/copy-button'
import { getSettings } from '@/lib/data/site'
import { formatDateTime, formatJmd, formatUsd, usdCentsToJmd } from '@/lib/format'
import { orderForPage, trackingPath } from '@/lib/orders/page-order'
import { bankTransferConfigured } from '@/lib/orders/payment-methods'

export const metadata: Metadata = {
  title: 'Pay by bank transfer',
  robots: { index: false },
}

export default function BankTransferPage(props: PageProps<'/checkout/bank-transfer/[orderRef]'>) {
  return (
    <>
      <FlowColumn>
        <Suspense fallback={<Skeleton className="h-[36rem] rounded-xl" />}>
          <BankTransfer {...props} />
        </Suspense>
      </FlowColumn>
      <PageEnd />
    </>
  )
}

async function BankTransfer({
  params,
  searchParams,
}: PageProps<'/checkout/bank-transfer/[orderRef]'>) {
  const [{ orderRef }, { t }] = await Promise.all([params, searchParams])
  const [order, settings] = await Promise.all([orderForPage(orderRef, t), getSettings()])
  const bank = settings.bankTransfer
  const ready = bankTransferConfigured(settings)
  const deadline = new Date(
    new Date(order.createdAt).getTime() + settings.bankTransferHoursToPay * 60 * 60 * 1000,
  )
  const paid = order.status !== 'awaiting_payment'

  const rows: [string, string, boolean][] = [
    ['Amount', formatUsd(order.totalCents), true],
    ['Reference', order.orderNo, true],
    ['Bank', bank.bankName, false],
    ['Account name', bank.accountName, false],
    ['Account number', bank.accountNumber, true],
    ['Branch', bank.branch, false],
    ['Account type', bank.accountType, false],
    ['Currency', bank.currency, false],
  ]

  return (
    <>
      <FlowTitle
        title={paid ? 'Your transfer has arrived' : 'Now send the bank transfer'}
        kicker={`Order ${order.orderNo} is saved`}
      >
        {paid
          ? 'Thank you. We’re getting your order ready.'
          : 'We start shopping as soon as the money lands in our account. Use your order number as the reference so we can match it.'}
      </FlowTitle>
      <CheckoutSteps current={paid ? 5 : 3} className="mt-5 max-w-xl" />

      {order.preview && (
        <Alert tone="info" title="Preview only" className="mt-6">
          This is a sample order on the preview site. Don’t send any money.
        </Alert>
      )}

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <section
          aria-labelledby="bank-details"
          className={`${flowCard} flex animate-rise flex-col gap-4 [animation-delay:120ms]`}
        >
          <h2 id="bank-details" className="flex items-center gap-3 text-h3 font-semibold text-ink">
            <span className={iconDisc}>
              <Landmark aria-hidden />
            </span>
            Transfer details
          </h2>
          {ready ? (
            <dl className="divide-y divide-line">
              {rows
                .filter(([, value]) => value)
                .map(([label, value, copy]) => (
                  <div
                    key={label}
                    className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3"
                  >
                    <dt className="text-small text-ink-muted">{label}</dt>
                    <dd className="flex items-center gap-2 text-body font-semibold text-ink tabular-nums">
                      {value}
                      {copy && <CopyButton value={value} label={label} />}
                    </dd>
                  </div>
                ))}
            </dl>
          ) : (
            <Alert tone="warn" title="Bank details aren’t set up yet">
              ShipEast will add its account here before launch. Until then, nothing needs to be
              sent.
            </Alert>
          )}
          {bank.notes && <p className="text-small text-ink-body">{bank.notes}</p>}
          <p className="text-small text-ink-muted">
            That is about {formatJmd(usdCentsToJmd(order.totalCents, order.jmdPerUsd))}. Send the
            exact US dollar amount; bank fees on your side are yours to cover.
          </p>
        </section>

        <div className="flex animate-rise flex-col gap-4 [animation-delay:180ms]">
          {!paid && (
            <div className={`${flowCard} flex flex-col gap-4`}>
              <Note
                icon={<Clock aria-hidden />}
                title={`Please pay by ${formatDateTime(deadline)}`}
              >
                Jamaica time. After that the order is cancelled and nothing is owed.
              </Note>
              <p className="text-small text-ink-muted">
                Keep your order number, {order.orderNo}. The tracking page shows when your transfer
                has arrived.
              </p>
              <KitLink href={trackingPath(order)} variant="outline" block>
                Track this order
              </KitLink>
            </div>
          )}
          {paid && (
            <KitLink href={trackingPath(order)} block lg>
              Track this order
            </KitLink>
          )}
          <OrderSummary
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
      </div>
    </>
  )
}
