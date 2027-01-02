import { Mail, Phone } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { WhatsAppLogo } from '@/components/brand/whatsapp-logo'
import { Stagger, StaggerItem } from '@/components/motion/reveal'
import { btn, card, iconDisc } from '@/components/ui/kit'
import { PageSection } from '@/components/ui/page-section'
import { formatJamaicanPhone } from '@/lib/format'
import { site } from '@/lib/site'
import type { SiteSettings } from '@/lib/types'

/** Derion approved his name on the page (December 8, 2026). */
const SHOW_OWNER = true

/**
 * Who you're dealing with (PLAN-B §4 row 4): the company's details in one card a sender could
 * screenshot, and every way to reach a person beside it. Rows with nothing to show are left out.
 */
export function AboutDetails({
  settings,
  parishList,
}: {
  settings: SiteSettings
  parishList: string
}) {
  const phone = settings.phone ? formatJamaicanPhone(settings.phone) : null
  const waDigits = settings.whatsapp.replace(/\D/g, '')
  const whatsapp = settings.whatsapp ? formatJamaicanPhone(settings.whatsapp) : null
  const rows: { term: string; value: ReactNode }[] = [
    { term: 'Registered name', value: site.company },
    ...(site.trn ? [{ term: 'TRN', value: site.trn }] : []),
    ...(site.registeredAddress
      ? [
          {
            term: 'Registered address',
            value: (
              <address className="whitespace-pre-line not-italic">{site.registeredAddress}</address>
            ),
          },
        ]
      : []),
    ...(parishList ? [{ term: 'Delivering in', value: parishList }] : []),
    { term: 'Hours', value: site.hours },
    ...(SHOW_OWNER ? [{ term: 'Owner', value: 'Derion Scarlett' }] : []),
  ]
  const contacts: { href: string; icon: ReactNode; label: string }[] = [
    ...(whatsapp && waDigits
      ? [
          {
            href: `https://wa.me/${waDigits}`,
            icon: <WhatsAppLogo className="size-icon" />,
            label: `WhatsApp ${whatsapp}`,
          },
        ]
      : []),
    ...(phone
      ? [
          {
            href: `tel:+${settings.phone.replace(/\D/g, '')}`,
            icon: <Phone aria-hidden />,
            label: phone,
          },
        ]
      : []),
    { href: `mailto:${settings.email}`, icon: <Mail aria-hidden />, label: settings.email },
  ]

  return (
    <PageSection
      id="company-details"
      title="Who you’re dealing with"
      sub="A registered Jamaican company, and people you can reach."
    >
      <Stagger className="grid gap-3 sm:gap-4 lg:grid-cols-12">
        <StaggerItem className={`${card} p-5 sm:p-7 lg:col-span-7`}>
          <dl className="grid gap-x-8 sm:grid-cols-2">
            {rows.map(({ term, value }) => (
              <div key={term} className="border-b border-line py-3 last:border-0">
                <dt className="text-xs text-ink-muted">{term}</dt>
                <dd className="mt-0.5 text-small font-semibold break-words text-ink">{value}</dd>
              </div>
            ))}
          </dl>
        </StaggerItem>
        <StaggerItem className={`${card} flex flex-col p-5 sm:p-7 lg:col-span-5`}>
          <h3 className="text-body font-semibold text-ink">Talk to a person</h3>
          <ul className="mt-3 space-y-1">
            {contacts.map((c) => (
              <li key={c.href}>
                <a
                  href={c.href}
                  className="group flex min-h-control items-center gap-3 text-small font-semibold break-all text-ink transition-colors duration-200 hover:text-crimson"
                >
                  <span className={iconDisc}>{c.icon}</span>
                  <span className="tabular-nums">{c.label}</span>
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-ink-muted">About an order? Include the order number.</p>
          <div className="mt-auto flex flex-col gap-3 pt-5 sm:flex-row">
            <Link href="/contact" className={btn.primary}>
              Contact us
            </Link>
            <Link href="/track" className={btn.outline}>
              Track an order
            </Link>
          </div>
        </StaggerItem>
      </Stagger>
    </PageSection>
  )
}
