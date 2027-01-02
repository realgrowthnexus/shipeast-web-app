import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { Reveal } from '@/components/motion/reveal'
import { actionLink, arrow } from '@/components/ui/kit'
import type { Faq } from '@/lib/types'
import { FaqList } from './faq-list'

/**
 * A guide page's own questions (PLAN-B §2 row 6): the title and a way to all the answers on the
 * left, the same gliding accordion as the home page in a white card on the right.
 */
export function GuideQuestions({
  id,
  title,
  sub,
  faqs,
  allHref = '/faq',
}: {
  id: string
  title: string
  sub?: string
  faqs: Pick<Faq, 'id' | 'question' | 'answer'>[]
  allHref?: string
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="mx-auto w-full max-w-wide scroll-mt-header gutter pt-12 md:pt-16"
    >
      <div className="grid gap-6 lg:grid-cols-12 lg:gap-12">
        <Reveal y={0} className="lg:col-span-4">
          <h2 id={`${id}-title`} className="font-display text-title font-semibold text-balance">
            {title}
          </h2>
          {sub && <p className="mt-1 text-small text-ink-muted">{sub}</p>}
          <Link href={allHref} className={`${actionLink} mt-3`}>
            All questions and answers
            <ArrowRight className={arrow} aria-hidden />
          </Link>
        </Reveal>
        <div className="lg:col-span-8">
          <FaqList faqs={faqs} />
        </div>
      </div>
    </section>
  )
}
