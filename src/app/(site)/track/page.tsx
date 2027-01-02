import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/seo'
import Link from 'next/link'
import { Container, PageIntro } from '@/components/site/page-intro'
import { Card } from '@/components/ui/card'
import { isDemoMode } from '@/lib/env'
import { ORDER_STATUS } from '@/lib/order-status'
import { demoOrders } from '@/lib/demo/orders'
import { TrackForm } from './track-form'
import { TrustStrip } from '@/components/sections/trust-strip'
import { PageBreadcrumb } from '@/components/sections/page-breadcrumb'
import { OrderJourney } from '@/components/sections/order-journey'
import { ExploreMore } from '@/components/sections/explore-more'

export const metadata: Metadata = pageMetadata({
  title: 'Track Your Grocery Order in Jamaica',
  path: '/track',
  description:
    'Track a ShipEast order with your order number and email: see each step from shopping to the door, the till receipt photo and the photo at the door.',
})

export default function TrackPage() {
  return (
    <>
      <PageBreadcrumb items={[{ label: 'Track an order' }]} />
      <PageIntro eyebrow="Your order" title="Track an order">
        Use the link in your order email, or enter your order number and email below. Your family
        can use the same link; no account needed.
      </PageIntro>
      <Container className="grid max-w-4xl gap-8 section-sm md:grid-cols-[1fr_16rem]">
        <Card className="p-card-lg">
          <TrackForm />
        </Card>
        {isDemoMode() && (
          <aside className="flex flex-col gap-2 text-small">
            <p className="font-semibold text-ink">Preview orders</p>
            <ul className="flex flex-col gap-1">
              {demoOrders.map((o) => (
                <li key={o.token}>
                  <Link
                    href={`/track/${o.token}`}
                    className="font-semibold text-crimson underline underline-offset-2"
                  >
                    {o.orderNo}
                  </Link>{' '}
                  <span className="text-ink-muted">({ORDER_STATUS[o.status].label})</span>
                </li>
              ))}
            </ul>
          </aside>
        )}
      </Container>
      <OrderJourney />
      <TrustStrip />
      <ExploreMore current="/track" />
    </>
  )
}
