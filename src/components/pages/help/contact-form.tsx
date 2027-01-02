'use client'

import { useActionState } from 'react'
import { Alert } from '@/components/ui/alert'
import { Field, Input, Select, Textarea, describedBy } from '@/components/ui/field'
import { sendContactMessage, type ContactState } from '@/app/(site)/contact/actions'
import { FormDone } from './form-done'
import { SubmitButton } from './submit-button'

/** The contact form (kept from the old page: zod, bot trap, flood limit, saved messages). */
export function ContactForm() {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendContactMessage, {
    status: 'idle',
  })

  if (state.status === 'sent') {
    return (
      <FormDone title="Message received">
        {state.preview
          ? 'This is a preview, so the message wasn’t sent. Once the site is live, we reply within one working day.'
          : 'We reply within one working day, usually sooner.'}
      </FormDone>
    )
  }

  const errors = state.status === 'error' ? state.errors : {}
  const values = state.status === 'error' ? state.values : {}

  return (
    <form action={action} noValidate className="relative grid gap-4 sm:grid-cols-2 sm:gap-5">
      {errors.form && (
        <div className="sm:col-span-2">
          <Alert tone="danger" title="Not sent">
            {errors.form}
          </Alert>
        </div>
      )}
      {/* A trap for bots: hidden from people and screen readers, never filled by a person. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="website">Leave this empty</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <Field id="name" label="Your name" error={errors.name}>
        <Input
          {...describedBy('name', errors.name)}
          name="name"
          autoComplete="name"
          defaultValue={values.name}
          required
        />
      </Field>
      <Field id="email" label="Your email" error={errors.email}>
        <Input
          {...describedBy('email', errors.email)}
          name="email"
          type="email"
          autoComplete="email"
          defaultValue={values.email}
          required
        />
      </Field>
      <Field id="topic" label="What is it about?" error={errors.topic}>
        <Select
          {...describedBy('topic', errors.topic)}
          name="topic"
          defaultValue={values.topic ?? 'order'}
        >
          <option value="order">An order I placed</option>
          <option value="delivery">Delivery to my area</option>
          <option value="payment">Paying</option>
          <option value="other">Something else</option>
        </Select>
      </Field>
      <Field
        id="orderNo"
        label="Order number"
        optional
        error={errors.orderNo}
        help="It starts with SE-"
      >
        <Input
          {...describedBy('orderNo', errors.orderNo)}
          name="orderNo"
          placeholder="SE-10428"
          defaultValue={values.orderNo}
        />
      </Field>
      <Field id="message" label="Your message" error={errors.message} className="sm:col-span-2">
        <Textarea
          {...describedBy('message', errors.message)}
          name="message"
          rows={5}
          defaultValue={values.message}
          required
        />
      </Field>
      <div className="sm:col-span-2">
        <SubmitButton pending={pending}>Send message</SubmitButton>
      </div>
    </form>
  )
}
