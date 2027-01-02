import { CircleCheck } from 'lucide-react'
import type { Metadata } from 'next'
import { FlowColumn, flowCard } from '@/components/account/flow'
import { KitLink } from '@/components/account/kit-button'
import { PageEnd } from '@/components/ui/page-section'

export const metadata: Metadata = {
  title: 'Account deleted',
  robots: { index: false },
}

export default function AccountDeletedPage() {
  return (
    <>
      <FlowColumn narrow="sm">
        <div
          className={`${flowCard} flex animate-rise flex-col items-center gap-4 text-center sm:p-10`}
        >
          <span className="grid size-14 animate-settle place-items-center rounded-full bg-ok-tint text-ok [animation-delay:120ms]">
            <CircleCheck className="size-7" aria-hidden />
          </span>
          <h1 className="font-display text-h1 font-semibold text-balance text-ink">
            Your account is deleted
          </h1>
          <p className="text-body text-ink-muted">
            Your sign-in, details and saved addresses are gone. You can still send groceries home as
            a guest whenever you like.
          </p>
          <KitLink href="/shop" lg className="mt-2">
            Back to the shop
          </KitLink>
        </div>
      </FlowColumn>
      <PageEnd />
    </>
  )
}
