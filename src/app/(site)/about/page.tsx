import type { Metadata } from 'next'
import { AboutDetails } from '@/components/pages/about/details'
import { AboutHero } from '@/components/pages/about/hero'
import { AboutStory } from '@/components/pages/about/story'
import { AtAGlance } from '@/components/sections/at-a-glance'
import { ExploreMore } from '@/components/sections/explore-more'
import { PageBreadcrumb } from '@/components/sections/page-breadcrumb'
import { getActiveZones, getSettings } from '@/lib/data/site'
import { joinParishes } from '@/lib/home'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  title: 'About ShipEast, a St. Thomas Courier Company',
  path: '/about',
  description:
    'ShipEast Couriers & Bearer Service Ltd is a courier company in Morant Bay, St. Thomas. We shop in Jamaica for families abroad and deliver with photo proof.',
})

/**
 * About, pages v4 (docs/pages-v4/PLAN-B-guides.md §4): a photo band opening, the story beside
 * what we do and never do, the live at-a-glance ledger (the page's one oxblood band) and exactly
 * who you are dealing with. Both loaders are cached, so the page prerenders.
 */
export default async function AboutPage() {
  const [settings, zones] = await Promise.all([getSettings(), getActiveZones()])
  const parishList = joinParishes(zones.map((z) => z.parish))

  return (
    <>
      <PageBreadcrumb items={[{ label: 'About us' }]} />
      <AboutHero />
      <AboutStory parishList={parishList} />
      <div className="mt-12 md:mt-16">
        <AtAGlance />
      </div>
      <AboutDetails settings={settings} parishList={parishList} />
      <ExploreMore current="/about" />
    </>
  )
}
