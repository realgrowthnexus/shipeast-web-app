import { Skeleton } from '@/components/ui/card'

/**
 * Also the page's Suspense boundary: without it, a policy page rebuilt after an admin change
 * reads its params outside Suspense and fails.
 */
export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-page gutter section-sm" role="status" aria-label="Loading">
      <Skeleton className="h-10 w-72 rounded-md" />
      <Skeleton className="mt-4 h-5 w-96 max-w-full rounded-md" />
      <div className="mt-10 grid gap-10 lg:grid-cols-[14rem_1fr]">
        <Skeleton className="h-48 rounded-lg" />
        <div className="flex flex-col gap-3">
          <Skeleton className="h-5 w-full rounded-md" />
          <Skeleton className="h-5 w-5/6 rounded-md" />
          <Skeleton className="h-5 w-4/6 rounded-md" />
        </div>
      </div>
    </div>
  )
}
