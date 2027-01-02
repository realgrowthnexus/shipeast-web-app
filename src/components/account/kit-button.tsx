import { LoaderCircle } from 'lucide-react'
import Link from 'next/link'
import type { ComponentProps } from 'react'
import { btn } from '@/components/ui/kit'
import { cn } from '@/lib/cn'

/**
 * The kit's buttons (src/components/ui/kit.ts) as components, for the basket, checkout and
 * account forms: 44px (48px with `lg`), 14px semibold, a sliding fill, a 1px press. `quiet` is a
 * plain grey text button (Cancel); `danger` is the delete action, built on the same base.
 */
const variants = {
  primary: btn.primary,
  outline: btn.outline,
  soft: btn.soft,
  quiet:
    'btn-slide inline-flex min-h-control cursor-pointer items-center justify-center gap-2 rounded-md px-4 text-small font-semibold whitespace-nowrap text-ink-muted [--slide:var(--color-surface-muted)] hover:text-ink active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60',
  danger:
    'btn-slide inline-flex min-h-control cursor-pointer items-center justify-center gap-2 rounded-md bg-danger px-5 text-small font-semibold whitespace-nowrap text-on-dark [--slide:var(--color-danger-deep)] active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60',
} as const

export type KitVariant = keyof typeof variants

type Style = { variant?: KitVariant; lg?: boolean; block?: boolean }

export function kitButton({ variant = 'primary', lg, block }: Style = {}) {
  return cn(
    variants[variant],
    lg && btn.lg,
    block && 'w-full',
    '[&_svg]:size-icon [&_svg]:shrink-0',
  )
}

export function KitButton({
  variant,
  lg,
  block,
  loading,
  disabled,
  className,
  children,
  ...props
}: ComponentProps<'button'> & Style & { loading?: boolean }) {
  return (
    <button
      className={cn(kitButton({ variant, lg, block }), className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && <LoaderCircle className="animate-spin" aria-hidden />}
      {children}
    </button>
  )
}

export function KitLink({
  variant,
  lg,
  block,
  className,
  ...props
}: ComponentProps<typeof Link> & Style) {
  return <Link className={cn(kitButton({ variant, lg, block }), className)} {...props} />
}
