import {
  ArrowRight,
  CalendarDays,
  Clock3,
  DoorOpen,
  Landmark,
  MapPin,
  MessageSquareText,
  Phone,
  Sun,
  type LucideIcon,
} from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Stagger, StaggerItem } from '@/components/motion/reveal'
import { CommunityFees } from '@/components/pages/guide/community-fees'
import { GuideQuestions } from '@/components/pages/guide/guide-questions'
import { nobodyHome } from '@/components/pages/how-it-works/hiw-timing'
import { ExploreMore } from '@/components/sections/explore-more'
import { JsonLd } from '@/components/sections/json-ld'
import { PageBreadcrumb } from '@/components/sections/page-breadcrumb'
import { CutoffNote } from '@/components/site/cutoff-note'
import { JamaicaFlag } from '@/components/site/jamaica'
import { StockPhoto } from '@/components/site/stock-photo'
import { actionLink, arrow, card, chip, iconDisc } from '@/components/ui/kit'
import { HeroFrame, PageSection } from '@/components/ui/page-section'
import { activeAreas, areaFeeCents } from '@/lib/basket/pricing'
import { getFaqs, getSettings, getZones } from '@/lib/data/site'
import { formatClockTime, formatFee, formatJmd, formatUsd } from '@/lib/format'
import { earliestCutoff, joinParishes } from '@/lib/home'
import { pageMetadata } from '@/lib/seo'
import { site } from '@/lib/site'
import type { DeliveryZone } from '@/lib/types'

export const metadata: Metadata = pageMetadata({
  title: 'Grocery Delivery in St. Thomas and Kingston',
  path: '/delivery',
  description:
    'ShipEast delivery areas, fees and cut-off times: every St. Thomas community and Kingston, same-day delivery when you order by the cut-off, Jamaica time.',
})

const speedLabel: Record<DeliveryZone['speed'], string> = {
  same_day: 'Same day',
  next_day: 'Next day',
  scheduled: 'Scheduled runs',
}

const speedRule: Record<DeliveryZone['speed'], string> = {
  same_day: 'Same-day cut-off',
  next_day: 'Next-day cut-off',
  scheduled: 'Next-run cut-off',
}

const helps: { icon: LucideIcon; title: string; line: string }[] = [
  {
    icon: Landmark,
    title: 'A landmark',
    line: 'Street, community and something to see, like “blue gate opposite the church”.',
  },
  {
    icon: Phone,
    title: 'A phone that answers',
    line: 'The driver calls when close. Write it like 1-876-123-1234.',
  },
  {
    icon: DoorOpen,
    title: 'Someone at home',
    line: 'Let them know it is coming, so someone is there to take it in.',
  },
]

const anchor = (z: DeliveryZone) => `fees-${z.parish.toLowerCase().replace(/[^a-z]+/g, '-')}`

/**
 * Delivery areas and fees, pages v4 (docs/pages-v4/PLAN-B-guides.md §2): a white split opening
 * with the parishes as chips, the fee for every community from the live list, when it arrives,
 * what happens at the door, and the delivery questions.
 */
