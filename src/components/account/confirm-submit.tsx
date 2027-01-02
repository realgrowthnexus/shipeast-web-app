'use client'

import { useState, type ReactNode } from 'react'
import { KitButton } from '@/components/account/kit-button'

/**
 * A destructive button that asks once more before it submits its form, without a pop-up:
 * the first press swaps it for "Yes, delete" and "Keep it".
 */
export function ConfirmSubmit({
  label,
  confirmLabel,
  question,
  icon,
}: {
  label: string
  confirmLabel: string
  question: string
  icon?: ReactNode
}) {
  const [asking, setAsking] = useState(false)
  if (!asking) {
    return (
      <KitButton
        type="button"
        variant="quiet"
        className="text-danger hover:text-danger"
        onClick={() => setAsking(true)}
      >
        {icon}
        {label}
      </KitButton>
    )
  }
  return (
    <div role="group" aria-label={question} className="flex flex-wrap items-center gap-3">
      <p className="text-small font-semibold text-ink">{question}</p>
      <KitButton type="submit" variant="danger" autoFocus>
        {confirmLabel}
      </KitButton>
      <KitButton type="button" variant="quiet" onClick={() => setAsking(false)}>
        Keep it
      </KitButton>
    </div>
  )
}
