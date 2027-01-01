import type { ReactNode } from 'react'
import { LogOut } from 'lucide-react'
import Link from 'next/link'
import { Suspense } from 'react'
import { AdminNav, AdminNavList } from '@/components/admin/admin-nav'
import { Wordmark } from '@/components/site/wordmark'
import { adminSignOut } from '@/lib/admin/actions'
import { requireAdmin } from '@/lib/admin/guard'

/**
 * The admin frame: a crimson sidebar (a top bar on phones) and a white work area. Every page
 * inside checks the admin again; this layout only draws the frame and who is signed in.
 */
const NAV_CLASS = 'overflow-x-auto px-3 pb-3 lg:flex-1 lg:overflow-visible lg:pb-0'

export default function PanelLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      <aside className="z-sticky bg-crimson text-on-dark lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-64 lg:shrink-0 lg:flex-col">
        <div className="flex items-center justify-between gap-4 px-4 py-3 lg:px-5 lg:py-6">
          <Link
            href="/admin"
            className="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blush"
          >
            <Wordmark onDark />
            <span className="sr-only">Admin overview</span>
          </Link>
          <span className="rounded-full bg-crimson-deep px-2.5 py-1 text-xs font-semibold text-blush lg:hidden">
            Admin
          </span>
        </div>
        <Suspense fallback={<AdminNavList className={NAV_CLASS} path={null} />}>
          <AdminNav className={NAV_CLASS} />
        </Suspense>
        <Suspense fallback={null}>
          <WhoIsSignedIn />
        </Suspense>
      </aside>
      <main id="main" className="min-w-0 flex-1">
        <Suspense fallback={<PanelSkeleton />}>{children}</Suspense>
      </main>
    </div>
  )
}

async function WhoIsSignedIn() {
  const admin = await requireAdmin()
  return (
    <div className="hidden border-t border-crimson-deep px-5 py-4 lg:block">
      <p className="truncate text-small font-semibold">{admin.name}</p>
      <p className="truncate text-xs text-on-crimson-muted">{admin.email}</p>
      <form action={adminSignOut} className="mt-3">
        <button
          type="submit"
          className="inline-flex min-h-control items-center gap-2 rounded-md text-small font-medium text-on-crimson-muted hover:text-on-dark focus-visible:outline-2 focus-visible:outline-blush"
        >
          <LogOut className="size-icon" aria-hidden />
          Sign out
        </button>
      </form>
      <Link
        href="/"
        className="mt-1 inline-flex min-h-control items-center text-small font-medium text-on-crimson-muted hover:text-on-dark"
      >
        View the shop
      </Link>
    </div>
  )
}

function PanelSkeleton() {
  return (
    <div className="mx-auto w-full max-w-6xl p-4 sm:p-8" aria-busy="true" aria-label="Loading">
      <div className="h-8 w-56 animate-pulse rounded-md bg-surface-muted" />
      <div className="mt-6 h-64 animate-pulse rounded-lg bg-surface-muted" />
    </div>
  )
}
