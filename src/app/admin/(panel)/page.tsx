import { ArrowRight, Coins, MapPin, ShoppingBag, Tags } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { AdminPageHead, PreviewNote } from '@/components/admin/page-head'
import { requireAdmin } from '@/lib/admin/guard'
import { viewStatuses } from '@/lib/admin/order-flow'
import { countOrdersByStatus } from '@/lib/admin/orders'
import { daysSince, STALE_AFTER_DAYS } from '@/lib/admin/pricing'
import { listAdminProducts, listAdminZones } from '@/lib/admin/store'
import { loadSettings } from '@/lib/data/source'
import { formatClockTime, formatUsd } from '@/lib/format'

export const metadata: Metadata = { title: 'Overview' }

/** Only figures the system really knows: the catalogue, the rate and the zones. */
export default async function AdminOverview() {
  const admin = await requireAdmin()
  const [products, zones, settings, orderCounts] = await Promise.all([
    listAdminProducts(),
    listAdminZones(),
    loadSettings(),
    admin.preview
      ? Promise.resolve({} as Awaited<ReturnType<typeof countOrdersByStatus>>)
      : countOrdersByStatus(),
  ])
  const sum = (statuses: readonly string[]) =>
    statuses.reduce((n, s) => n + (orderCounts[s as keyof typeof orderCounts] ?? 0), 0)
  const toDo = sum(viewStatuses('todo'))
  const onTheWay = sum(viewStatuses('active'))
  const transfers = orderCounts.awaiting_payment ?? 0
  const onSale = products.filter((p) => p.status === 'visible').length
  const outOfStock = products.filter((p) => p.status === 'out_of_stock').length
  const hidden = products.filter((p) => p.status === 'hidden').length
  const stale = products.filter(
    (p) => p.status !== 'hidden' && daysSince(p.priceCheckedAt) > STALE_AFTER_DAYS,
  ).length
  const active = zones.filter((z) => z.active)

  const cards = [
    {
      href: '/admin/orders',
      icon: ShoppingBag,
      title: 'Orders',
      figure: `${toDo} to do`,
      lines: [
        onTheWay > 0 ? `${onTheWay} being shopped or delivered` : 'Nothing out right now',
        transfers > 0 ? `${transfers} waiting for payment` : 'No payments waiting',
      ],
      alert: false,
    },
    {
      href: '/admin/prices',
      icon: Tags,
      title: 'Prices and stock',
      figure: `${onSale} on sale`,
      lines: [
        outOfStock > 0 ? `${outOfStock} out of stock` : 'Nothing out of stock',
        hidden > 0 ? `${hidden} hidden from the shop` : 'Nothing hidden',
        stale > 0
          ? `${stale} not checked in ${STALE_AFTER_DAYS} days`
          : 'Every price checked recently',
      ],
      alert: stale > 0,
    },
    {
      href: '/admin/settings',
      icon: Coins,
      title: 'Exchange rate and markup',
      figure: `J$${settings.jmdPerUsd} = USD$1`,
      lines: [`Markup ${settings.markupPercent}% on the J$ shelf price`],
      alert: false,
    },
    {
      href: '/admin/zones',
      icon: MapPin,
      title: 'Delivery zones',
      figure: `${active.length} delivering`,
      lines: active.map(
        (z) => `${z.parish}: ${formatUsd(z.feeCents)}, order by ${formatClockTime(z.cutoffTime)}`,
      ),
      alert: false,
    },
  ]

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4 sm:p-8">
      <AdminPageHead
        title={`Hello, ${admin.name.split(' ')[0]}`}
        lead="Run today’s orders, and change what the shop charges and where it delivers."
      />
      {admin.preview && <PreviewNote />}
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <li key={c.href}>
            <Link
              href={c.href}
              className="group flex h-full flex-col rounded-lg border border-line bg-surface p-card transition-colors duration-150 hover:border-line-hover focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-signal"
            >
              <span className="flex items-center gap-2 text-small font-medium text-ink-muted">
                <c.icon className="size-icon text-crimson" aria-hidden />
                {c.title}
              </span>
              <span className="mt-3 text-h3 text-ink tabular-nums">{c.figure}</span>
              <ul className="mt-2 flex flex-1 flex-col gap-1 text-small text-ink-body">
                {c.lines.map((l, i) => (
                  <li key={l} className={c.alert && i === 2 ? 'font-medium text-warn' : undefined}>
                    {l}
                  </li>
                ))}
              </ul>
              <span className="mt-4 inline-flex items-center gap-1.5 text-small font-semibold text-crimson">
                Open
                <ArrowRight
                  className="size-4 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none"
                  aria-hidden
                />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
