import { Mail, Wrench } from 'lucide-react'
import type { Metadata } from 'next'
import { WhatsAppLogo } from '@/components/brand/whatsapp-logo'
import { btn, iconDisc } from '@/components/ui/kit'
import { HeroFrame, PageEnd } from '@/components/ui/page-section'
import { cn } from '@/lib/cn'
import { getSettings } from '@/lib/data/site'
import { formatJamaicanPhone } from '@/lib/format'
import { site } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Back soon',
  robots: { index: false },
}

/**
 * Shown while maintenance mode is on (switched in admin settings, enforced by the proxy). A
 * white centred statement (docs/pages-v4/PLAN-C-content.md §1.10) with the two ways to reach us.
 */
export default async function MaintenancePage() {
  const { whatsapp, email } = await getSettings()
  const wa = whatsapp.replace(/\D/g, '')
  const mail = email || site.email
  return (
    <>
      <HeroFrame tone="surface" className="lg:min-h-[24rem]">
        <div className="mx-auto flex max-w-2xl animate-rise flex-col items-center px-5 py-12 text-center motion-reduce:animate-none sm:px-10 md:py-16">
          <span className={cn(iconDisc, 'size-12')}>
            <Wrench aria-hidden />
          </span>
          <h1
            id="page-h1"
            className="mt-4 font-display text-h1 font-semibold text-balance text-ink"
          >
            We’ll be back soon
          </h1>
          <p className="mt-2 max-w-lg text-body text-ink-body">
            We’re making a few changes to the site. Orders already placed are still being shopped
            and delivered as normal.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            {wa && (
              <a
                href={`https://wa.me/${wa}`}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(btn.primary, btn.lg)}
              >
                <WhatsAppLogo className="size-icon" />
                WhatsApp {formatJamaicanPhone(whatsapp) ?? whatsapp}
              </a>
            )}
            <a href={`mailto:${mail}`} className={cn(wa ? btn.outline : btn.primary, btn.lg)}>
              <Mail className="size-icon" aria-hidden />
              {mail}
            </a>
          </div>
        </div>
      </HeroFrame>
      <PageEnd />
    </>
  )
}
