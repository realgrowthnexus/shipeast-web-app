import { FaqAccordion } from '@/components/ui/faq-accordion'
import type { Faq } from '@/lib/types'

/**
 * Questions as the same gliding accordion the home page uses (polish v1, January 1, 2027): the
 * answer's height animates open and shut, so the rows below move instead of jumping. Every
 * answer stays in the HTML for search engines; all start closed.
 */
export function FaqList({ faqs }: { faqs: Pick<Faq, 'id' | 'question' | 'answer'>[] }) {
  return (
    <FaqAccordion
      defaultOpen={null}
      items={faqs.map((f) => ({
        id: f.id,
        title: f.question,
        body: <p className="max-w-2xl">{f.answer}</p>,
      }))}
    />
  )
}
