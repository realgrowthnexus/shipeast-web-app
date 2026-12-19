import type { Metadata } from 'next'
import { AdminPageHead, PreviewNote } from '@/components/admin/page-head'
import { ZoneForm } from '@/components/admin/zone-form'
import { requireAdmin } from '@/lib/admin/guard'
import { listAdminZones } from '@/lib/admin/store'
import { loadSettings } from '@/lib/data/source'

export const metadata: Metadata = { title: 'Delivery zones' }

export default async function AdminZones() {
  const admin = await requireAdmin()
  const [zones, settings] = await Promise.all([listAdminZones(), loadSettings()])
  const rate = settings.jmdPerUsd
  const active = zones.filter((z) => z.active)
  const later = zones.filter((z) => !z.active)
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5 p-4 sm:p-8">
      <AdminPageHead
        title="Delivery zones"
        lead="Switch a parish on when you have a driver there. Fees are per order, for the whole parish or by community. Orders paid before the cut-off (Jamaica time) are delivered the same day."
      />
      {admin.preview && <PreviewNote />}
      <section aria-label="Delivering now" className="flex flex-col gap-4">
        {active.map((z) => (
          <ZoneForm key={z.id} zone={z} jmdPerUsd={rate} />
        ))}
      </section>
      {later.length > 0 && (
        <details className="group rounded-lg border border-line bg-surface">
          <summary className="flex min-h-control cursor-pointer items-center px-4 text-small font-semibold text-ink">
            Parishes not delivering yet ({later.length})
          </summary>
          <div className="flex flex-col gap-4 border-t border-line p-card">
            {later.map((z) => (
              <ZoneForm key={z.id} zone={z} jmdPerUsd={rate} />
            ))}
          </div>
        </details>
      )}
    </div>
  )
}