export default async function DeliveryPage() {
  const [zones, faqs, settings] = await Promise.all([getZones(), getFaqs(), getSettings()])
  const active = zones.filter((z) => z.active)
  const soon = zones.filter((z) => !z.active)
  const deliveryFaqs = faqs.filter((f) => f.group === 'Delivery')
  const cutoff = earliestCutoff(active)
  const cut = cutoff ? formatClockTime(cutoff) : null
  const parishes = joinParishes(active.map((z) => z.parish))
  const bankTransfer = Boolean(settings.bankTransfer.bankName)

  const when: { icon: LucideIcon; title: string; line: string }[] = [
    {
      icon: Clock3,
      title: cut ? `Order by ${cut}` : 'Order before the cut-off',
      line: 'Same-day delivery when you order by the cut-off, Jamaica time. After it, the next day.',
    },
    {
      icon: Sun,
      title: site.hours.split(',')[0],
      line: `Our delivery hours, ${site.hours.split(', ')[1] ?? 'Monday to Saturday'}. Times are estimates.`,
    },
    {
      icon: CalendarDays,
      title: 'Sundays and holidays',
      line: 'Possible, not guaranteed. Ask at least 24 hours ahead and we confirm first.',
    },
  ]

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: 'Grocery shopping and delivery in Jamaica',
          serviceType: 'Grocery delivery',
          provider: { '@id': `${site.url}/#business` },
          areaServed: zones.map((z) => ({
            '@type': 'AdministrativeArea',
            name: `${z.parish}, Jamaica`,
          })),
          audience: {
            '@type': 'Audience',
            audienceType: 'Jamaicans living overseas and their families',
          },
          offers: zones.map((z) => ({
            '@type': 'Offer',
            name: `Delivery to ${z.parish}`,
            priceCurrency: 'USD',
            priceSpecification: {
              '@type': 'PriceSpecification',
              priceCurrency: 'USD',
              minPrice: (z.feeCents / 100).toFixed(2),
              maxPrice: ((z.feeMaxCents ?? z.feeCents) / 100).toFixed(2),
            },
          })),
        }}
      />
      <PageBreadcrumb items={[{ label: 'Delivery areas and fees' }]} />

      <HeroFrame
        id="delivery-title"
        tone="surface"
        className="grid lg:min-h-[24rem] lg:grid-cols-12"
      >
        <div className="flex animate-rise flex-col justify-center px-6 pt-8 pb-8 sm:px-10 sm:pt-10 lg:col-span-7 lg:py-12 lg:pr-6 xl:pl-14">
          {parishes && (
            <p className={`${chip} mb-5 self-start`}>
              <JamaicaFlag />
              Delivering in {parishes}
            </p>
          )}
          <h1
            id="delivery-title"
            className="max-w-[18ch] font-display text-h1 font-semibold text-balance text-ink"
          >
            Delivery areas and fees
          </h1>
          <p className="mt-4 max-w-md text-body text-ink-body">
            {active.length > 0
              ? 'One fee per order, set by the community. We deliver to the door, with a photo when it arrives.'
              : 'We are not taking deliveries right now. Message us to ask when your area opens.'}
          </p>
          {cutoff && <CutoffNote cutoff={cutoff} className="mt-5 max-w-md" />}
          {active.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-2">
              {active.map((z) => (
                <li key={z.id}>
                  <a
                    href={`#${anchor(z)}`}
                    className="inline-flex min-h-control items-center gap-2 rounded-full border border-line bg-surface px-4 text-small font-semibold text-ink transition-colors duration-200 ease-hover hover:border-crimson hover:text-crimson"
                  >
                    <MapPin className="size-icon-sm text-crimson" aria-hidden />
                    <span className="whitespace-nowrap">{z.parish}</span>
                    <span className="hidden font-normal text-ink-muted tabular-nums sm:inline">
                      {formatFee(z)}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="px-5 pb-5 sm:px-10 sm:pb-10 lg:col-span-5 lg:py-10 lg:pr-10 lg:pl-0">
          <div className="h-full animate-settle [animation-delay:140ms] motion-reduce:animate-none">
            <StockPhoto
              name="companyCountryRoad"
              preload
              sizes="(min-width: 1024px) 480px, 92vw"
              className="photo-loading aspect-[4/3] rounded-xl sm:aspect-[16/9] lg:aspect-auto lg:h-full lg:min-h-[20rem]"
            />
          </div>
        </div>
      </HeroFrame>

      {active.length > 0 && (
        <PageSection
          id="fees"
          title="Fees by community"
          sub="You pick the community in your basket. This is the fee you pay, at today’s rate."
        >
          <div className="space-y-3 sm:space-y-4">
            {active.map((z) => {
              const areas = activeAreas(z)
              return (
                <article
                  key={z.id}
                  id={anchor(z)}
                  aria-labelledby={`${anchor(z)}-title`}
                  className={`${card} scroll-mt-header p-5 sm:p-7`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 border-b border-line pb-5">
                    <div>
                      <h3
                        id={`${anchor(z)}-title`}
                        className="flex items-center gap-2 text-h3 font-semibold text-ink"
                      >
                        <MapPin className="size-icon text-crimson" aria-hidden />
                        {z.parish}
                      </h3>
                      <p className="mt-1 text-small text-ink-muted tabular-nums">
                        Delivery {formatFee(z)}
                      </p>
                    </div>
                    <dl className="flex flex-wrap gap-x-8 gap-y-2 text-small">
                      <div>
                        <dt className="text-xs text-ink-muted">Speed</dt>
                        <dd className="font-semibold text-ink">{speedLabel[z.speed]}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-ink-muted">{speedRule[z.speed]}</dt>
                        <dd className="font-semibold text-ink tabular-nums">
                          {formatClockTime(z.cutoffTime)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-ink-muted">Minimum order</dt>
                        <dd className="font-semibold text-ink tabular-nums">
                          {formatUsd(z.minOrderCents)}
                        </dd>
                      </div>
                    </dl>
                  </div>
                  <div className="pt-5">
                    {areas.length > 0 ? (
                      <CommunityFees
                        parish={z.parish}
                        rows={[...areas]
                          .sort((a, b) => a.name.localeCompare(b.name))
                          .map((a) => ({
                            id: a.id,
                            name: a.name,
                            usd: formatUsd(areaFeeCents(a.feeJmd, settings.jmdPerUsd)),
                            jmd: formatJmd(a.feeJmd),
                          }))}
                      />
                    ) : (
                      <p className="text-small text-ink-body">
                        One fee for anywhere in {z.parish}:{' '}
                        <strong className="font-semibold text-ink tabular-nums">
                          {formatFee(z)}
                        </strong>
                        .
                      </p>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        </PageSection>
      )}

      <PageSection
        id="when"
        title="When it arrives"
        sub={
          bankTransfer
            ? 'Jamaica time. Paying by bank transfer? We shop once the money arrives.'
            : 'Jamaica time. Delivery times are estimates.'
        }
      >
        <Stagger className="grid gap-3 sm:gap-4 md:grid-cols-3">
          {when.map(({ icon: Icon, title, line }) => (
            <StaggerItem key={title} className={`${card} flex gap-4 p-5 sm:p-6`}>
              <span className={iconDisc}>
                <Icon aria-hidden />
              </span>
              <div>
                <h3 className="text-body font-semibold text-ink">{title}</h3>
                <p className="mt-1 text-small text-ink-body">{line}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </PageSection>

      <PageSection
        id="door"
        title="At the door"
        sub="Every delivery ends with a photo at the door and the name of who took it in."
      >
        <Stagger className="grid gap-3 sm:gap-4 md:grid-cols-2">
          <StaggerItem className={`${card} flex flex-col p-5 sm:p-7`}>
            <h3 className="text-body font-semibold text-ink">Three things that help the driver</h3>
            <ul className="mt-4 space-y-4">
              {helps.map(({ icon: Icon, title, line }) => (
                <li key={title} className="flex gap-3">
                  <span className={iconDisc}>
                    <Icon aria-hidden />
                  </span>
                  <span>
                    <span className="block text-small font-semibold text-ink">{title}</span>
                    <span className="block text-small text-ink-body">{line}</span>
                  </span>
                </li>
              ))}
            </ul>
          </StaggerItem>
          <StaggerItem className={`${card} flex flex-col p-5 sm:p-7`}>
            <h3 className="text-body font-semibold text-ink">If nobody is home</h3>
            <ol className="mt-4 space-y-3">
              {nobodyHome.map((step, i) => (
                <li key={step} className="flex items-center gap-3 text-small text-ink-body">
                  <span
                    aria-hidden
                    className="grid size-8 shrink-0 place-items-center rounded-full bg-surface-muted text-xs font-semibold text-crimson tabular-nums"
                  >
                    {i + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
            <Link href="/legal/delivery" className={`${actionLink} mt-auto pt-4`}>
              Read the delivery policy
              <ArrowRight className={arrow} aria-hidden />
            </Link>
          </StaggerItem>
        </Stagger>
      </PageSection>

      {soon.length > 0 && (
        <PageSection
          id="soon"
          title="More parishes later"
          sub="We don’t deliver here yet. Message us and we’ll tell you when it opens."
        >
          <ul className="flex flex-wrap gap-2">
            {soon.map((z) => (
              <li key={z.id} className={chip}>
                <MapPin className="size-icon-sm text-ink-muted" aria-hidden />
                {z.parish}
              </li>
            ))}
          </ul>
          <Link href="/contact" className={`${actionLink} mt-3`}>
            <MessageSquareText className="size-icon" aria-hidden />
            Ask about your parish
          </Link>
        </PageSection>
      )}

      {deliveryFaqs.length > 0 && (
        <GuideQuestions
          id="delivery-questions"
          title="Questions about delivery"
          sub="Can’t find yours? Ask a person on WhatsApp or by email."
          faqs={deliveryFaqs}
          allHref="/faq#delivery"
        />
      )}

      <ExploreMore current="/delivery" />
    </>
  )
}
