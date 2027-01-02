import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import { Reveal } from '@/components/motion/reveal'
import { StockPhoto } from '@/components/site/stock-photo'
import type { StockPhotoKey } from '@/lib/stock-photos'

type Guide = { href: string; title: string; body: string; photo: StockPhotoKey }

const GUIDES: Guide[] = [
  {
    href: '/how-it-works',
    title: 'How it works',
    body: 'From your basket to their door, step by step.',
    photo: 'hiwSender',
  },
  {
    href: '/delivery',
    title: 'Delivery areas and fees',
    body: 'Parishes, communities, fees and cut-off times.',
    photo: 'homeCourierStreet',
  },
  {
    href: '/baskets',
    title: 'Ready-made baskets',
    body: 'Family food, baby and pharmacy baskets at one price.',
    photo: 'basketFood',
  },
  {
    href: '/blog',
    title: 'Guides for senders',
    body: 'Plain answers on sending groceries home to Jamaica.',
    photo: 'homeBasketBags',
  },
  {
    href: '/gifts',
    title: 'Gifts for family',
    body: 'Birthdays, Christmas and back to school.',
    photo: 'giftBirthday',
  },
  {
    href: '/faq',
    title: 'Questions and answers',
    body: 'Payment, swaps, delivery and refunds.',
    photo: 'faqHelp',
  },
  {
    href: '/about',
    title: 'About ShipEast',
    body: 'Who we are, where we work and what we promise.',
    photo: 'companyGrocer',
  },
  {
    href: '/track',
    title: 'Track an order',
    body: 'Each step, the till receipt and the door photo.',
    photo: 'homeStepToDoor',
  },
  {
    href: '/contact',
    title: 'Contact us',
    body: 'WhatsApp, email or phone. A person answers.',
    photo: 'contactPhone',
  },
]

/**
 * "Keep exploring" at the foot of a guide page: four photo links to the pages a sender usually
 * reads next, never the page they are on. Good for people and for search engines, which follow
 * these links to the rest of the site.
 */
export function ExploreMore({ current, count = 4 }: { current: string; count?: number }) {
  const guides = GUIDES.filter((g) => g.href !== current).slice(0, count)
  return (
    <section aria-labelledby="explore-more" className="mx-auto max-w-wide gutter py-12 md:py-16">
      <Reveal y={0}>
        <h2 id="explore-more" className="font-display text-title font-semibold">
          Keep exploring
        </h2>
      </Reveal>
      <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {guides.map((g, i) => (
          <Reveal as="li" key={g.href} delay={i * 0.06}>
            <Link
              href={g.href}
              className="group flex h-full card-rise flex-col overflow-hidden rounded-xl border border-line bg-surface hover:border-line-hover"
            >
              <StockPhoto
                name={g.photo}
                sizes="(min-width: 1024px) 20vw, (min-width: 640px) 45vw, 100vw"
                className="aspect-3/2"
                zoom
                alt=""
              />
              <div className="flex flex-1 items-start justify-between gap-3 p-5">
                <div>
                  <h3 className="font-display text-lead font-semibold text-ink group-hover:text-crimson">
                    {g.title}
                  </h3>
                  <p className="mt-1 text-small text-ink-body">{g.body}</p>
                </div>
                <ArrowUpRight
                  className="mt-1 size-icon shrink-0 text-crimson transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden
                />
              </div>
            </Link>
          </Reveal>
        ))}
      </ul>
    </section>
  )
}
