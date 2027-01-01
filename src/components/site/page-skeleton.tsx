import { Skeleton } from '@/components/ui/card'

/** The generic loading screen: a title, a line and a few cards, breathing until the page lands. */
export function PageSkeleton({ cards = 3 }: { cards?: number }) {
  return (
    <div className="mx-auto w-full max-w-page gutter section-sm" role="status" aria-label="Loading">
      <Skeleton className="h-9 w-64 max-w-full rounded-md" />
      <Skeleton className="mt-4 h-5 w-96 max-w-full rounded-md" />
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {Array.from({ length: cards }, (_, i) => (
          <div
            key={i}
            className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-card"
          >
            <Skeleton className="h-32 rounded-md" />
            <Skeleton className="h-5 w-3/4 rounded-md" />
            <Skeleton className="h-4 w-1/2 rounded-md" />
          </div>
        ))}
      </div>
    </div>
  )
}
