import { createElement } from 'react'
import {
  Baby,
  Bath,
  Beef,
  CookingPot,
  Cookie,
  Croissant,
  CupSoda,
  EggFried,
  Milk,
  PawPrint,
  Pill,
  ShoppingBasket,
  Snowflake,
  Soup,
  SprayCan,
  Store,
  Utensils,
  Wheat,
  type LucideIcon,
} from 'lucide-react'

/** Each department's icon by slug (PriceSmart's four, then Gibbo Trading's), and the stores'. */
const icons: Record<string, LucideIcon> = {
  groceries: Wheat,
  household: SprayCan,
  pharmacy: Pill,
  'baby-and-child': Baby,
  'gibbo-cooking-and-baking': CookingPot,
  'gibbo-rice-grains-and-pasta': Wheat,
  'gibbo-canned-goods': Soup,
  'gibbo-meat-and-seafood': Beef,
  'gibbo-dairy-and-eggs': Milk,
  'gibbo-breads-and-bakery': Croissant,
  'gibbo-breakfast-and-cereals': EggFried,
  'gibbo-frozen-foods': Snowflake,
  'gibbo-snacks-and-sweets': Cookie,
  'gibbo-beverages': CupSoda,
  'gibbo-household-and-cleaning': SprayCan,
  'gibbo-kitchen-and-disposables': Utensils,
  'gibbo-health-and-beauty': Bath,
  'gibbo-pharmacy-and-first-aid': Pill,
  'gibbo-baby-and-child-care': Baby,
  'gibbo-pet-care': PawPrint,
  pricesmart: Store,
  gibbo: Store,
}

export const categoryIcon = (slug: string): LucideIcon => icons[slug] ?? ShoppingBasket

export function CategoryIcon({ slug }: { slug: string }) {
  return createElement(categoryIcon(slug), { 'aria-hidden': true })
}
