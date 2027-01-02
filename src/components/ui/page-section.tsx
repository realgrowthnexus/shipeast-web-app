import type { ReactNode } from 'react'
import { Reveal } from '@/components/motion/reveal'
import { cn } from '@/lib/cn'

/**
 * One section of a page, spaced and headed the way the home page is (docs/PAGE-RULES.md):
 * 48px above on phones, 64px from md, inside the 80rem column. The header fades in; the title
 * is semibold `text-title`, the line under it 14px muted, the action link at the right.
 */
export function PageSection({
  id,
  title,
  sub,
  action,
  children,
  className,
  headClassName,
  as = 'section',
}: {
  /** Used for the heading id (`${id}-title`) and aria-labelledby. */
  id: string
  title?: ReactNode
  sub?: ReactNode
  action?: ReactNode
  children: ReactNode
  className?: string
  headClassName?: string
  as?: 'section' | 'div'
}) {
  const Tag = as
  return (
    <Tag
      id={id}
      aria-labelledby={title ? `${id}-title` : undefined}
      className={cn('mx-auto w-full max-w-wide scroll-mt-header gutter pt-12 md:pt-16', className)}
    >
      {title && (
        <SectionHead
          id={`${id}-title`}
          title={title}
          sub={sub}
          action={action}
          className={headClassName}
        />
      )}
      {children}
    </Tag>
  )
}

/** The heading row on its own, for bands that bring their own wrapper. */
export function SectionHead({
  id,
  title,
  sub,
  action,
  onDark = false,
  className,
}: {
  id?: string
  title: ReactNode
  sub?: ReactNode
  action?: ReactNode
  onDark?: boolean
  className?: string
}) {
  return (
    <Reveal y={0} className={cn('mb-6 flex items-end justify-between gap-4', className)}>
      <div className="max-w-2xl">
        <h2
          id={id}
          className={cn(
            'font-display text-title font-semibold text-balance',
            onDark ? 'text-on-dark' : 'text-ink',
          )}
        >
          {title}
        </h2>
        {sub && (
          <p className={cn('mt-1 text-small', onDark ? 'text-on-crimson-muted' : 'text-ink-muted')}>
            {sub}
          </p>
        )}
      </div>
      {action}
    </Reveal>
  )
}

/**
 * A full-width band (the home's white store band or oxblood proof band). At most one oxblood
 * band per page. Content sits in the 80rem column.
 */
export function Band({
  id,
  tone = 'surface',
  children,
  className,
  innerClassName,
  labelledBy,
}: {
  id?: string
  tone?: 'surface' | 'oxblood'
  children: ReactNode
  className?: string
  innerClassName?: string
  labelledBy?: string
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn(
        'mt-12 py-12 md:mt-16 md:py-16',
        tone === 'surface'
          ? 'border-y border-line bg-surface'
          : 'bg-oxblood text-on-dark on-dark-focus',
        className,
      )}
    >
      <div className={cn('mx-auto w-full max-w-wide gutter', innerClassName)}>{children}</div>
    </section>
  )
}

/**
 * The frame of a page's opening block: the same 24px-cornered stage as the home hero, 16px
 * below the header (24px from md). What goes inside differs per page (docs/PAGE-RULES.md §3).
 */
export function HeroFrame({
  id = 'page-h1',
  tone = 'crimson',
  children,
  className,
}: {
  id?: string
  tone?: 'crimson' | 'oxblood' | 'surface' | 'none'
  children: ReactNode
  className?: string
}) {
  return (
    <section aria-labelledby={id} className="mx-auto w-full max-w-wide gutter pt-4 md:pt-6">
      <div
        className={cn(
          'overflow-hidden rounded-2xl',
          tone === 'crimson' && 'bg-crimson text-on-dark on-dark-focus',
          tone === 'oxblood' && 'bg-oxblood text-on-dark on-dark-focus',
          tone === 'surface' && 'border border-line bg-surface',
          className,
        )}
      >
        {children}
      </div>
    </section>
  )
}

/** Space before the footer, so the last section never touches it. */
export function PageEnd() {
  return <div aria-hidden className="h-12 md:h-16" />
}
