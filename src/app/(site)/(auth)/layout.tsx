import { MapPin, Receipt, Repeat } from 'lucide-react'
import type { ReactNode } from 'react'
import { FlowColumn } from '@/components/account/flow'
import { StockPhoto } from '@/components/site/stock-photo'
import { iconDisc } from '@/components/ui/kit'
import { PageEnd } from '@/components/ui/page-section'
import { cn } from '@/lib/cn'

const benefits = [
  { icon: Repeat, text: 'Send the same basket again in one tap.' },
  { icon: MapPin, text: 'Keep family addresses saved, landmarks and all.' },
  { icon: Receipt, text: 'Every receipt and door photo in one place.' },
]

function Benefits({ className }: { className?: string }) {
  return (
    <ul className={cn('flex flex-col gap-3', className)}>
      {benefits.map(({ icon: Icon, text }) => (
        <li key={text} className="flex items-center gap-3 text-small text-ink-body">
          <span className={iconDisc}>
            <Icon aria-hidden />
          </span>
          {text}
        </li>
      ))}
    </ul>
  )
}

/**
 * Sign in, sign up and password pages (docs/pages-v4/PLAN-D-flows.md §2.8): one split card, the
 * form on white at the left and a photo of a home kitchen at the right on large screens, with
 * why an account helps on a small floating card. Phones get the form first, the reasons after.
 */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <FlowColumn>
        <div className="grid animate-rise overflow-hidden rounded-2xl border border-line bg-surface lg:min-h-[36rem] lg:grid-cols-2">
          <div className="flex flex-col justify-center p-5 sm:p-10 lg:p-12">
            <div className="mx-auto w-full max-w-md">
              {children}
              <div className="mt-8 border-t border-line pt-6 lg:hidden">
                <p className="mb-3 text-small font-semibold text-ink">
                  Why have an account? It’s optional: you can always check out as a guest.
                </p>
                <Benefits />
              </div>
            </div>
          </div>
          <div className="relative hidden lg:block">
            <StockPhoto
              name="guideKitchen"
              sizes="(min-width: 1280px) 640px, 50vw"
              className="photo-loading absolute inset-0 rounded-none"
              alt=""
            />
            <div className="absolute bottom-8 left-8 max-w-[23rem] animate-settle rounded-xl bg-surface p-5 shadow-float [animation-delay:160ms]">
              <p className="mb-3 text-small font-semibold text-ink">
                Optional, and it saves typing every time you send
              </p>
              <Benefits />
            </div>
          </div>
        </div>
      </FlowColumn>
      <PageEnd />
    </>
  )
}
