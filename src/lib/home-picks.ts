import type { Store } from '@/lib/types'

/**
 * Curated pack shots for the home page (docs/home-v4/PLAN.md): real products we sell, picked by
 * eye for a clean, whole, well-lit picture. The files are copies in `public/home/products/`
 * (resized WebP, most on white, a few cut out), so the home page shows
 * them in demo mode too and never depends on a store's server. A product can leave the shop and
 * its picture stays a fair picture of the department; the links go to departments and stores,
 * never to the product itself.
 */
export type PackShot = {
  /** The product's slug when it was picked. */
  slug: string
  name: string
  src: string
  width: number
  height: number
}

const shot = (slug: string, name: string, width: number, height: number): PackShot => ({
  slug,
  name,
  src: `/home/products/${slug}.webp`,
  width,
  height,
})

/** The hero's shop window: eight Jamaican pantry favourites, on white tiles. */
export const heroShots: PackShot[] = [
  shot('linstead-market-red-peas-13-oz', 'Linstead Market Red Peas', 442, 480),
  shot('walkers-wood-jamaican-browning', 'Walkers Wood Jamaican Browning', 358, 480),
  shot(
    'excelsior-water-crackers-family-size-336-g',
    'Excelsior Water Crackers Family size',
    300,
    300,
  ),
  shot('tastee-slice-cheese-200-g', 'Tastee Slice Cheese', 444, 480),
  shot(
    'tru-juice-100-mango-orange-pineapple-500-ml',
    'Tru Juice 100% Mango Orange Pineapple',
    300,
    300,
  ),
  shot('grace-jerk-seasoning-10-oz', 'GRACE JERK SEASONING', 300, 300),
  shot('lasco-cornflakes-375-g', 'Lasco Cornflakes', 300, 300),
  shot('ting-2-l', 'Ting', 300, 300),
]

/** One picture per department tile, by category slug. */
export const departmentShots: Record<string, PackShot> = {
  groceries: shot('grace-baked-beans-6-units-300-g', 'Grace Baked Beans', 480, 480),
  household: shot('ariel-regular-powder-4-kg', 'Ariel Regular Powder', 300, 300),
  pharmacy: shot('panadol-multi-symptom-tabs', 'Panadol Multi-Symptom Tabs', 300, 300),
  'baby-and-child': shot('pampers-size-5-78-diapers', 'Pampers Size 5 (78 Diapers)', 300, 300),
  'gibbo-cooking-and-baking': shot(
    'walkers-wood-jerk-seasoning',
    'Walkers Wood Jerk Seasoning',
    300,
    300,
  ),
  'gibbo-rice-grains-and-pasta': shot('ott-white-rice-100-lb', 'OTT White Rice', 384, 480),
  'gibbo-canned-goods': shot('big-lasco-jack-mackerel-425-g', 'Big Lasco Jack Mackerel', 300, 300),
  'gibbo-meat-and-seafood': shot(
    'best-dressed-breaded-chicken-wings',
    'Best Dressed Breaded Chicken Wings',
    300,
    300,
  ),
  'gibbo-dairy-and-eggs': shot('serge-chocolate-milk-250-ml', 'Serge Chocolate Milk', 300, 300),
  'gibbo-breads-and-bakery': shot(
    'national-white-short-week-bread',
    'National White Short Week Bread',
    300,
    300,
  ),
  'gibbo-breakfast-and-cereals': shot(
    'barrel-quaker-oats-big-42-oz',
    'Barrel Quaker Oats Big',
    300,
    300,
  ),
  'gibbo-frozen-foods': shot(
    'rainforest-frozen-fruit-green-machine-500-g',
    'Rainforest Frozen Fruit- Green Machine',
    300,
    300,
  ),
  'gibbo-snacks-and-sweets': shot('excelsior-chocolate-chip', 'Excelsior Chocolate Chip', 444, 480),
  'gibbo-beverages': shot('tru-juice-30-fruit-punch-1-l', 'Tru Juice 30% Fruit Punch', 300, 300),
  'gibbo-household-and-cleaning': shot(
    'downy-pureza-silvestre-2-8-l',
    'Downy Pureza Silvestre',
    300,
    300,
  ),
  'gibbo-kitchen-and-disposables': shot(
    '25-ft-3in1-diamond-foil',
    '25 FT 3in1 Diamond Foil',
    300,
    300,
  ),
  'gibbo-health-and-beauty': shot(
    'vaseline-original-healing-jelly-7-5-oz',
    'Vaseline Original Healing Jelly',
    300,
    300,
  ),
  'gibbo-pharmacy-and-first-aid': shot(
    'panadol-multi-symptom-tabs',
    'Panadol Multi-Symptom Tabs',
    300,
    300,
  ),
  'gibbo-baby-and-child-care': shot(
    'pampers-size-5-78-diapers',
    'Pampers Size 5 (78 Diapers)',
    300,
    300,
  ),
  'gibbo-pet-care': shot('pro-pet-cat-food-8-kg', 'Pro Pet Cat Food', 300, 300),
}

/** The departments shown on the home page, in order. */
export const homeDepartments: string[] = [
  'gibbo-rice-grains-and-pasta',
  'gibbo-canned-goods',
  'gibbo-cooking-and-baking',
  'gibbo-meat-and-seafood',
  'gibbo-dairy-and-eggs',
  'gibbo-breads-and-bakery',
  'gibbo-breakfast-and-cereals',
  'gibbo-snacks-and-sweets',
  'gibbo-beverages',
  'gibbo-household-and-cleaning',
  'gibbo-baby-and-child-care',
  'gibbo-health-and-beauty',
]

/** Four pictures per store panel. */
export const storeShots: Record<Store, PackShot[]> = {
  gibbo: [
    shot(
      'excelsior-water-crackers-family-size-336-g',
      'Excelsior Water Crackers Family size',
      300,
      300,
    ),
    shot('big-grace-green-peas-425-g', 'BIG Grace Green Peas', 444, 480),
    shot('ting-2-l', 'Ting', 300, 300),
    shot('lasco-oats-porridge-banana-bag-120-g', 'Lasco Oats Porridge Banana Bag', 300, 300),
  ],
  pricesmart: [
    shot('grace-baked-beans-6-units-300-g', 'Grace Baked Beans', 480, 480),
    shot(
      'grace-jerk-seasoning-with-honey-2-units-340g-12oz',
      'Grace Jerk Seasoning with Honey',
      480,
      480,
    ),
    shot('walkerswood-jerk-seasoning', 'Walkerswood Jerk Seasoning', 480, 480),
    shot('lasco-canned-beans-assorted-6-units-400-g', 'Lasco Canned Beans Assorted', 480, 480),
  ],
}

/** Product slugs for the "Jamaican favourites" rail, in order. */
export const favouriteSlugs: string[] = [
  'national-bulla-ginger-5-5-oz',
  'htb-spice-bun-28-oz',
  'big-bamboo-irish-moss-w-peanut-284-ml',
  'box-supligen-250-ml',
  'shirley-regular-37g-small',
  'serge-milk-250-ml',
  'tastee-cheese-tin-500-g',
  'lasco-oats-porridge-banana-bag-120-g',
  'walkers-wood-jerk-seasoning',
  'big-grace-green-peas-425-g',
  'grace-coconut-milk-power-50-g',
  'cran-wata-assorted-600-ml',
]
