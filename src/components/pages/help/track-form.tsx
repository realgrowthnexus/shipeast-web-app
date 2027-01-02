'use client'

import { useActionState } from 'react'
import { Alert } from '@/components/ui/alert'
import { describedBy, Field, Input } from '@/components/ui/field'
import { findOrder, type TrackState } from '@/app/(site)/track/actions'
import { SubmitButton } from './submit-button'

/** Order number and the email it was placed with: the email keeps an order private. */
export function TrackForm() {
  const [state, action, pending] = useActionState<TrackState, FormData>(findOrder, {
    status: 'idle',
  })
  const errors = state.status === 'error' ? state.errors : {}
  const values = state.status === 'error' ? state.values : {}
  return (
    <form
      action={action}
      noValidate
      className="grid gap-4 text-left md:grid-cols-[1fr_1.3fr_auto] md:items-start"
    >
      {errors.form && (
        <div className="md:col-span-3">
          <Alert tone="danger" title={errors.form} />
        </div>
      )}
      <Field id="orderNo" label="Order number" help="It starts with SE-" error={errors.orderNo}>
        <Input
          {...describedBy('orderNo', errors.orderNo)}
          name="orderNo"
          placeholder="SE-10428"
          autoCapitalize="characters"
          defaultValue={values.orderNo}
          required
        />
      </Field>
      <Field id="email" label="Email you ordered with" error={errors.email}>
        <Input
          {...describedBy('email', errors.email)}
          name="email"
          type="email"
          autoComplete="email"
          defaultValue={values.email}
          required
        />
      </Field>
      <SubmitButton pending={pending} className="md:mt-[1.625rem]">
        Find my order
      </SubmitButton>
    </form>
  )
}
