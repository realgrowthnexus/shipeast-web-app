import { Clock3, Mail, Phone } from 'lucide-react'
import type { ReactNode } from 'react'
import { WhatsAppLogo } from '@/components/brand/whatsapp-logo'
import { formatJamaicanPhone } from '@/lib/format'
import { site } from '@/lib/site'

function Row({
  href,
  icon,
  title,
  line,
  external = false,
}: {
  href: string
  icon: ReactNode
  title: string
  line: string
  external?: boolean
}) {
  return (
    <li>
      <a
        href={href}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        className="group flex min-h-16 items-center gap-4 rounded-xl bg-crimson-deep px-4 py-3 transition-colors duration-200 ease-hover hover:bg-oxblood"
      >
        {icon}
        <span className="min-w-0 flex-1">
          <span className="block text-small font-semibold text-on-dark">{title}</span>
          <span className="block truncate text-small text-on-crimson-muted">{line}</span>
        </span>
      </a>
    </li>
  )
}

const disc = 'grid size-10 shrink-0 place-items-center rounded-full bg-surface'

/**
 * The three ways to reach a person, on crimson: WhatsApp (its own logo and colour), email and a
 * call, then the hours. Each row is one link; numbers come from the live settings.
 */
export function HelpChannels({
  whatsapp,
  phone,
  email = site.email,
}: {
  whatsapp: string
  phone: string
  email?: string
}) {
  const wa = whatsapp.replace(/\D/g, '')
  const tel = phone.replace(/\D/g, '')
  return (
    <div className="mt-6 lg:mt-auto lg:pt-8">
      <ul className="flex flex-col gap-2.5">
        {wa && (
          <Row
            href={`https://wa.me/${wa}`}
            external
            icon={
              <span className={`${disc} text-whatsapp`}>
                <WhatsAppLogo className="size-5" />
              </span>
            }
            title="WhatsApp us"
            line={formatJamaicanPhone(whatsapp) ?? whatsapp}
          />
        )}
        <Row
          href={`mailto:${email}`}
          icon={
            <span className={`${disc} text-crimson`}>
              <Mail className="size-icon" aria-hidden />
            </span>
          }
          title="Email us"
          line={email}
        />
        {tel && (
          <Row
            href={`tel:+${tel}`}
            icon={
              <span className={`${disc} text-crimson`}>
                <Phone className="size-icon" aria-hidden />
              </span>
            }
            title="Call us"
            line={formatJamaicanPhone(phone) ?? phone}
          />
        )}
      </ul>
      <p className="mt-4 flex items-start gap-2 text-small text-on-crimson-muted">
        <Clock3 className="mt-0.5 size-icon-sm shrink-0 text-blush" aria-hidden />
        <span>{site.hours}, Jamaica time. We reply within one working day, usually sooner.</span>
      </p>
    </div>
  )
}
