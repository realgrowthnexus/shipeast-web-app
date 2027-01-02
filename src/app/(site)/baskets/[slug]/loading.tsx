import { Skeleton } from '@/components/ui/card'

/**
 * Also the page's Suspense boundary: without it, a basket page rebuilt after an admin price
 * change reads its params outside Suspense and fails.
 */
export default function Loading() {
  return (
    <div
      className="mx-auto w-full max-w-wide gutter pt-4 lg:pt-7"
      role="status"
      aria-label="Loading"
    >
      <Skeleton className="h-5 w-40 rounded-md" />
      <div className="mt-4 grid gap-4 lg:grid-cols-12 lg:gap-8">
        <Skeleton className="aspect-[4/3] w-full rounded-2xl lg:col-span-7" />
        <Skeleton className="h-96 rounded-xl lg:col-span-5" />
      </div>
    </div>
  )
}
