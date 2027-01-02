import { Check, X } from 'lucide-react'
import { Reveal, Stagger, StaggerItem } from '@/components/motion/reveal'
import { card } from '@/components/ui/kit'
import { cn } from '@/lib/cn'

/**
 * Our story (PLAN-B §4 row 2): an editorial split. The short story on the left; on the right
 * what we do and what we never do, as two white cards, since the fears ruled out (cash going
 * astray, barrels, surprise swaps) matter as much as the promises.
 */
export function AboutStory({ parishList }: { parishList: string }) {
  const lists = [
    {
      title: 'What we do',
      tone: 'do' as const,
      items: [
        'Buy the items you chose, at a local store',
        'Photograph the till receipt',
        'Deliver to the door, with a photo there',
        'Follow your rule if an item is out of stock',
      ],
    },
    {
      title: 'What we never do',
      tone: 'dont' as const,
      items: [
        'Ship anything: no barrels, customs or freight',
        'Send cash: your money buys your list',
        'Ask your family for an app or a payment',
        parishList ? `Promise places beyond ${parishList}` : 'Promise places we can’t reach',
      ],
    },
  ]
  return (
    <section
      id="story"
      aria-labelledby="story-title"
      className="mx-auto w-full max-w-wide gutter pt-12 md:pt-16"
    >
      <div className="grid gap-6 lg:grid-cols-12 lg:gap-12">
        <Reveal y={0} className="lg:col-span-5">
          <h2 id="story-title" className="font-display text-title font-semibold text-balance">
            Errands are what we do
          </h2>
          <div className="mt-3 max-w-prose space-y-3 text-body text-ink-body">
            <p>
              ShipEast is a courier and bearer service in Morant Bay, St. Thomas. Picking up,
              dropping off and running errands for people who can&rsquo;t be there is our everyday
              work.
            </p>
            <p>
              Shop &amp; Send puts that online. You fill the basket and pay in US dollars; we do the
              shopping and the delivery. Only the money crosses the border.
            </p>
          </div>
        </Reveal>
        <Stagger className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:col-span-7">
          {lists.map((list) => {
            const Icon = list.tone === 'do' ? Check : X
            return (
              <StaggerItem key={list.title} className={`${card} p-5 sm:p-6`}>
                <h3 className="text-body font-semibold text-ink">{list.title}</h3>
                <ul className="mt-3 divide-y divide-line">
                  {list.items.map((item) => (
                    <li key={item} className="flex gap-3 py-2.5 text-small text-ink-body">
                      <span
                        className={cn(
                          'mt-0.5 grid size-5 shrink-0 place-items-center rounded-full',
                          list.tone === 'do'
                            ? 'bg-surface-muted text-crimson'
                            : 'bg-surface-muted text-ink-muted',
                        )}
                      >
                        <Icon className="size-3" aria-hidden />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </StaggerItem>
            )
          })}
        </Stagger>
      </div>
    </section>
  )
}
