import { ArrowLeft, ExternalLink, Mail, MessageCircle, Phone } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'
import {
  AssignDriverForm,
  CancelOrderForm,
  ConfirmTransferForm,
  DeliveredForm,
  FailDeliveryForm,
  ItemCheck,
  MoveButton,
  RefundForm,
  RetryDeliveryButton,
  ShoppedForm,
} from '@/components/admin/orders/order-forms'
import { OutcomeTag } from '@/components/order/item-outcome'
import { StatusPill } from '@/components/ui/badge'
import { requireAdmin } from '@/lib/admin/guard'
import { familyMessage, type FamilyMessage, whatsappLink } from '@/lib/admin/family-whatsapp'
import { canCancel, nextStep } from '@/lib/admin/order-flow'
import { WhatsAppLogo } from '@/components/brand/whatsapp-logo'
import { type AdminOrder, getAdminOrder, listDrivers } from '@/lib/admin/orders'
import { formatDate, formatDateTime, formatJamaicanPhone, formatJmd, formatUsd } from '@/lib/format'
import { ORDER_STATUS } from '@/lib/order-status'
import { isStore, STORES } from '@/lib/stores'
import { SUBSTITUTION_RULES } from '@/lib/substitution'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ orderNo: string }>
}): Promise<Metadata> {
  return { title: `Order ${(await params).orderNo}` }
}

const PAYMENT_STATUS: Record<string, string> = {
  pending: 'Not paid yet',
  captured: 'Paid',
  failed: 'Failed',
  refunded: 'Refunded',
  partially_refunded: 'Partly refunded',
}

const METHOD: Record<string, string> = {
  paypal: 'PayPal',
  card: 'Debit or credit card',
  bank_transfer: 'Bank transfer',
}

