import { ListingSkeleton } from '@/components/shop/listing/listing-skeleton'
import { Skeleton } from '@/components/ui/card'

/**
 * Also the page's Suspense boundary: without it, a department page rebuilt after an admin price
 * change reads its params outside Suspense and fails (the product page has the same file).
 */
export default function Loading() {
  return (
    <>
      <div className="bg-crimson">
        <div className="mx-auto max-w-wide gutter py-8">
          <Skeleton className="h-8 w-64 rounded-md" />
          <Skeleton className="mt-4 h-16 w-full rounded-lg" />
        </div>
      </div>
      <ListingSkeleton scope={{ kind: 'all' }} />
    </>
  )
}
