import { Skeleton } from '@/components/ui/card'

/**
 * Also the page's Suspense boundary: without it, a policy page rebuilt after an admin change
 * reads its params outside Suspense and fails. Shaped like the page: title row, document, aside.
 */
export default function Loading() {
  return (
    <div
      className="mx-auto w-full max-w-wide gutter pt-10 md:pt-12"
      role="status"
      aria-label="Loading"
    >
      <Skeleton className="h-10 w-72 max-w-full rounded-md" />
      <Skeleton className="mt-3 h-5 w-96 max-w-full rounded-md" />
      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        <Skeleton className="h-[28rem] rounded-2xl lg:col-span-8" />
        <Skeleton className="hidden h-64 rounded-xl lg:col-span-4 lg:block" />
      </div>
    </div>
  )
}