/** One order: the next step on top, then what to buy, where it goes and what happened. */
export default async function AdminOrderPage({ params }: { params: Promise<{ orderNo: string }> }) {
  const admin = await requireAdmin()
  const { orderNo } = await params
  if (admin.preview) notFound()
  const order = await getAdminOrder(orderNo)
  if (!order) notFound()
  const drivers =
    order.status === 'confirmed' || order.status === 'awaiting_driver' ? await listDrivers() : []
  const pendingItems = order.items.filter((i) => i.outcome === 'pending').length

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4 sm:p-8">
      <div className="flex flex-col gap-3 border-b border-line pb-5">
        <Link
          href="/admin/orders"
          className="inline-flex min-h-control w-fit items-center gap-2 rounded-md text-small font-semibold text-crimson hover:text-crimson-deep focus-visible:outline-2 focus-visible:outline-signal"
        >
          <ArrowLeft className="size-icon" aria-hidden />
          All orders
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-title text-ink">{order.orderNo}</h1>
          <StatusPill status={order.status} />
        </div>
        <p className="text-small text-ink-muted">
          Placed {formatDateTime(order.createdAt)}. {METHOD[order.paymentMethod]}
          {order.store && isStore(order.store) ? `. Bought at ${STORES[order.store].place}` : ''}.
          Delivery {formatDate(`${order.deliveryDate}T17:00:00Z`)}.
        </p>
      </div>

      <NextStep order={order} drivers={drivers} pendingItems={pendingItems} />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-6 lg:col-span-7">
          <Panel title={`Items (${order.items.length})`}>
            <ul className="flex flex-col divide-y divide-line">
              {order.items.map((item) => (
                <li key={item.id} className="flex flex-col gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-small font-semibold text-ink">
                        {item.quantity} × {item.name}
                      </p>
                      <p className="text-xs text-ink-muted">
                        {[item.size, `${formatUsd(item.unitPriceCents)} each`]
                          .filter(Boolean)
                          .join(', ')}
                      </p>
                      {item.substituteNote && (
                        <p className="mt-1 text-xs text-info">
                          Bought instead: {item.substituteNote}
                        </p>
                      )}
                    </div>
                    {item.outcome !== 'pending' && (
                      <span className="shrink-0 whitespace-nowrap">
                        <OutcomeTag outcome={item.outcome} />
                      </span>
                    )}
                  </div>
                  {order.status === 'shopping' && (
                    <ItemCheck
                      orderNo={order.orderNo}
                      itemId={item.id}
                      outcome={item.outcome}
                      note={item.substituteNote}
                    />
                  )}
                </li>
              ))}
            </ul>
            <dl className="mt-4 flex flex-col gap-1.5 border-t border-line pt-4 text-small">
              <Line label="Items" value={formatUsd(order.subtotalCents)} />
              {order.discountCents > 0 && (
                <Line label="Discount" value={`−${formatUsd(order.discountCents)}`} />
              )}
              {order.taxCents > 0 && <Line label="GCT" value={formatUsd(order.taxCents)} />}
              <Line label="Delivery" value={formatUsd(order.deliveryFeeCents)} />
              <Line label="Total paid" value={formatUsd(order.totalCents)} strong />
              {order.receiptTotalCents !== null && (
                <Line
                  label="Till receipt"
                  value={formatJmd(Math.round(order.receiptTotalCents / 100))}
                />
              )}
            </dl>
          </Panel>

          {(order.photos.receipt || order.photos.door) && (
            <Panel title="Proof photos">
              <div className="grid gap-4 sm:grid-cols-2">
                {(['receipt', 'door'] as const).map((kind) => {
                  const photo = order.photos[kind]
                  if (!photo) return null
                  const label = kind === 'receipt' ? 'Till receipt' : 'At the door'
                  return (
                    <figure key={kind} className="flex flex-col gap-2">
                      <a
                        href={photo.url}
                        target="_blank"
                        rel="noreferrer"
                        className="relative block aspect-3/4 overflow-hidden rounded-md bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={photo.url}
                          alt={label}
                          className="absolute inset-0 size-full object-cover"
                        />
                      </a>
                      <figcaption className="text-xs text-ink-muted">
                        {label}, {formatDateTime(photo.at)}
                      </figcaption>
                    </figure>
                  )
                })}
              </div>
            </Panel>
          )}
        </div>

        <div className="flex flex-col gap-6 lg:col-span-5">
          <Panel title="Deliver to">
            <p className="text-small font-semibold text-ink">{order.recipientName}</p>
            <ContactLinks phone={order.recipientPhone} />
            <address className="mt-3 text-small text-ink-body not-italic">
              {order.street}
              <br />
              {order.community}, {order.parish}
            </address>
            {order.landmark && <Detail label="Landmark" value={order.landmark} />}
            {order.deliveryNotes && <Detail label="Delivery notes" value={order.deliveryNotes} />}
            <Detail
              label="If an item is out of stock"
              value={
                SUBSTITUTION_RULES.find((r) => r.value === order.substitutionRule)?.title ?? ''
              }
            />
            {order.giftMessage && <Detail label="Gift message" value={order.giftMessage} />}
            {order.receiverName && <Detail label="Taken by" value={order.receiverName} />}
            {order.driverName && <Detail label="Driver" value={order.driverName} />}
          </Panel>

          <Panel title="Sender">
            <p className="text-small font-semibold text-ink">{order.senderName}</p>
            <a
              href={`mailto:${order.senderEmail}?subject=${encodeURIComponent(`Your ShipEast order ${order.orderNo}`)}`}
              className="mt-1 inline-flex min-h-control items-center gap-2 text-small font-medium text-crimson hover:text-crimson-deep"
            >
              <Mail className="size-icon" aria-hidden />
              {order.senderEmail}
            </a>
            {order.senderPhone && <ContactLinks phone={order.senderPhone} />}
            <a
              href={`/track/${order.token}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-control items-center gap-2 text-small font-medium text-crimson hover:text-crimson-deep"
            >
              <ExternalLink className="size-icon" aria-hidden />
              The sender’s tracking page
            </a>
          </Panel>

          <Panel title="Payment">
            <dl className="flex flex-col gap-1.5 text-small">
              <Line label="Method" value={METHOD[order.paymentMethod]} />
              <Line
                label="Status"
                value={PAYMENT_STATUS[order.paymentStatus] ?? order.paymentStatus}
              />
              {order.paidAt && <Line label="Paid" value={formatDateTime(order.paidAt)} />}
            </dl>
            {order.payments.length > 0 && (
              <ul className="mt-3 flex flex-col gap-1 border-t border-line pt-3 text-xs text-ink-muted">
                {order.payments.map((p, i) => (
                  <li key={i}>
                    {p.provider === 'bank_transfer' ? 'Bank transfer' : 'PayPal'}{' '}
                    {formatUsd(p.amountCents)},{' '}
                    {(PAYMENT_STATUS[p.status] ?? p.status).toLowerCase()}, {formatDateTime(p.at)}
                    {p.ref ? ` (ref ${p.ref.replace(`${order.orderNo}:`, '')})` : ''}
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="History">
            <ol className="flex flex-col gap-2">
              {order.events.map((e, i) => (
                <li key={i} className="flex items-start justify-between gap-3 text-small">
                  <span className="font-medium text-ink">
                    {ORDER_STATUS[e.status].label}
                    {e.by && <span className="font-normal text-ink-muted">, by {e.by}</span>}
                  </span>
                  <span className="shrink-0 text-xs text-ink-muted">{formatDateTime(e.at)}</span>
                </li>
              ))}
            </ol>
          </Panel>

          {canCancel(order.status) && (
            <details className="rounded-lg border border-line bg-surface">
              <summary className="flex min-h-control cursor-pointer items-center px-4 text-small font-semibold text-danger">
                Cancel this order
              </summary>
              <div className="border-t border-line p-card">
                <p className="mb-3 text-small text-ink-muted">
                  The sender isn’t told automatically. If they paid, refund them in PayPal or by
                  bank, then mark the order refunded.
                </p>
                <CancelOrderForm orderNo={order.orderNo} />
              </div>
            </details>
          )}
        </div>
      </div>
    </div>
  )
}

/** The bold block: the one thing to do next, with its form on a white card. */
function NextStep({
  order,
  drivers,
  pendingItems,
}: {
  order: AdminOrder
  drivers: { id: string; name: string }[]
  pendingItems: number
}) {
  const text = nextStep(order.status, order.paymentMethod)
  if (!text) return null
  const n = order.orderNo
  let form: ReactNode = null
  let extra: ReactNode = null
  // The family's WhatsApp message for this step: before or while the driver is out, then after.
  const familyKind: FamilyMessage | null =
    order.status === 'shopped' || order.status === 'out_for_delivery'
      ? 'on_the_way'
      : order.status === 'delivered'
        ? 'delivered'
        : null
  const familyHref = familyKind
    ? whatsappLink(order.recipientPhone, familyMessage(familyKind, order))
    : null
  switch (order.status) {
    case 'awaiting_payment':
      if (order.paymentMethod === 'bank_transfer') {
        form = <ConfirmTransferForm orderNo={n} total={formatUsd(order.totalCents)} />
      }
      break
    case 'paid':
      form = <MoveButton orderNo={n} to="confirmed" label="Confirm order" />
      break
    case 'confirmed':
    case 'awaiting_driver':
      form = <AssignDriverForm orderNo={n} drivers={drivers} />
      break
    case 'driver_assigned':
      form = <MoveButton orderNo={n} to="shopping" label="Start shopping" />
      break
    case 'shopping':
      form = <ShoppedForm orderNo={n} pendingItems={pendingItems} />
      break
    case 'shopped':
      form = <MoveButton orderNo={n} to="out_for_delivery" label="Set off for delivery" />
      break
    case 'out_for_delivery':
      form = <DeliveredForm orderNo={n} />
      extra = (
        <details className="rounded-md border border-line">
          <summary className="flex min-h-control cursor-pointer items-center px-4 text-small font-semibold text-ink">
            Couldn’t deliver?
          </summary>
          <div className="border-t border-line p-4">
            <FailDeliveryForm orderNo={n} />
          </div>
        </details>
      )
      break
    case 'failed_delivery':
      form = (
        <div className="flex flex-col gap-4">
          {order.failureReason && (
            <p className="text-small text-ink-body">What happened: {order.failureReason}</p>
          )}
          <RetryDeliveryButton orderNo={n} />
        </div>
      )
      extra = <RefundForm orderNo={n} />
      break
    case 'delivered': {
      const missing = order.items
        .filter((i) => i.outcome === 'missing')
        .reduce((sum, i) => sum + i.unitPriceCents * i.quantity, 0)
      form = (
        <div className="flex flex-col gap-3">
          <p className="text-small text-ink-body">
            {missing > 0
              ? `Items not in stock come to ${formatUsd(missing)} before GCT. Refund that first.`
              : 'Every item was bought or swapped. Nothing to refund.'}
          </p>
          <MoveButton orderNo={n} to="closed" label="Close order" />
        </div>
      )
      break
    }
    case 'cancelled':
      form =
        order.paymentStatus === 'captured' ? (
          <RefundForm orderNo={n} />
        ) : (
          <p className="text-small text-ink-body">
            Nothing was paid, so there is nothing to refund.
          </p>
        )
      break
  }
  return (
    <section
      aria-labelledby="next-h"
      className="flex flex-col gap-4 rounded-xl bg-oxblood p-card text-on-dark sm:p-card-lg"
    >
      <div className="flex flex-col gap-1">
        <p className="text-small font-medium text-on-crimson-muted">Next step</p>
        <h2 id="next-h" className="text-h3 text-on-dark">
          {text}
        </h2>
      </div>
      {(form || extra || familyHref) && (
        <div className="flex flex-col gap-4 rounded-lg bg-surface p-card text-ink">
          {familyHref && (
            <div className="flex flex-col gap-2 rounded-md border border-line p-4">
              <p className="text-small text-ink-body">
                {familyKind === 'on_the_way'
                  ? `Tell ${order.recipientName} the order is on the way.`
                  : `Tell ${order.recipientName} it was delivered.`}{' '}
                WhatsApp opens with the message written; press send. No WhatsApp? Call them.
              </p>
              <a
                href={familyHref}
                target="_blank"
                rel="noreferrer"
                className="btn-slide inline-flex min-h-control w-fit items-center gap-2 rounded-md bg-whatsapp-deep px-5 text-small font-semibold text-on-dark [--slide:var(--color-whatsapp-ink)]"
              >
                <WhatsAppLogo className="size-icon" />
                Message the family on WhatsApp
              </a>
            </div>
          )}
          {form}
          {extra}
        </div>
      )}
    </section>
  )
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-lg border border-line bg-surface p-card">
      <h2 className="mb-3 text-h3 text-ink">{title}</h2>
      {children}
    </section>
  )
}

function Line({
  label,
  value,
  strong,
  muted,
}: {
  label: string
  value: string
  strong?: boolean
  muted?: boolean
}) {
  return (
    <div className="flex justify-between gap-4">
      <dt className={muted ? 'text-ink-muted' : 'text-ink-body'}>{label}</dt>
      <dd className={strong ? 'font-semibold text-ink' : muted ? 'text-ink-muted' : 'text-ink'}>
        {value}
      </dd>
    </div>
  )
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <p className="mt-3 text-small">
      <span className="block text-xs font-medium text-ink-muted">{label}</span>
      <span className="text-ink-body">{value}</span>
    </p>
  )
}

/** Call or WhatsApp a Jamaican number. */
function ContactLinks({ phone }: { phone: string }) {
  const digits = phone.replace(/\D/g, '')
  const shown = formatJamaicanPhone(phone) ?? phone
  return (
    <div className="mt-1 flex flex-wrap gap-x-4">
      <a
        href={`tel:+${digits.length === 10 ? `1${digits}` : digits}`}
        className="inline-flex min-h-control items-center gap-2 text-small font-medium text-crimson hover:text-crimson-deep"
      >
        <Phone className="size-icon" aria-hidden />
        {shown}
      </a>
      <a
        href={`https://wa.me/${digits.length === 10 ? `1${digits}` : digits}`}
        target="_blank"
        rel="noreferrer"
        className="inline-flex min-h-control items-center gap-2 text-small font-medium text-crimson hover:text-crimson-deep"
      >
        <MessageCircle className="size-icon" aria-hidden />
        WhatsApp
      </a>
    </div>
  )
}
