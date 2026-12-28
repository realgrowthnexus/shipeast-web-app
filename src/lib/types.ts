/**
 * Domain types shared by the site, driver app and admin. They mirror the tables in
 * `supabase/migrations/`; keep both in step. Money is always integer US cents.
 */

export type ProductStatus = 'visible' | 'hidden' | 'out_of_stock'

export type SubstitutionRule = 'allow_similar' | 'ask_first' | 'leave_out'

export type PaymentMethod = 'paypal' | 'card' | 'bank_transfer'

export type ItemOutcome = 'pending' | 'found' | 'substituted' | 'missing'

export type DeliverySpeed = 'same_day' | 'next_day' | 'scheduled'

/** Internal order status. See the lifecycle table in docs/PLAN.md. */
export type OrderStatus =
  | 'awaiting_payment'
  | 'payment_failed'
  | 'paid'
  | 'confirmed'
  | 'awaiting_driver'
  | 'driver_assigned'
  | 'shopping'
  | 'shopped'
  | 'out_for_delivery'
  | 'delivered'
  | 'closed'
  | 'cancelled'
  | 'failed_delivery'
  | 'refunded'

export type Role = 'customer' | 'driver' | 'staff' | 'admin'

/** Where ShipEast buys a product (Derion, December 2026). */
export type Store = 'pricesmart' | 'gibbo'

export interface Category {
  id: string
  slug: string
  name: string
  description: string
  sort: number
  /** The store this department's products are bought at. */
  store: Store
}

/** A sub-group inside one department (the shop's aisle filter). */
export interface Aisle {
  id: string
  slug: string
  name: string
  categoryId: string
  sort: number
}

export interface Product {
  id: string
  slug: string
  name: string
  size: string
  description: string
  categoryId: string
  priceCents: number
  /** ShipEast's J$ shelf price; the USD price is worked out from it (admin). Null on old rows. */
  priceJmd?: number | null
  status: ProductStatus
  /** Storage path in the `products` bucket; null shows the branded placeholder. */
  imagePath: string | null
  priceCheckedAt: string
  featured: boolean
  /** Aisle inside the product's department; null until one is assigned. */
  aisleId: string | null
  /** The store our shopper buys it at (always the department's store). */
  store: Store
}

export interface BasketItem {
  productId: string
  quantity: number
}

export interface Basket {
  id: string
  slug: string
  name: string
  description: string
  priceCents: number
  occasion: 'everyday' | 'baby' | 'pharmacy' | 'school' | 'christmas'
  items: BasketItem[]
  imagePath: string | null
  featured: boolean
}

export interface DeliveryZone {
  id: string
  parish: string
  active: boolean
  /**
   * The parish's flat fee. On the public site, for a parish charged by community, this is the
   * lowest community fee and `feeMaxCents` the highest (see `getZones`).
   */
  feeCents: number
  feeMaxCents?: number
  speed: DeliverySpeed
  /** Same-day cut-off in Jamaica time, `HH:MM`. */
  cutoffTime: string
  minOrderCents: number
  sort: number
  /**
   * Communities with their own fee, in J$ (Derion's St. Thomas rate sheet). When a zone has
   * active areas the sender must pick one and its fee replaces `feeCents`.
   */
  areas: DeliveryArea[]
}

export interface DeliveryArea {
  id: string
  zoneId: string
  name: string
  feeJmd: number
  active: boolean
  sort: number
}

export interface Faq {
  id: string
  group: 'Ordering' | 'Payment' | 'Substitutions' | 'Delivery' | 'Refunds' | 'Account'
  question: string
  answer: string
  sort: number
}

export interface SiteSettings {
  jmdPerUsd: number
  /** ShipEast's markup on the J$ shelf price, in percent. */
  markupPercent: number
  /** GCT on goods, in percent (Jamaica: 15). Added to the items, never to delivery. */
  taxPercent: number
  whatsapp: string
  phone: string
  email: string
  bankTransferHoursToPay: number
  /** Empty until ShipEast confirms the account; bank transfer stays hidden until then. */
  bankTransfer: BankTransferDetails
  features: {
    monthly_orders: boolean
    auto_offers: boolean
    item_requests: boolean
    cms: boolean
    advanced_reports: boolean
  }
}

export interface PromoCode {
  code: string
  description: string
  /** Exactly one of `percentOff` and `amountOffCents` is set. */
  percentOff: number | null
  amountOffCents: number | null
  minOrderCents: number
  startsAt: string | null
  endsAt: string | null
  active: boolean
}

export interface BankTransferDetails {
  bankName: string
  accountName: string
  accountNumber: string
  branch: string
  accountType: string
  currency: string
  notes: string
}
