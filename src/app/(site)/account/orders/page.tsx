import { Package } from 'lucide-react'
import type { Metadata } from 'next'
import { Suspense } from 'react'
import { AccountHeading } from '@/components/account/account-heading'
import { OrderCard } from '@/components/account/order-card'
import { flowCard } from '@/components/account/flow'
import { KitLink } from '@/components/account/kit-button'
import { Skeleton } from '@/components/ui/card'
import { Tabs } from '@/components/ui/tabs'
import { listOrders } from '@/lib/account/store'
import { isActive, type AccountOrder } from '@/lib/account/types'
import { requireAccount } from '@/lib/auth/session'

export const metadata: Metadata = { title: 'Your orders' }

export default function OrdersPage() {
  return (
    <>
      <AccountHeading title="Your orders">
        Track what’s on the way, see receipts and door photos, and send a basket again.
      </AccountHeading>
      <Suspense fallback={<Skeleton className="h-96" />}>
        <Orders />
      </Suspense>
    </>
  )
}

async function Orders() {
  const account = await requireAccount('/account/orders')
  const orders = await listOrders(account)
  if (!orders.length) {
    return (
      <div className={`${flowCard} flex flex-col items-center gap-3 py-10 text-center`}>
        <span className="grid size-14 place-items-center rounded-full bg-surface-muted text-crimson">
          <Package className="size-7" aria-hidden />
        </span>
        <h2 className="text-h3 font-semibold text-ink">No orders yet</h2>
        <p className="max-w-sm text-small text-ink-muted">
          When you send groceries home, every order shows up here with its receipt and door photo.
        </p>
        <KitLink href="/shop" className="mt-2">
          Start a basket
        </KitLink>
      </div>
    )
  }
  const active = orders.filter((o) => isActive(o.status))
  const past = orders.filter((o) => !isActive(o.status))
  return (
    <Tabs
      label="Orders"
      tabs={[
        {
          id: 'active',
          title: 'On the way',
          count: active.length,
          body: <OrderList orders={active} empty="Nothing on the way right now." />,
        },
        {
          id: 'past',
          title: 'Past orders',
          count: past.length,
          body: <OrderList orders={past} empty="Finished orders show up here." />,
        },
      ]}
    />
  )
}

function OrderList({ orders, empty }: { orders: AccountOrder[]; empty: string }) {
  if (!orders.length) return <p className="py-6 text-small text-ink-muted">{empty}</p>
  return (
    <ul className="flex flex-col gap-3 sm:gap-4">
      {orders.map((o) => (
        <OrderCard key={o.orderNo} order={o} />
      ))}
    </ul>
  )
}
