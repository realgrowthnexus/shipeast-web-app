import { ArrowLeft, Check } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { actionLink, iconDisc } from '@/components/ui/kit'
import { cn } from '@/lib/cn'

/**
 * The pieces every basket, checkout, order and account page shares (docs/pages-v4/PLAN-D-flows.md).
 * These are utility pages (docs/PAGE-RULES.md §3): no hero frame, a plain title row, then the task.
 */

/** The page column: the header's edge, 24px (32px from md) under the header. */
export function FlowColumn({
  children,
  className,
  narrow,
}: {
  children: ReactNode
  className?: string
  /** A centred result card (order confirmed, payment failed): 48rem, or 42rem with `sm`. */
  narrow?: 'md' | 'sm'
}) {
  return (
    <div className={cn('mx-auto w-full max-w-wide gutter pt-6 md:pt-8', className)}>
      {narrow ? (
        <div className={cn('mx-auto w-full', narrow === 'md' ? 'max-w-3xl' : 'max-w-2xl')}>
          {children}
        </div>
      ) : (
        children
      )}
    </div>
  )
}

/** The utility title row: an optional back link, the h1, one line, an action on the right. */
export function FlowTitle({
  title,
  kicker,
  children,
  action,
  back,
  className,
  center = false,
}: {
  title: ReactNode
  /** A short crimson line above the h1 that carries information (the saved order number). */
  kicker?: ReactNode
  children?: ReactNode
  action?: ReactNode
  back?: { href: string; label: string }
  className?: string
  center?: boolean
}) {
  return (
    <header className={cn('animate-rise', className)}>
      {back && (
        <Link href={back.href} className={cn(actionLink, '-mt-2 mb-1')}>
          <ArrowLeft
            className="size-icon transition-transform duration-200 ease-hover group-hover:-translate-x-0.5 motion-reduce:transition-none"
            aria-hidden
          />
          {back.label}
        </Link>
      )}
      <div
        className={cn(
          'flex flex-wrap items-end justify-between gap-x-6 gap-y-3',
          center && 'justify-center text-center',
        )}
      >
        <div className={cn('min-w-0', center ? 'max-w-2xl' : 'max-w-3xl')}>
          {kicker && <p className="mb-1.5 text-small font-semibold text-crimson">{kicker}</p>}
          <h1
            className={cn(
              'font-display text-h1 font-semibold text-balance text-ink',
              !center && 'max-w-[18ch]',
            )}
          >
            {title}
          </h1>
          {children && <div className="mt-2 text-body text-ink-muted">{children}</div>}
        </div>
        {action}
      </div>
    </header>
  )
}

export const CHECKOUT_STAGES = ['Basket', 'Details', 'Payment', 'Done'] as const

/**
 * Where the sender is in the flow: basket, details, payment, done. A real sequence, so the
 * stages are numbered. `current` is 1-based; a value past the last marks every stage done.
 */
export function CheckoutSteps({ current, className }: { current: number; className?: string }) {
  return (
    <nav
      aria-label="Checkout progress"
      className={cn('animate-rise [animation-delay:60ms]', className)}
    >
      <ol className="flex items-center gap-2 sm:gap-3">
        {CHECKOUT_STAGES.map((label, i) => {
          const n = i + 1
          const done = n < current
          const now = n === current
          return (
            <li
              key={label}
              className="flex min-w-0 flex-1 items-center gap-2 last:flex-none sm:gap-3"
            >
              <span
                aria-current={now ? 'step' : undefined}
                className="flex shrink-0 items-center gap-2"
              >
                <span
                  className={cn(
                    'grid size-6 shrink-0 place-items-center rounded-full text-xs font-semibold tabular-nums',
                    done && 'bg-crimson text-on-dark',
                    now && 'bg-surface text-crimson ring-2 ring-crimson',
                    !done && !now && 'bg-surface-strong text-ink-muted',
                  )}
                >
                  {done ? <Check className="size-3.5" strokeWidth={3} aria-hidden /> : n}
                </span>
                <span
                  className={cn(
                    'text-xs font-semibold sm:text-small',
                    now ? 'text-ink' : done ? 'text-ink-body' : 'text-ink-muted',
                    !now && 'max-sm:sr-only',
                  )}
                >
                  {label}
                  {done && <span className="sr-only"> (done)</span>}
                </span>
              </span>
              {n < CHECKOUT_STAGES.length && (
                <span
                  aria-hidden
                  className={cn('h-px min-w-4 flex-1', done ? 'bg-crimson' : 'bg-line-hover')}
                />
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

/** A quiet note: a grey icon disc and a line or two of small text. */
export function Note({
  icon,
  title,
  children,
  className,
}: {
  icon: ReactNode
  title?: ReactNode
  children?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex items-start gap-3', className)}>
      <span className={iconDisc}>{icon}</span>
      <div className="min-w-0 pt-0.5 text-small text-ink-muted">
        {title && <p className="font-semibold text-ink">{title}</p>}
        {children}
      </div>
    </div>
  )
}

/** A white card, as the kit's `card` with the home's padding. */
export const flowCard = 'rounded-xl border border-line bg-surface p-5 sm:p-7'
