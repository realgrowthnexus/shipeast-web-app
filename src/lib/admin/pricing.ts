/**
 * Admin pricing. ShipEast prices its shelf in Jamaican dollars; the shop charges US dollars.
 * The USD price is always worked out from the J$ price, the markup and the exchange rate, here
 * and only here, so the admin preview and the saved price can never disagree.
 */

export interface PricingRules {
  /** J$ per USD$1, set by the admin (Derion: J$160, December 8, 2026). */
  jmdPerUsd: number
  /** ShipEast's markup on the J$ shelf price, in percent (0–200). */
  markupPercent: number
}

/** J$ shelf price → the US cents the shop charges. */
export function usdCentsFromJmd(jmd: number, rules: PricingRules): number {
  if (!(rules.jmdPerUsd > 0)) throw new Error('The exchange rate must be above 0.')
  const withMarkup = jmd * (1 + rules.markupPercent / 100)
  return Math.round((withMarkup / rules.jmdPerUsd) * 100)
}

/** For rows saved before J$ prices existed: today's J$ equivalent of a USD price. */
export function jmdFromUsdCents(cents: number, jmdPerUsd: number): number {
  return Math.round((cents / 100) * jmdPerUsd)
}

/** A product's J$ price, or the J$ equivalent of its USD price when none is stored. */
export function shelfJmd(
  product: { priceJmd?: number | null; priceCents: number },
  jmdPerUsd: number,
): number {
  return product.priceJmd ?? jmdFromUsdCents(product.priceCents, jmdPerUsd)
}

/** Days since a price was last checked at the store, whole days, never negative. */
export function daysSince(iso: string, now: Date = new Date()): number {
  const ms = now.getTime() - new Date(iso).getTime()
  return Math.max(0, Math.floor(ms / 86_400_000))
}

/** A price older than this is flagged "check at the store" in the admin panel. */
export const STALE_AFTER_DAYS = 14
