import { ListingSkeleton } from '@/components/pages/shop/listing/listing-skeleton'
import { Skeleton } from '@/components/ui/card'

/**
 * Also the page's Suspense boundary: without it, a department page rebuilt after an admin price
 * change reads its params outside Suspense and fails (the product page has the same file). In
 * the shape of the white opening and the listing, so nothing jumps.
 */
export default function Loading() {
  return (
    <>
      <div className="mx-auto w-full max-w-wide gutter pt-4 md:pt-6">
        <div className="rounded-2xl border border-line bg-surface p-5 sm:p-8 lg:px-10 lg:py-8">
          <Skeleton className="h-4 w-40 rounded-md" />
          <Skeleton className="mt-4 h-10 w-72 max-w-full rounded-md" />
          <Skeleton className="mt-3 h-5 w-full max-w-xl rounded-md" />
          <Skeleton className="mt-6 h-12 w-full max-w-lg rounded-md" />
        </div>
      </div>
      <div className="mx-auto w-full max-w-wide gutter">
        <ListingSkeleton scope={{ kind: 'all' }} />
      </div>
    </>
  )
}
