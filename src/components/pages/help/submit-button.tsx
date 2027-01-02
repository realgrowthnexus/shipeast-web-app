import { LoaderCircle } from 'lucide-react'
import type { ReactNode } from 'react'
import { btn } from '@/components/ui/kit'
import { cn } from '@/lib/cn'

/** A form's one main action in the kit's look (48px), with a spinner while it sends. */
export function SubmitButton({
  pending,
  children,
  className,
}: {
  pending: boolean
  children: ReactNode
  className?: string
}) {
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending || undefined}
      className={cn(btn.primary, btn.lg, className)}
    >
      {pending && (
        <LoaderCircle className="size-icon animate-spin motion-reduce:animate-none" aria-hidden />
      )}
      {children}
    </button>
  )
}
