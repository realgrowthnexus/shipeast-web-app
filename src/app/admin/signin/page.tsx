import type { Metadata } from 'next'
import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { SignInForm } from '@/components/admin/signin-form'
import { Wordmark } from '@/components/site/wordmark'
import { getAdmin } from '@/lib/admin/guard'
import { isDemoMode } from '@/lib/env'

export const metadata: Metadata = { title: 'Sign in' }

export default function AdminSignInPage() {
  return (
    <div className="grid min-h-dvh place-items-center bg-crimson px-4 py-10">
      <div className="w-full max-w-sm">
        <Wordmark onDark className="mb-6" />
        <div className="rounded-xl bg-surface p-card-lg shadow-lg">
          <h1 className="text-title text-ink">Admin sign in</h1>
          <p className="mt-1 text-small text-ink-muted">
            Prices, the exchange rate and delivery zones.
          </p>
          <Suspense fallback={null}>
            <AlreadySignedIn />
          </Suspense>
          <SignInForm preview={isDemoMode()} />
        </div>
      </div>
    </div>
  )
}

async function AlreadySignedIn() {
  if (await getAdmin()) redirect('/admin')
  return null
}
