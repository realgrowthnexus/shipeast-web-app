import { Gift, MapPin, Phone } from 'lucide-react'
import { Reveal } from '@/components/motion/reveal'
import { SmsPreview } from '@/components/order/sms-preview'
import { StockPhoto } from '@/components/site/stock-photo'
import { iconDisc } from '@/components/ui/kit'
import { exampleTexts } from './example-texts'

const tips = [
  { icon: Phone, text: 'A number they answer: the driver calls when close.' },
  { icon: MapPin, text: 'A landmark, like “blue gate opposite the church”.' },
  { icon: Gift, text: 'A gift note, if you like. We hand it over with the bags.' },
]

/**
 * Your family installs nothing (PLAN-B §1 row 5): one white card, like the home delivery card.
 * The two WhatsApp messages they get and three tips on the left, the family at home on the right.
 */
export function HiwFamily() {
  return (
    <section
      id="family"
      aria-labelledby="family-title"
      className="mx-auto w-full max-w-wide scroll-mt-header gutter pt-12 md:pt-16"
    >
      <Reveal
        y={0}
        className="grid overflow-hidden rounded-2xl border border-line bg-surface lg:grid-cols-12"
      >
        <div className="p-5 sm:p-8 lg:col-span-7 lg:p-12">
          <h2 id="family-title" className="font-display text-title font-semibold text-balance">
            Your family installs nothing
          </h2>
          <p className="mt-1 max-w-md text-small text-ink-muted">
            No account and no app. A WhatsApp message when the driver sets off, and one when it is
            delivered. No WhatsApp? The driver calls.
          </p>
          <div className="mt-6 grid gap-6 md:grid-cols-2 md:items-start">
            <div>
              <SmsPreview
                className="border border-line bg-page"
                messages={exampleTexts}
                label="Examples of the two WhatsApp messages your family gets"
              />
              <p className="mt-2 text-xs text-ink-muted">
                Examples. The real messages use your names.
              </p>
            </div>
            <ul className="space-y-4">
              {tips.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-3 text-small text-ink-body">
                  <span className={iconDisc}>
                    <Icon aria-hidden />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <StockPhoto
          name="hiwFamilyDoor"
          sizes="(min-width: 1024px) 500px, 100vw"
          className="photo-loading aspect-[16/10] rounded-none lg:col-span-5 lg:aspect-auto lg:h-full"
        />
      </Reveal>
    </section>
  )
}
