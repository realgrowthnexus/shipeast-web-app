import { MapPin, Pencil, Plus, Star } from 'lucide-react'
import type { Metadata } from 'next'
import { Suspense } from 'react'
import { AccountHeading } from '@/components/account/account-heading'
import { AddressCard } from '@/components/account/address-card'
import { Alert } from '@/components/ui/alert'
import { flowCard } from '@/components/account/flow'
import { KitButton, KitLink } from '@/components/account/kit-button'
import { Skeleton } from '@/components/ui/card'
import { listAddresses } from '@/lib/account/store'
import { param } from '@/lib/auth/redirect'
import { requireAccount } from '@/lib/auth/session'
import { makeDefaultAddressAction } from '../actions'

export const metadata: Metadata = { title: 'Family addresses' }

export default function AddressesPage({ searchParams }: PageProps<'/account/addresses'>) {
  return (
    <>
      <AccountHeading
        title="Family addresses"
        action={
          <KitLink href="/account/addresses/new">
            <Plus aria-hidden />
            Add an address
          </KitLink>
        }
      >
        The people you send to. Pick one at checkout and the delivery details fill themselves in.
      </AccountHeading>
      <Suspense fallback={<Skeleton className="h-72 rounded-xl" />}>
        <Addresses searchParams={searchParams} />
      </Suspense>
    </>
  )
}

async function Addresses({
  searchParams,
}: {
  searchParams: PageProps<'/account/addresses'>['searchParams']
}) {
  const account = await requireAccount('/account/addresses')
  const [addresses, sp] = await Promise.all([listAddresses(account), searchParams])
  return (
    <div className="flex flex-col gap-4">
      {param(sp.saved) && <Alert tone="ok" title="Address saved" />}
      {param(sp.deleted) && <Alert tone="ok" title="Address deleted" />}
      {addresses.length ? (
        <ul className="grid gap-3 sm:gap-4 md:grid-cols-2">
          {addresses.map((a) => (
            <li key={a.id}>
              <AddressCard
                address={a}
                actions={
                  <>
                    <KitLink href={`/account/addresses/${a.id}`} variant="soft">
                      <Pencil aria-hidden />
                      Edit
                    </KitLink>
                    {!a.isDefault && (
                      <form action={makeDefaultAddressAction}>
                        <input type="hidden" name="id" value={a.id} />
                        <KitButton type="submit" variant="quiet">
                          <Star aria-hidden />
                          Make default
                        </KitButton>
                      </form>
                    )}
                  </>
                }
              />
            </li>
          ))}
        </ul>
      ) : (
        <div className={`${flowCard} flex flex-col items-center gap-3 py-10 text-center`}>
          <span className="grid size-14 place-items-center rounded-full bg-surface-muted text-crimson">
            <MapPin className="size-7" aria-hidden />
          </span>
          <h2 className="text-h3 font-semibold text-ink">No saved addresses yet</h2>
          <p className="max-w-sm text-small text-ink-muted">
            Save Mum, Grandma or anyone you send to, with a landmark the driver can look for.
          </p>
          <KitLink href="/account/addresses/new" className="mt-2">
            Add an address
          </KitLink>
        </div>
      )}
    </div>
  )
}
