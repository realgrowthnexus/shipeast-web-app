import { ArrowRight, MapPin, PackageSearch, Repeat2, RotateCcw } from 'lucide-react'
import Link from 'next/link'
import { Reveal } from '@/components/motion/reveal'
import { actionLink, arrow, card, iconDisc } from '@/components/ui/kit'
import { PageSection } from '@/components/ui/page-section'
import { cn } from '@/lib/cn'

const answers = [
  {
    href: '/track',
    icon: PackageSearch,
    title: 'Track an order',
    body: 'Each step, the receipt and the door photo',
  },
  {
    href: '/delivery',
    icon: MapPin,
    title: 'Delivery areas and fees',
    body: 'Every community in St. Thomas and Kingston',
  },
  {
    href: '/faq#substitutions',
    icon: Repeat2,
    title: 'Out-of-stock items',
    body: 'We ask you first, or swap or refund',
  },
  {
    href: '/faq#refunds',
    icon: RotateCcw,
    title: 'Cancelling and refunds',
    body: 'When you can cancel, and how refunds work',
  },
]

/** The four things people most often write in about, as link cards. */
export function QuickAnswers() {
  return (
    <PageSection
      id="quick-answers"
      title="You might find it here first"
      sub="The answers people write in for most."
      action={
        <Link href="/faq" className={actionLink}>
          <span className="sm:hidden">
            All<span className="sr-only"> questions</span>
          </span>
          <span className="hidden sm:inline">All questions</span>
          <ArrowRight className={arrow} aria-hidden />
        </Link>
      }
    >
      <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        {answers.map(({ href, icon: Icon, title, body }, i) => (
          <Reveal as="li" key={href} delay={i * 0.08}>
            <Link
              href={href}
              className={cn(
                card,
                'group flex h-full card-rise items-start gap-4 p-5 hover:border-line-hover',
              )}
            >
              <span className={iconDisc}>
                <Icon aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-body font-semibold text-ink transition-colors duration-200 group-hover:text-crimson">
                  {title}
                </span>
                <span className="mt-0.5 block text-small text-ink-muted">{body}</span>
              </span>
            </Link>
          </Reveal>
        ))}
      </ul>
    </PageSection>
  )
}
