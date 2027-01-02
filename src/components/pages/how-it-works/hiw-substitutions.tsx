import { Ban, MessageCircleQuestion, Replace, type LucideIcon } from 'lucide-react'
import { Stagger, StaggerItem } from '@/components/motion/reveal'
import { OutcomeTag } from '@/components/order/item-outcome'
import { iconDisc } from '@/components/ui/kit'
import { PageSection } from '@/components/ui/page-section'
import { cn } from '@/lib/cn'
import { SUBSTITUTION_RULES } from '@/lib/substitution'
import type { SubstitutionRule } from '@/lib/types'

const ruleIcons: Record<SubstitutionRule, LucideIcon> = {
  allow_similar: Replace,
  ask_first: MessageCircleQuestion,
  leave_out: Ban,
}

/** The tags the tracker later shows for each rule. */
const outcomes: Record<SubstitutionRule, ('substituted' | 'missing')[]> = {
  allow_similar: ['substituted'],
  ask_first: ['substituted', 'missing'],
  leave_out: ['missing'],
}

/** Checkout picks this rule for you (product v2). */
const DEFAULT_RULE: SubstitutionRule = 'ask_first'

/**
 * Out of stock (PLAN-B §1 row 4): the three rules side by side. They are alternatives, so they
 * are not numbered; the one checkout picks for you wears a "Default" chip and a crimson edge.
 */
export function HiwSubstitutions() {
  return (
    <PageSection
      id="subs"
      title="If a shelf is empty, you decide"
      sub="Pick one rule at checkout for the whole order. Ask me first is already picked for you."
    >
      <Stagger className="grid gap-3 sm:gap-4 md:grid-cols-3">
        {SUBSTITUTION_RULES.map((rule) => {
          const Icon = ruleIcons[rule.value]
          const isDefault = rule.value === DEFAULT_RULE
          return (
            <StaggerItem
              key={rule.value}
              className={cn(
                'flex flex-col rounded-xl border bg-surface p-5 sm:p-6',
                isDefault ? 'border-crimson' : 'border-line',
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <span className={iconDisc}>
                  <Icon aria-hidden />
                </span>
                {isDefault && (
                  <span className="rounded-full bg-surface-selected px-3 py-1 text-xs font-semibold text-crimson-deep">
                    Default
                  </span>
                )}
              </div>
              <h3 className="mt-4 text-body font-semibold text-ink">{rule.title}</h3>
              <p className="mt-1 text-small text-ink-body">{rule.body}</p>
              <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-line pt-4">
                <span className="text-xs font-semibold text-ink-muted">You see</span>
                {outcomes[rule.value].map((tag, i) => (
                  <span key={tag} className="flex items-center gap-x-3">
                    {i > 0 && <span className="text-xs text-ink-muted">or</span>}
                    <OutcomeTag outcome={tag} />
                  </span>
                ))}
              </div>
            </StaggerItem>
          )
        })}
      </Stagger>
    </PageSection>
  )
}
