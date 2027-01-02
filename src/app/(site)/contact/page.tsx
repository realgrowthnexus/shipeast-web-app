import type { Metadata } from 'next'
import { HelpChannels } from '@/components/pages/help/channels'
import { ContactForm } from '@/components/pages/help/contact-form'
import { QuickAnswers } from '@/components/pages/help/quick-answers'
import { PageBreadcrumb } from '@/components/sections/page-breadcrumb'
import { HeroFrame, PageEnd } from '@/components/ui/page-section'
import { getSettings } from '@/lib/data/site'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  title: 'Contact ShipEast by WhatsApp, Email or Phone',
  path: '/contact',
  description:
    'Talk to a person at ShipEast about an order, a delivery or a payment. WhatsApp, email or phone; we are in St. Thomas, Jamaica and answer during business hours.',
})

/**
 * Contact (pages v4, docs/pages-v4/PLAN-C-content.md §1.3): one crimson stage with the three
 * ways to reach a person on the left and the form on a white card on the right, then the four
 * answers people most often write in for.
 */
export default async function ContactPage() {
  const settings = await getSettings()
  return (
    <>
      <PageBreadcrumb items={[{ label: 'Contact us' }]} />
      <HeroFrame className="grid gap-6 p-5 sm:p-8 lg:grid-cols-12 lg:gap-10 lg:p-10">
        <div className="flex flex-col lg:col-span-5 lg:py-2">
          <div className="animate-rise motion-reduce:animate-none">
            <h1
              id="page-h1"
              className="max-w-[18ch] font-display text-h1 font-semibold text-balance"
            >
              Talk to a person
            </h1>
            <p className="mt-2 max-w-md text-body text-on-crimson-muted">
              About an order, delivery to your area or paying. WhatsApp is quickest.
            </p>
          </div>
          <HelpChannels
            whatsapp={settings.whatsapp}
            phone={settings.phone}
            email={settings.email || undefined}
          />
        </div>
        <div
          className="animate-settle rounded-xl bg-surface p-5 text-ink shadow-lift motion-reduce:animate-none sm:p-7 lg:col-span-7"
          style={{ animationDelay: '140ms' }}
        >
          <h2 className="font-display text-title font-semibold">Send us a message</h2>
          <p className="mt-1 mb-6 text-small text-ink-muted">
            If it’s about an order, add the order number so we can find it quickly.
          </p>
          <ContactForm />
        </div>
      </HeroFrame>
      <QuickAnswers />
      <PageEnd />
    </>
  )
}
