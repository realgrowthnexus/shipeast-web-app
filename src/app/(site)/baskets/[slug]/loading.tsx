import { Skeleton } from '@/components/ui/card'

/**
 * Also the page's Suspense boundary: without it, a basket page rebuilt after an admin price
 * change reads its params outside Suspense and fails.
 */
export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-page gutter section-sm" role="status" aria-label="Loading">
      <Skeleton className="h-5 w-40 rounded-md" />
      <div className="mt-6 grid gap-10 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-7">
          <Skeleton className="h-10 w-80 max-w-full rounded-md" />
          <Skeleton className="aspect-video w-full rounded-2xl" />
        </div>
        <Skeleton className="h-72 rounded-2xl lg:col-span-5" />
      </div>
    </div>
  )
}
