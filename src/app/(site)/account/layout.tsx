import { LogOut } from 'lucide-react'
import type { Metadata } from 'next'
import { Suspense } from 'react'
import { FlowColumn } from '@/components/account/flow'
import { AccountNav, AccountNavLinks } from '@/components/account/account-nav'
import { PageEnd } from '@/components/ui/page-section'
import { signOutAction } from '@/lib/auth/actions'

export const metadata: Metadata = {
  title: 'My account',
  robots: { index: false, follow: false },
}

const signOut =
  'flex min-h-control w-full cursor-pointer items-center gap-2.5 rounded-md px-3 text-small font-semibold text-ink-muted transition-colors duration-200 hover:bg-surface-muted hover:text-ink'

/**
 * My account (docs/pages-v4/PLAN-D-flows.md §2.9): a white menu card at the left on large
 * screens, a row of chips on phones, and each page's white cards beside it.
 */
export default function AccountLayout({ children }: LayoutProps<'/account'>) {
  return (
    <>
      <FlowColumn>
        <div className="grid gap-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-8 print:block">
          <nav
            aria-label="My account"
            className="min-w-0 animate-rise lg:sticky lg:top-28 lg:self-start print:hidden"
          >
            <div className="lg:rounded-xl lg:border lg:border-line lg:bg-surface lg:p-2">
              <Suspense fallback={<AccountNavLinks />}>
                <AccountNav />
              </Suspense>
              <form
                action={signOutAction}
                className="mt-2 hidden border-t border-line pt-2 lg:block"
              >
                <button type="submit" className={signOut}>
                  <LogOut className="size-icon" aria-hidden />
                  Sign out
                </button>
              </form>
            </div>
          </nav>
          <div className="min-w-0">
            {children}
            <form
              action={signOutAction}
              className="mt-12 border-t border-line pt-4 lg:hidden print:hidden"
            >
              <button type="submit" className={`${signOut} w-auto`}>
                <LogOut className="size-icon" aria-hidden />
                Sign out
              </button>
            </form>
          </div>
        </div>
      </FlowColumn>
      <PageEnd />
    </>
  )
}
