import {
  ArrowRight,
  CreditCard,
  Mail,
  Replace,
  RotateCcw,
  ShoppingBasket,
  Truck,
  UserRound,
  type LucideIcon,
} from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { WhatsAppLogo } from '@/components/brand/whatsapp-logo'
import { Reveal } from '@/components/motion/reveal'
import { FaqList } from '@/components/pages/guide/faq-list'
import { ExploreMore } from '@/components/sections/explore-more'
import { JsonLd } from '@/components/sections/json-ld'
import { PageBreadcrumb } from '@/components/sections/page-breadcrumb'
import { actionLink, arrow, btn, iconDisc } from '@/components/ui/kit'
import { HeroFrame } from '@/components/ui/page-section'
import { getFaqs, getSettings } from '@/lib/data/site'
import { formatJamaicanPhone } from '@/lib/format'
import { pageMetadata } from '@/lib/seo'
import type { Faq } from '@/lib/types'

export const metadata: Metadata = pageMetadata({
  title: 'Sending Groceries to Jamaica: Questions Answered',
  path: '/faq',
  description:
    'Answers about sending groceries to family in Jamaica: how to order and pay in USD, out-of-stock items, delivery areas and times, refunds and your account.',
})

const groups: { name: Faq['group']; icon: LucideIcon }[] = [
  { name: 'Ordering', icon: ShoppingBasket },
  { name: 'Payment', icon: CreditCard },
  { name: 'Substitutions', icon: Replace },
  { name: 'Delivery', icon: Truck },
  { name: 'Refunds', icon: RotateCcw },
  { name: 'Account', icon: UserRound },
]

const count = (n: number) => `${n} ${n === 1 ? 'question' : 'questions'}`

/**
 * Questions and answers, pages v4 (docs/pages-v4/PLAN-B-guides.md §3): a white centred opening
 * whose topic chips jump to each group, the groups as the home page's gliding accordion, and a
 * person to ask at the end.
 */
export default async function FaqPage() {
  const [faqs, settings] = await Promise.all([getFaqs(), getSettings()])
  const present = groups
    .map((g) => ({ ...g, items: faqs.filter((f) => f.group === g.name) }))
    .filter((g) => g.items.length > 0)
  const wa = settings.whatsapp.replace(/\D/g, '')
  const waLabel = formatJamaicanPhone(settings.whatsapp) ?? settings.whatsapp

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqs.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: { '@type': 'Answer', text: f.answer },
          })),
        }}
      />
      <PageBreadcrumb items={[{ label: 'Questions and answers' }]} />

      <HeroFrame
        id="faq-title"
        tone="surface"
        className="flex flex-col items-center justify-center px-6 py-10 text-center sm:px-10 sm:py-12 lg:min-h-[22rem]"
      >
        <div className="flex animate-rise flex-col items-center">
          <h1
            id="faq-title"
            className="max-w-[18ch] font-display text-h1 font-semibold text-balance text-ink"
          >
            Questions and answers
          </h1>
          <p className="mt-4 max-w-md text-body text-ink-body">
            Ordering, paying, swaps, delivery and refunds, answered plainly.
          </p>
        </div>
        {present.length > 1 && (
          <nav aria-label="Topics" className="mt-8 w-full">
            <ul className="flex flex-wrap justify-center gap-2">
              {present.map((g, i) => (
                <li
                  key={g.name}
                  className="animate-settle motion-reduce:animate-none"
                  style={{ animationDelay: `${140 + i * 60}ms` }}
                >
                  <a
                    href={`#${g.name.toLowerCase()}`}
                    className="inline-flex min-h-control items-center gap-2 rounded-full border border-line bg-surface px-4 text-small font-semibold text-ink transition-colors duration-200 ease-hover hover:border-crimson hover:text-crimson"
                  >
                    <g.icon className="size-icon-sm text-crimson" aria-hidden />
                    {g.name}
                    <span className="font-normal text-ink-muted tabular-nums">
                      {g.items.length}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </HeroFrame>

      {present.map((g) => (
        <section
          key={g.name}
          id={g.name.toLowerCase()}
          aria-labelledby={`${g.name.toLowerCase()}-title`}
          className="mx-auto w-full max-w-wide scroll-mt-header gutter pt-12 md:pt-16"
        >
          <div className="grid gap-4 lg:grid-cols-12 lg:gap-12">
            <Reveal y={0} className="flex items-center gap-3 lg:col-span-4 lg:items-start">
              <span className={iconDisc}>
                <g.icon aria-hidden />
              </span>
              <div>
                <h2
                  id={`${g.name.toLowerCase()}-title`}
                  className="font-display text-title font-semibold text-ink"
                >
                  {g.name}
                </h2>
                <p className="text-small text-ink-muted">{count(g.items.length)}</p>
              </div>
            </Reveal>
            <div className="lg:col-span-8">
              <FaqList faqs={g.items} />
            </div>
          </div>
        </section>
      ))}

      <section
        aria-labelledby="help-title"
        className="mx-auto w-full max-w-wide gutter pt-12 md:pt-16"
      >
        <Reveal
          y={0}
          className="flex flex-col gap-6 rounded-2xl border border-line bg-surface p-5 sm:p-8 lg:flex-row lg:items-center lg:justify-between lg:p-10"
        >
          <div className="flex gap-4">
            <span className={iconDisc}>
              <Mail aria-hidden />
            </span>
            <div>
              <h2 id="help-title" className="font-display text-title font-semibold text-ink">
                Still stuck? Ask a person
              </h2>
              <p className="mt-1 max-w-md text-small text-ink-muted">
                About an order, a parish or paying.{' '}
                {wa ? 'WhatsApp is quickest.' : 'Email us and we’ll reply.'}
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            {wa && (
              <a href={`https://wa.me/${wa}`} className={btn.primary}>
                <WhatsAppLogo className="size-icon" />
                WhatsApp {waLabel}
              </a>
            )}
            <a href={`mailto:${settings.email}`} className={wa ? btn.outline : btn.primary}>
              <Mail className="size-icon" aria-hidden />
              {settings.email}
            </a>
            <Link href="/contact" className={actionLink}>
              All the ways to reach us
              <ArrowRight className={arrow} aria-hidden />
            </Link>
          </div>
        </Reveal>
      </section>

      <ExploreMore current="/faq" />
    </>
  )
}
