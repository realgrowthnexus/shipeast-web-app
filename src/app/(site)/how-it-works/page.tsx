import type { Metadata } from 'next'
import { JsonLd } from '@/components/sections/json-ld'
import { site } from '@/lib/site'
import { pageMetadata } from '@/lib/seo'
import { HomeQuestions } from '@/components/home/questions'
import { HiwFamily } from '@/components/pages/how-it-works/hiw-family'
import { HiwHero } from '@/components/pages/how-it-works/hiw-hero'
import { HiwProof } from '@/components/pages/how-it-works/hiw-proof'
import { HiwSubstitutions } from '@/components/pages/how-it-works/hiw-substitutions'
import { HiwTiming } from '@/components/pages/how-it-works/hiw-timing'
import { ExploreMore } from '@/components/sections/explore-more'
import { OrderJourney } from '@/components/sections/order-journey'
import { PageBreadcrumb } from '@/components/sections/page-breadcrumb'
import { getProducts } from '@/lib/data/catalogue'
import { getActiveZones, getBaskets, getFaqs, getSettings } from '@/lib/data/site'
import { earliestCutoff, pickHomeFaqs } from '@/lib/home'
import {
  buildExampleOrder,
  EXAMPLE_BASKET,
  HOW_IT_WORKS_FAQ_IDS,
  shoppedItems,
} from '@/lib/how-it-works'

export const metadata: Metadata = pageMetadata({
  title: 'How to Send Groceries to Family in Jamaica',
  path: '/how-it-works',
  description:
    'How ShipEast works: fill a basket online and pay in US dollars. A driver buys it in Jamaica and delivers it, with photos of the till receipt and the door.',
})

/** How many basket lines the drawn proof pair shows. */
const PROOF_LINES = 3

/**
 * How it works, pages v4 (docs/pages-v4/PLAN-B-guides.md §1): the oxblood opening, the tracker
 * stages, the two photos, the swap rules, the family's side, timing and questions. Every loader
 * is cached, so the page prerenders; the cut-off countdown is the only runtime part.
 */
export default async function HowItWorksPage() {
  const [settings, zones, allBaskets, products, faqs] = await Promise.all([
    getSettings(),
    getActiveZones(),
    getBaskets(),
    getProducts(),
    getFaqs(),
  ])
  const cutoff = earliestCutoff(zones)
  const bankTransfer = Boolean(settings.bankTransfer.bankName)
  const basket =
    allBaskets.find((b) => b.basket.slug === EXAMPLE_BASKET)?.basket ??
    allBaskets.find((b) => b.basket.featured)?.basket
  const order = basket ? buildExampleOrder(basket, products, zones) : null
  // What the driver bought: the out-of-stock item is not on either drawn receipt.
  const bought = basket
    ? { ...basket, items: shoppedItems(basket.items, order?.missing ?? null) }
    : null

  // The proof pair's lines, quantity applied: what the driver really bought.
  const byId = new Map(products.map((p) => [p.id, p]))
  const proofLines = (bought?.items ?? [])
    .flatMap((item) => {
      const p = byId.get(item.productId)
      return p && item.quantity > 0 ? [{ name: p.name, cents: p.priceCents * item.quantity }] : []
    })
    .slice(0, PROOF_LINES)

  const pageFaqs = pickHomeFaqs(
    faqs.filter((f) => bankTransfer || f.id !== 'faq-5'),
    HOW_IT_WORKS_FAQ_IDS,
  )

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'HowTo',
          name: 'How to send groceries to family in Jamaica with ShipEast',
          description:
            'Order groceries online from abroad, pay in US dollars, and a ShipEast driver buys them in Jamaica and delivers them with photo proof.',
          totalTime: 'P1D',
          supply: [{ '@type': 'HowToSupply', name: 'A PayPal account or a debit or credit card' }],
          step: [
            [
              'Fill a basket',
              'Choose groceries, household, pharmacy or baby items, or a ready-made basket, from one store.',
            ],
            [
              'Say who it is for',
              'Enter your family member’s name, phone and address in St. Thomas or Kingston, and pick the community.',
            ],
            [
              'Pay in US dollars',
              'Pay with PayPal or a card through PayPal' +
                (bankTransfer ? ', or by bank transfer' : '') +
                '. You see the full total, GCT and delivery first.',
            ],
            [
              'We shop in Jamaica',
              'A ShipEast driver buys the items at the store and photographs the till receipt.',
            ],
            [
              'Out of stock? We ask first',
              'If an item is out, you choose a swap or a refund for that item.',
            ],
            [
              'Delivered with proof',
              'The driver delivers to the door and takes a photo there. You follow every step on your tracking link.',
            ],
          ].map(([name, text], i) => ({
            '@type': 'HowToStep',
            position: i + 1,
            name,
            text,
            url: `${site.url}/how-it-works`,
          })),
        }}
      />
      <PageBreadcrumb items={[{ label: 'How it works' }]} />
      <HiwHero earliestCutoff={cutoff} />
      {/* The tracker's stages, shown as a white card in the column. */}
      <div className="mx-auto w-full max-w-wide gutter pt-12 md:pt-16">
        <div className="overflow-hidden rounded-2xl border border-line [&>section]:border-0">
          <OrderJourney />
        </div>
      </div>
      <HiwProof lines={proofLines} jmdPerUsd={settings.jmdPerUsd} />
      <HiwSubstitutions />
      <HiwFamily />
      <HiwTiming
        zones={zones}
        earliestCutoff={cutoff}
        bankTransfer={bankTransfer}
        hoursToPay={settings.bankTransferHoursToPay}
      />
      {pageFaqs.length >= 3 && (
        <HomeQuestions
          faqs={pageFaqs}
          email={settings.email}
          whatsapp={settings.whatsapp.replace(/\D/g, '')}
        />
      )}
      <ExploreMore current="/how-it-works" />
    </>
  )
}
