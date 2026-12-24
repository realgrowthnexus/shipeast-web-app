import type { Metadata } from 'next'
import { AdminPageHead, PreviewNote } from '@/components/admin/page-head'
import { type PriceRow, PricesGrid } from '@/components/admin/prices-grid'
import { requireAdmin } from '@/lib/admin/guard'
import { daysSince, shelfJmd } from '@/lib/admin/pricing'
import { listAdminProducts } from '@/lib/admin/store'
import { loadSettings } from '@/lib/data/source'
import { STORES } from '@/lib/stores'
import { publicImageUrl } from '@/lib/supabase/admin'

export const metadata: Metadata = { title: 'Prices and stock' }

export default async function AdminPrices() {
  const admin = await requireAdmin()
  const [products, settings] = await Promise.all([listAdminProducts(), loadSettings()])
  const rows: PriceRow[] = products.map((p) => ({
    id: p.id,
    name: p.name,
    size: p.size,
    department: p.categoryName,
    store: STORES[p.store].name,
    image: publicImageUrl('products', p.imagePath),
    jmd: shelfJmd(p, settings.jmdPerUsd),
    usdCents: p.priceCents,
    status: p.status,
    checkedDays: daysSince(p.priceCheckedAt),
  }))
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 p-4 sm:p-8">
      <AdminPageHead
        title="Prices and stock"
        lead="Type the shelf price in Jamaican dollars. The shop charges the US dollar price beside it, worked out from your exchange rate and markup. Tick “checked” when you saw the price at the store today."
      />
      {admin.preview && <PreviewNote />}
      <PricesGrid
        rows={rows}
        rules={{ jmdPerUsd: settings.jmdPerUsd, markupPercent: settings.markupPercent }}
      />
    </div>
  )
}
