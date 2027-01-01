import { ChevronRight, ShoppingBag } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { AdminPageHead } from '@/components/admin/page-head'
import { StatusPill } from '@/components/ui/badge'
import { requireAdmin } from '@/lib/admin/guard'
import { ORDER_VIEWS, parseView } from '@/lib/admin/order-flow'
import { type AdminOrderRow, countOrdersByStatus, listAdminOrders } from '@/lib/admin/orders'
import { cn } from '@/lib/cn'
import { formatDate, formatUsd } from '@/lib/format'
import { addDays, jamaicaClock } from '@/lib/orders/delivery'

export const metadata: Metadata = { title: 'Orders' }

/**
 * Every order, grouped by what it needs. "To do" is the admin's inbox: transfers to check,
 * paid orders to confirm, orders without a driver, failed deliveries. Soonest delivery first.
 */
export default async function AdminOrders({
  searchParams,
}: {
  searchParams: Promise<{ view?: string | string[] }>
}) {
  const admin = await requireAdmin()
  const view = parseView((await searchParams).view)
  const [orders, counts] = admin.preview
    ? [[], {}]
    : await Promise.all([listAdminOrders(view), countOrdersByStatus()])
  const count = (statuses: readonly string[]) =>
    statuses.length
      ? statuses.reduce((n, s) => n + (counts[s as keyof typeof counts] ?? 0), 0)
      : Object.values(counts).reduce((n, c) => n + (c ?? 0), 0)
  const today = jamaicaClock(new Date()).date

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-5 p-4 sm:p-8">
      <AdminPageHead
        title="Orders"
        lead="Open an order to do its next step. Orders due soonest are at the top."
      />
      {admin.preview && (
        <p className="rounded-md border border-warn-line bg-warn-tint px-4 py-3 text-small text-warn">
          Preview site: there are no real orders here. Orders appear on the live site.
        </p>
      )}

      <nav aria-label="Order groups" className="-mx-1 overflow-x-auto px-1">
        <ul className="flex gap-2">
          {ORDER_VIEWS.map((v) => {
            const current = v.key === view
            const n = count(v.statuses)
            return (
              <li key={v.key} className="shrink-0">
                <Link
                  href={v.key === 'todo' ? '/admin/orders' : `/admin/orders?view=${v.key}`}
                  aria-current={current ? 'page' : undefined}
                  className={cn(
                    'inline-flex min-h-control items-center gap-2 rounded-full border px-4 text-small font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal',
                    current
                      ? 'border-crimson bg-crimson text-on-dark'
                      : 'border-line bg-surface text-ink hover:border-line-hover hover:bg-surface-muted',
                  )}
                >
                  {v.label}
                  <span
                    className={cn(
                      'rounded-full px-2 py-0.5 text-xs',
                      current ? 'bg-crimson-deep text-on-dark' : 'bg-surface-muted text-ink-muted',
                    )}
                  >
                    {n}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-lg border border-line bg-surface px-6 py-12 text-center">
          <ShoppingBag className="size-8 text-ink-muted" aria-hidden />
          <p className="text-body font-semibold text-ink">
            {view === 'todo' ? 'Nothing to do right now' : 'No orders here'}
          </p>
          <p className="max-w-sm text-small text-ink-muted">
            {view === 'todo'
              ? 'New orders, bank transfers to check and orders without a driver show up here.'
              : 'Orders move here as they reach this stage.'}
          </p>
        </div>
      ) : (
        <ul className="flex flex-col divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
          {orders.map((o) => (
            <li key={o.orderNo}>
              <OrderRow order={o} today={today} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function dayLabel(date: string, today: string) {
  if (date === today) return 'Today'
  if (date === addDays(today, 1)) return 'Tomorrow'
  return formatDate(`${date}T17:00:00Z`)
}

function OrderRow({ order: o, today }: { order: AdminOrderRow; today: string }) {
  const late =
    o.deliveryDate < today && !['delivered', 'closed', 'cancelled', 'refunded'].includes(o.status)
  return (
    <Link
      href={`/admin/orders/${o.orderNo}`}
      className="group flex items-center gap-4 px-4 py-4 transition-colors hover:bg-surface-muted focus-visible:bg-surface-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-signal sm:px-5"
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-5">
        <div className="flex items-center gap-3 sm:w-56 sm:shrink-0">
          <span className="text-small font-semibold text-ink">{o.orderNo}</span>
          <StatusPill status={o.status} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-small font-medium text-ink">
            {o.recipientName}, {o.community}, {o.parish}
          </p>
          <p className="truncate text-xs text-ink-muted">From {o.senderName}</p>
        </div>
        <div className="flex items-baseline gap-3 sm:flex-col sm:items-end sm:gap-0.5">
          <span className={cn('text-small font-semibold', late ? 'text-danger' : 'text-ink')}>
            {late ? `Late: ${dayLabel(o.deliveryDate, today)}` : dayLabel(o.deliveryDate, today)}
          </span>
          <span className="text-xs text-ink-muted">{formatUsd(o.totalCents)}</span>
        </div>
      </div>
      <ChevronRight
        className="size-icon shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5"
        aria-hidden
      />
    </Link>
  )
}
