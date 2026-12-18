import type { ReactNode } from 'react'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: { default: 'Admin', template: '%s | ShipEast admin' },
  robots: { index: false, follow: false },
}

/** The admin panel has no shop header or footer: its own frame lives in `(panel)/layout`. */
export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return <div className="flex min-h-full flex-1 flex-col bg-page">{children}</div>
}
