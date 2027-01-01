import {
  Building2,
  Camera,
  Handshake,
  ReceiptText,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react'
import { WhatsAppLogo } from '@/components/brand/whatsapp-logo'
import { Reveal } from '@/components/motion/reveal'
import { cn } from '@/lib/cn'
import { site } from '@/lib/site'

type Fact = { icon: LucideIcon | 'whatsapp'; title: string; body: string }

const FACTS: Fact[] = [
  {
    icon: ReceiptText,
    title: 'The till receipt, photographed',
    body: 'See what was bought and what it cost, on the store’s own receipt.',
  },
  {
    icon: Camera,
    title: 'A photo at the door',
    body: 'Proof your family got the bags, sent to you by email.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure payment in US dollars',
    body: 'You pay through PayPal. Your card details never reach us.',
  },
  {
    icon: Handshake,
    title: 'We ask before we swap',
    body: 'If an item is out, you choose the replacement or the refund.',
  },
  {
    icon: Building2,
    title: 'A Jamaican company',
    body: `${site.company}, St. Thomas.`,
  },
  {
    icon: 'whatsapp',
    title: 'A person to talk to',
    body: 'On WhatsApp, by email or by phone, from order to door.',
  },
]

/**
 * Why a sender can trust us, as six plain facts (all true of every order, no numbers). A quiet
 * white band with hairline columns, not a row of cards, so it reads as a guarantee list.
 */
export function TrustStrip({
  title = 'Why families trust ShipEast',
  tone = 'surface',
}: {
  title?: string
  /** `surface` on a grey page; `page` when the band above is already white. */
  tone?: 'surface' | 'page'
}) {
  return (
    <section
      aria-labelledby="trust-strip"
      className={cn('border-y border-line', tone === 'surface' ? 'bg-surface' : 'bg-page')}
    >
      <div className="mx-auto max-w-wide gutter py-10 md:py-12">
        <Reveal y={0}>
          <h2 id="trust-strip" className="font-display text-title font-semibold">
            {title}
          </h2>
        </Reveal>
        <ul className="mt-6 grid grid-cols-1 gap-x-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 xl:gap-x-0">
          {FACTS.map((f, i) => (
            <Reveal
              as="li"
              key={f.title}
              delay={i * 0.05}
              className="flex gap-4 border-t border-line py-5 xl:flex-col xl:gap-3 xl:border-t-0 xl:border-l xl:px-5 xl:py-1 xl:first:border-l-0 xl:first:pl-0"
            >
              <span
                className={cn(
                  'grid size-11 shrink-0 place-items-center rounded-lg',
                  f.icon === 'whatsapp'
                    ? 'bg-whatsapp text-on-dark'
                    : 'bg-surface-selected text-crimson',
                )}
              >
                {f.icon === 'whatsapp' ? (
                  <WhatsAppLogo className="size-6" />
                ) : (
                  <f.icon className="size-icon" strokeWidth={1.75} aria-hidden />
                )}
              </span>
              <div>
                <h3 className="font-display text-body font-semibold text-ink">{f.title}</h3>
                <p className="mt-1 text-small text-ink-body">{f.body}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
