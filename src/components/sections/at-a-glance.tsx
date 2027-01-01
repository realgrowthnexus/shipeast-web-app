import Link from 'next/link'
import { Reveal } from '@/components/motion/reveal'
import { onDarkLink } from '@/components/site/links'
import { getProducts } from '@/lib/data/catalogue'
import { getActiveZones, getCategories, getSettings } from '@/lib/data/site'
import { formatClockTime, formatCount, formatJmd } from '@/lib/format'
import { earliestCutoff, joinParishes } from '@/lib/home'
import { STORE_ORDER, STORES } from '@/lib/stores'

/**
 * ShipEast at a glance: the business as a till-receipt ledger (label, dotted leader, value) on
 * an oxblood band. Every line is counted live from the shop and the delivery list, so nothing
 * here can go stale or be invented; a line with nothing to show is left out.
 */
export async function AtAGlance() {
  const [products, categories, zones, settings] = await Promise.all([
    getProducts(),
    getCategories(),
    getActiveZones(),
    getSettings(),
  ])
  const onShelf = products.filter((p) => p.status !== 'hidden').length
  const departments = categories.filter((c) => c.count > 0).length
  const communities = zones.reduce((n, z) => n + z.areas.filter((a) => a.active).length, 0)
  const cutoff = earliestCutoff(zones)
  const parishes = joinParishes(zones.map((z) => z.parish))

  const rows = [
    onShelf > 0 && { label: 'Products in the shop', value: formatCount(onShelf) },
    { label: 'Stores we shop at', value: STORE_ORDER.map((s) => STORES[s].name).join(' and ') },
    departments > 0 && { label: 'Departments', value: formatCount(departments) },
    parishes && { label: 'Parishes we deliver to', value: parishes },
    communities > 0 && {
      label: 'Communities with a set delivery fee',
      value: formatCount(communities),
    },
    cutoff && { label: 'Same-day cut-off', value: `${formatClockTime(cutoff)}, Jamaica time` },
    settings.jmdPerUsd > 0 && {
      label: 'Our exchange rate',
      value: `USD$1 = ${formatJmd(settings.jmdPerUsd)}`,
    },
    settings.taxPercent > 0 && {
      label: 'GCT',
      value: `${settings.taxPercent}% on items, none on delivery`,
    },
  ].filter((r): r is { label: string; value: string } => Boolean(r))

  return (
    <section aria-labelledby="at-a-glance" className="bg-oxblood text-on-dark on-dark-focus">
      <div className="mx-auto grid max-w-wide gap-8 gutter py-12 md:py-14 lg:grid-cols-12 lg:gap-12">
        <Reveal y={0} className="lg:col-span-4">
          <h2 id="at-a-glance" className="font-display text-h2 font-semibold text-balance">
            ShipEast at a glance
          </h2>
          <p className="mt-3 text-small text-on-oxblood-muted">
            Counted live from our shop and delivery list, so it is always today&rsquo;s figure.
          </p>
          <div className="mt-5 flex flex-wrap gap-x-6">
            <Link href="/shop" className={onDarkLink}>
              Browse the shop
            </Link>
            <Link href="/delivery" className={onDarkLink}>
              Delivery areas and fees
            </Link>
          </div>
        </Reveal>
        <Reveal className="lg:col-span-8">
          <dl className="rounded-2xl border border-line-on-dark px-5 py-2 sm:px-7">
            {rows.map((r) => (
              <div
                key={r.label}
                className="flex flex-col gap-0.5 border-b border-dashed border-line-on-dark py-3.5 last:border-b-0 sm:flex-row sm:items-baseline sm:gap-3"
              >
                <dt className="shrink-0 text-small text-on-oxblood-muted">{r.label}</dt>
                <span
                  aria-hidden
                  className="hidden flex-1 -translate-y-0.75 border-b border-dotted border-line-on-dark sm:block"
                />
                <dd className="font-display text-lead font-semibold sm:text-right">{r.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  )
}
