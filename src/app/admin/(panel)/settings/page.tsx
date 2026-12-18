import type { Metadata } from 'next'
import { AdminPageHead, PreviewNote } from '@/components/admin/page-head'
import { PricingForm } from '@/components/admin/pricing-form'
import { requireAdmin } from '@/lib/admin/guard'
import { listAdminProducts } from '@/lib/admin/store'
import { loadSettings } from '@/lib/data/source'

export const metadata: Metadata = { title: 'Exchange rate and markup' }

export default async function AdminSettings() {
  const admin = await requireAdmin()
  const [settings, products] = await Promise.all([loadSettings(), listAdminProducts()])
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 p-4 sm:p-8">
      <AdminPageHead
        title="Exchange rate and markup"
        lead="Every US dollar price in the shop comes from the J$ shelf price, this markup and this rate."
      />
      {admin.preview && <PreviewNote />}
      <section className="rounded-lg border border-line bg-surface p-card-lg">
        <PricingForm
          jmdPerUsd={settings.jmdPerUsd}
          markupPercent={settings.markupPercent}
          repriceable={products.filter((p) => p.priceJmd != null).length}
        />
      </section>
    </div>
  )
}
