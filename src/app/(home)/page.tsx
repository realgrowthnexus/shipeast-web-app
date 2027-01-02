import { pageMetadata } from '@/lib/seo'
import { site } from '@/lib/site'
import { HomeBaskets } from '@/components/home/baskets'
import { HomeDelivery } from '@/components/home/delivery'
import { HomeDepartments } from '@/components/home/departments'
import { HomeHero } from '@/components/home/hero'
import { HomePromiseBar } from '@/components/home/promise-bar'
import { HomeProof } from '@/components/home/proof'
import { HomeQuestions } from '@/components/home/questions'
import { HomeShelf } from '@/components/home/shelf'
import { HomeStores } from '@/components/home/stores'
import { hasProductPhoto } from '@/components/shop/product-image'
import { buildBasketRows } from '@/lib/baskets'
import { getProducts } from '@/lib/data/catalogue'
import { getActiveZones, getBaskets, getCategories, getFaqs, getSettings } from '@/lib/data/site'
import { favouriteSlugs, homeDepartments } from '@/lib/home-picks'
import {
  buildReceipt,
  earliestCutoff,
  joinParishes,
  pickFavourites,
  pickFeaturedBaskets,
  pickHomeDepartments,
  pickHomeFaqs,
  pickShelf,
} from '@/lib/home'

export const metadata = pageMetadata({
  title: 'Send Groceries to Family in Jamaica | ShipEast Shop & Send',
  absolute: true,
  path: '/',
  description: site.description,
})

/** The basket printed on the example receipt; the first featured basket if it is gone. */
const RECEIPT_BASKET = 'family-food-basket'

/**
 * The home page is a shop window (docs/home-v4/PLAN.md): the food first, then the four things to
 * know, the departments, the stores, a shelf you can buy from, the baskets, the proof, the
 * doubts and where we deliver. Every loader is cached, so the body prerenders.
 */
export default async function HomePage() {
  const [settings, zones, categories, allBaskets, products, faqs] = await Promise.all([
    getSettings(),
    getActiveZones(),
    getCategories(),
    getBaskets(),
    getProducts(),
    getFaqs(),
  ])
  const unavailableIds = new Set(
    buildBasketRows(allBaskets, products)
      .filter((r) => r.unavailable.length > 0)
      .map((r) => r.summary.basket.id),
  )
  const featured = pickFeaturedBaskets(allBaskets, unavailableIds)
  const cutoff = earliestCutoff(zones)
  const parishList = joinParishes(zones.map((z) => z.parish))
  const receiptBasket =
    allBaskets.find((b) => b.basket.slug === RECEIPT_BASKET)?.basket ?? featured[0]?.basket
  const receipt = receiptBasket ? buildReceipt(receiptBasket, products, settings.jmdPerUsd) : null
  const homeFaqs = pickHomeFaqs(faqs)
  const departments = pickHomeDepartments(categories, homeDepartments)
  const groceries = categories.find((c) => c.slug === 'groceries') ?? categories[0]
  const favourites = pickFavourites(
    products,
    favouriteSlugs,
    pickShelf(
      groceries ? products.filter((p) => p.categoryId === groceries.id) : products,
      hasProductPhoto,
    ),
  )

  return (
    <>
      <HomeHero parishList={parishList} />
      <HomePromiseBar cutoff={cutoff} />
      <HomeDepartments categories={departments} />
      <HomeStores />
      {favourites.length >= 3 && (
        <HomeShelf
          title="Jamaican favourites"
          products={favourites}
          jmdPerUsd={settings.jmdPerUsd}
          allHref="/shop"
          allLabel="Shop everything"
        />
      )}
      {featured.length > 0 && <HomeBaskets baskets={featured} jmdPerUsd={settings.jmdPerUsd} />}
      <HomeProof receipt={receipt} />
      {homeFaqs.length >= 3 && (
        <HomeQuestions
          faqs={homeFaqs}
          email={settings.email}
          whatsapp={settings.whatsapp.replace(/\D/g, '')}
        />
      )}
      <HomeDelivery zones={zones} parishList={parishList} cutoff={cutoff} />
    </>
  )
}
