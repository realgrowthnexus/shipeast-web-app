import { ArrowRight, MapPin, Plus, ShoppingBasket } from 'lucide-react'
import Link from 'next/link'
import { Suspense } from 'react'
import { AccountHeading } from '@/components/account/account-heading'
import { AddressCard } from '@/components/account/address-card'
import { flowCard } from '@/components/account/flow'
import { KitLink } from '@/components/account/kit-button'
import { itemsSummary } from '@/components/account/order-card'
import { ReorderButton } from '@/components/account/reorder-button'
import { Alert } from '@/components/ui/alert'
import { StatusPill } from '@/components/ui/badge'
import { actionLink, arrow, iconDisc } from '@/components/ui/kit'
import { Skeleton } from '@/components/ui/card'
import { listAddresses, listOrders } from '@/lib/account/store'
import { firstName, isActive } from '@/lib/account/types'
import { param } from '@/lib/auth/redirect'
import { requireAccount } from '@/lib/auth/session'
import { formatDate, formatUsd } from '@/lib/format'
import { ORDER_STATUS } from '@/lib/order-status'

/** A section title inside the account, the home's section header at a smaller size. */
function Head({ id, title, action }: { id: string; title: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <h2 id={id} className="font-display text-title font-semibold text-ink">
        {title}
      </h2>
      {action}
    </div>
  )
}

export default function AccountHomePage({ searchParams }: PageProps<'/account'>) {
  return (
    <Suspense fallback={<OverviewSkeleton />}>
      <Overview searchParams={searchParams} />
    </Suspense>
  )
}

async function Overview({ searchParams }: { searchParams: PageProps<'/account'>['searchParams'] }) {
  const account = await requireAccount('/account')
  const [orders, addresses, sp] = await Promise.all([
    listOrders(account),
    listAddresses(account),
    searchParams,
  ])
  const active = orders.filter((o) => isActive(o.status))
  const finished = orders.filter((o) => o.status === 'delivered' || o.status === 'closed')
  const current = active[0]

  return (
    <div className="flex flex-col gap-8 md:gap-10">
      <AccountHeading title={`Hi, ${firstName(account)}`}>
        Customer ID <span className="font-semibold text-ink">{account.publicId}</span>
      </AccountHeading>

      {(param(sp.welcome) || param(sp.updated) === 'password' || account.preview) && (
        <div className="-mt-6 flex flex-col gap-3">
          {param(sp.welcome) && (
            <Alert tone="ok" title="Your account is ready">
              Any orders you placed as a guest with {account.email} are now under Orders.
            </Alert>
          )}
          {param(sp.updated) === 'password' && (
            <Alert tone="ok" title="Your new password is saved" />
          )}
          {account.preview && (
            <Alert tone="info" title="Preview account">
              This is a sample account with made-up orders. Changes last for a day in this browser
              only.
            </Alert>
          )}
        </div>
      )}

      <section aria-labelledby="on-the-way" className="flex flex-col gap-4">
        <Head
          id="on-the-way"
          title="On the way"
          action={
            active.length > 1 ? (
              <Link href="/account/orders" className={actionLink}>
                {active.length - 1} more on the way
                <ArrowRight className={arrow} aria-hidden />
              </Link>
            ) : undefined
          }
        />
        {current ? (
          <div className={`${flowCard} flex animate-rise flex-col gap-5 [animation-delay:60ms]`}>
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-h3 font-semibold text-ink">{current.orderNo}</span>
              <StatusPill status={current.status} />
            </div>
            <div className="flex flex-col gap-1">
              <p className="text-body text-ink">
                For {current.recipientName}, {current.community},{' '}
                <span className="whitespace-nowrap">{current.parish}</span>
              </p>
              <p className="text-small text-ink-muted">{ORDER_STATUS[current.status].senderText}</p>
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <KitLink href={`/track/${current.token}`}>Track live</KitLink>
              <Link href={`/account/orders/${current.orderNo}`} className={actionLink}>
                Order details
                <ArrowRight className={arrow} aria-hidden />
              </Link>
            </div>
          </div>
        ) : (
          <div className={`${flowCard} flex flex-wrap items-center justify-between gap-4`}>
            <p className="flex items-center gap-3 text-small text-ink-body">
              <span className={iconDisc}>
                <ShoppingBasket aria-hidden />
              </span>
              Nothing on the way right now.
            </p>
            <KitLink href="/shop">Start a basket</KitLink>
          </div>
        )}
      </section>

      {finished.length > 0 && (
        <section aria-labelledby="send-again" className="flex flex-col gap-4">
          <Head
            id="send-again"
            title="Send again"
            action={
              <Link href="/account/orders" className={actionLink}>
                All orders
                <ArrowRight className={arrow} aria-hidden />
              </Link>
            }
          />
          <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
            {finished.slice(0, 3).map((o) => (
              <li
                key={o.orderNo}
                className="flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4 sm:px-7"
              >
                <div className="flex min-w-0 flex-1 basis-60 flex-col gap-0.5">
                  <Link
                    href={`/account/orders/${o.orderNo}`}
                    className="text-body font-semibold text-ink transition-colors duration-200 hover:text-crimson"
                  >
                    {o.recipientName}, {o.community}
                  </Link>
                  <p className="truncate text-small text-ink-muted">{itemsSummary(o.itemNames)}</p>
                  <p className="text-xs text-ink-muted">
                    {o.orderNo}, delivered {formatDate(`${o.deliveryDate}T17:00:00Z`)},{' '}
                    <span className="font-semibold text-ink tabular-nums">
                      {formatUsd(o.totalCents)}
                    </span>
                  </p>
                </div>
                <ReorderButton orderNo={o.orderNo} variant="soft" label="Send again" />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="family" className="flex flex-col gap-4">
        <Head
          id="family"
          title="Family addresses"
          action={
            addresses.length > 0 ? (
              <Link href="/account/addresses" className={actionLink}>
                Manage
                <ArrowRight className={arrow} aria-hidden />
              </Link>
            ) : undefined
          }
        />
        {addresses.length ? (
          <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
            {addresses.slice(0, 3).map((a) => (
              <li key={a.id}>
                <AddressCard address={a} compact />
              </li>
            ))}
          </ul>
        ) : (
          <div className={`${flowCard} flex flex-wrap items-center justify-between gap-4`}>
            <p className="flex items-center gap-3 text-small text-ink-body">
              <span className={iconDisc}>
                <MapPin aria-hidden />
              </span>
              Save the people you send to, and checkout fills itself in.
            </p>
            <KitLink href="/account/addresses/new" variant="outline">
              <Plus aria-hidden />
              Add an address
            </KitLink>
          </div>
        )}
      </section>
    </div>
  )
}

function OverviewSkeleton() {
  return (
    <div className="flex flex-col gap-10" aria-hidden>
      <Skeleton className="h-24 w-72" />
      <Skeleton className="h-56" />
      <Skeleton className="h-48" />
    </div>
  )
}
