import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/seo'
import { AboutDetails } from '@/components/pages/about/details'
import { AboutHero } from '@/components/pages/about/hero'
import { AboutPromise } from '@/components/pages/about/promise'
import { AboutStory } from '@/components/pages/about/story'
import { AboutWhere } from '@/components/pages/about/where'
import { HomeClosing } from '@/components/pages/home/closing'
import { getActiveZones, getSettings } from '@/lib/data/site'
import { earliestCutoff, joinParishes } from '@/lib/home'
import { StoresWeShop } from '@/components/sections/stores-we-shop'
import { PageBreadcrumb } from '@/components/sections/page-breadcrumb'
import { ExploreMore } from '@/components/sections/explore-more'
import { AtAGlance } from '@/components/sections/at-a-glance'

export const metadata: Metadata = pageMetadata({
  title: 'About ShipEast, a St. Thomas Courier Company',
  path: '/about',
  description:
    'ShipEast Couriers & Bearer Service Ltd is a courier company in Morant Bay, St. Thomas. We shop in Jamaica for families abroad and deliver with photo proof.',
})

/**
 * The business explained through its own name, then what it does and won't do, where it works
 * and exactly who you are dealing with. Both loaders are cached, so the page prerenders.
 */
export default async function AboutPage() {
  const [settings, zones] = await Promise.all([getSettings(), getActiveZones()])
  const parishList = joinParishes(zones.map((z) => z.parish))
  const cutoff = earliestCutoff(zones)
  const bankTransfer = Boolean(settings.bankTransfer.bankName)

  return (
    <>
      <PageBreadcrumb items={[{ label: 'About us' }]} />
      <AboutHero />
      <AboutStory parishList={parishList} />
      <StoresWeShop />
      <AboutPromise parishList={parishList} bankTransfer={bankTransfer} />
      <AboutWhere zones={zones} parishList={parishList} earliestCutoff={cutoff} />
      <AboutDetails settings={settings} parishList={parishList} />
      <AtAGlance />
      <ExploreMore current="/about" />
      <HomeClosing parishList={parishList} earliestCutoff={cutoff} />
    </>
  )
}
