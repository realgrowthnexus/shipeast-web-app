import { Camera, Clock, type LucideIcon, MapPin, MessageCircleQuestion } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { formatClockTime, formatJmd, formatUsd, usdCentsToJmd } from '@/lib/format'
import { joinParishes } from '@/lib/home'
import { SUBSTITUTION_RULES } from '@/lib/substitution'
import type { Product } from '@/lib/types'
import { BUY_CONTROL_ATTR } from './dock-target'
import { iconDisc } from '@/components/ui/kit'

const askFirst = SUBSTITUTION_RULES.find((r) => r.value === 'ask_first')

/**
 * The buy box (docs/pages-v4/PLAN-A-shop.md §4): a white card, sticky beside the stage. The
 * aisle chip, the name, the size, the price group, the basket control (streamed in by the page),
 * then the answers a sender needs before adding, each beside a grey icon disc: sold out, when,
 * the proof photos, where.
 */
export function BuyBox({
  product,
  aisle,
  unitPrice,
  jmdPerUsd,
  taxPercent,
  cutoff,
  parishes,
  control,
}: {
  product: Product
  /** The aisle (or, without one, the department) and its shop link. */
  aisle: { name: string; href: string } | null
  unitPrice: string | null
  jmdPerUsd: number
  /** GCT added to the items at checkout; 0 hides the line. */
  taxPercent: number
  /** Earliest same-day cut-off, `HH:MM`, or null when no zone is open. */
  cutoff: string | null
  parishes: string[]
  control: ReactNode
}) {
  const facts: { icon: LucideIcon; title?: string; text: string }[] = [
    {
      icon: MessageCircleQuestion,
      title: 'Sold out on the day? We ask you first.',
      text: `${askFirst?.body ?? ''} You can change this at checkout.`,
    },
    {
      icon: Clock,
      text: cutoff
        ? `Same-day delivery when you order by ${formatClockTime(cutoff)} Jamaica time. Delivery times are estimates.`
        : 'Delivery is paused for now. Check back soon.',
    },
    {
      icon: Camera,
      text: 'You get a photo of the till receipt, and one at the door.',
    },
    ...(parishes.length > 0
      ? [{ icon: MapPin, text: `We deliver in ${joinParishes(parishes)} only.` }]
      : []),
  ]
  return (
    <div className="mt-4 flex flex-col rounded-xl border border-line bg-surface p-5 sm:p-7 lg:sticky lg:top-[calc(var(--header-height)+1.5rem)] lg:mt-0 lg:self-start">
      {aisle && (
        <Link
          href={aisle.href}
          className="-my-2 inline-flex self-start py-2 text-xs font-semibold text-ink [&>span]:transition-colors [&>span]:duration-200 hover:[&>span]:border-crimson hover:[&>span]:text-crimson"
        >
          <span className="inline-flex h-8 items-center rounded-full border border-line bg-surface px-3">
            {aisle.name}
          </span>
        </Link>
      )}
      <h1 className="mt-3 animate-rise font-display text-h2 font-semibold text-balance text-ink motion-reduce:animate-none">
        {product.name}
      </h1>
      {product.size && <p className="mt-1 text-small text-ink-muted">{product.size}</p>}

      <div className="mt-5 flex animate-rise flex-wrap items-baseline gap-x-3 gap-y-0.5 [animation-delay:60ms] motion-reduce:animate-none">
        <p className="font-display text-title font-semibold text-ink tabular-nums">
          {formatUsd(product.priceCents)}
        </p>
        <p className="text-small font-medium text-ink-muted tabular-nums">
          about {formatJmd(usdCentsToJmd(product.priceCents, jmdPerUsd))}
        </p>
        {unitPrice && <p className="w-full text-small text-ink-body tabular-nums">{unitPrice}</p>}
        <p className="mt-1 w-full text-xs text-ink-muted">
          You pay in US dollars. J$ is a guide at {formatJmd(jmdPerUsd)} to {formatUsd(100)}.
          {taxPercent > 0 && ` Prices are before ${taxPercent}% GCT, added at checkout.`}
        </p>
      </div>

      <div
        {...{ [BUY_CONTROL_ATTR]: '' }}
        className="mt-5 animate-rise [animation-delay:120ms] motion-reduce:animate-none"
      >
        {control}
      </div>

      <ul role="list" className="mt-6 flex flex-col gap-4 border-t border-line pt-6">
        {facts.map(({ icon: Icon, title, text }) => (
          <li key={text} className="flex items-start gap-3">
            <span className={iconDisc}>
              <Icon aria-hidden />
            </span>
            <p className="text-small text-ink-body">
              {title && <span className="block font-semibold text-ink">{title}</span>}
              {text}
            </p>
          </li>
        ))}
      </ul>
    </div>
  )
}
