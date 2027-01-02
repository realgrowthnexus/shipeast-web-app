import { Repeat } from 'lucide-react'
import { reorderAction } from '@/app/(site)/account/actions'
import { KitButton, type KitVariant } from '@/components/account/kit-button'

/** Puts a past order's items back in the basket at today's prices. */
export function ReorderButton({
  orderNo,
  label = 'Send this again',
  variant = 'primary',
  block,
  className,
}: {
  orderNo: string
  label?: string
  variant?: KitVariant
  block?: boolean
  className?: string
}) {
  return (
    <form action={reorderAction}>
      <input type="hidden" name="orderNo" value={orderNo} />
      <KitButton type="submit" variant={variant} block={block} className={className}>
        <Repeat aria-hidden />
        {label}
      </KitButton>
    </form>
  )
}
