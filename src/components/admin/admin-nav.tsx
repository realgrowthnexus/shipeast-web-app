'use client'

import { Coins, Inbox, LayoutDashboard, MapPin, Tags } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/cn'

export const adminLinks = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/prices', label: 'Prices and stock', icon: Tags },
  { href: '/admin/settings', label: 'Exchange rate and markup', icon: Coins },
  { href: '/admin/zones', label: 'Delivery zones', icon: MapPin },
  { href: '/admin/messages', label: 'Messages', icon: Inbox },
] as const

/** The admin's sections. The current one is marked for screen readers and by its fill. */
export function AdminNav({ className }: { className?: string }) {
  const path = usePathname()
  return (
    <nav aria-label="Admin" className={className}>
      <ul className="flex gap-1 lg:flex-col">
        {adminLinks.map(({ href, label, icon: Icon }) => {
          const current = href === '/admin' ? path === href : path.startsWith(href)
          return (
            <li key={href} className="shrink-0">
              <Link
                href={href}
                aria-current={current ? 'page' : undefined}
                className={cn(
                  'flex min-h-control items-center gap-3 rounded-md px-3 text-small font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blush',
                  current
                    ? 'bg-surface text-crimson-deep'
                    : 'text-on-crimson-muted hover:bg-crimson-deep hover:text-on-dark',
                )}
              >
                <Icon className="size-icon shrink-0" aria-hidden />
                <span className="whitespace-nowrap">{label}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
