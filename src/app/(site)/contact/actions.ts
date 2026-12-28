'use server'

import { z } from 'zod'
import { saveContactMessage } from '@/lib/contact/store'
import { isDemoMode } from '@/lib/env'

const schema = z.object({
  name: z.string().trim().min(2, 'Enter your name.').max(100),
  email: z.email('Enter an email address like name@example.com.'),
  topic: z.enum(['order', 'delivery', 'payment', 'other'], 'Choose what your message is about.'),
  orderNo: z
    .string()
    .trim()
    .max(20)
    .regex(/^(SE-\d{5,})?$/i, 'Order numbers look like SE-10428.')
    .optional(),
  message: z.string().trim().min(10, 'Tell us a little more, at least 10 characters.').max(4000),
})

export type ContactState =
  | { status: 'idle' }
  | {
      status: 'error'
      errors: Partial<Record<keyof z.infer<typeof schema> | 'form', string>>
      values: Record<string, string>
    }
  | { status: 'sent'; preview: boolean }

export async function sendContactMessage(
  _prev: ContactState,
  form: FormData,
): Promise<ContactState> {
  const values = Object.fromEntries(
    ['name', 'email', 'topic', 'orderNo', 'message'].map((k) => [k, String(form.get(k) ?? '')]),
  )
  const parsed = schema.safeParse({ ...values, orderNo: values.orderNo || undefined })
  if (!parsed.success) {
    const errors: Record<string, string> = {}
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0])
      errors[key] ??= issue.message
    }
    return { status: 'error', errors, values }
  }

  // A field people never see: only bots fill it. They get the usual answer and nothing is kept.
  if (String(form.get('website') ?? '') !== '') return { status: 'sent', preview: false }
  if (isDemoMode()) return { status: 'sent', preview: true }

  try {
    const result = await saveContactMessage(parsed.data)
    if (result === 'too_many') {
      return {
        status: 'error',
        errors: {
          form: 'We’ve had a lot of messages from you in the last few minutes. Wait ten minutes, or message us on WhatsApp.',
        },
        values,
      }
    }
  } catch {
    return {
      status: 'error',
      errors: {
        form: 'Your message didn’t go through. Try again in a minute, or message us on WhatsApp.',
      },
      values,
    }
  }
  return { status: 'sent', preview: false }
}
