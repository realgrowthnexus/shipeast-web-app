'use client'

import { useActionState } from 'react'
import { Button } from '@/components/ui/button'
import { describedBy, Field, Input } from '@/components/ui/field'
import { adminSignIn } from '@/lib/admin/actions'

export function SignInForm({ preview }: { preview: boolean }) {
  const [state, action, pending] = useActionState(adminSignIn, null)
  const e = state?.errors ?? {}
  return (
    <form action={action} className="mt-6 flex flex-col gap-4" noValidate>
      {state && !state.ok && !state.errors && (
        <p role="alert" className="rounded-md bg-danger-tint px-3 py-2 text-small text-danger">
          {state.message}
        </p>
      )}
      <Field id="email" label="Email" error={e.email}>
        <Input
          {...describedBy('email', e.email)}
          name="email"
          type="email"
          autoComplete="email"
          required
        />
      </Field>
      <Field id="password" label="Password" error={e.password}>
        <Input
          {...describedBy('password', e.password)}
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </Field>
      <Button type="submit" block disabled={pending}>
        {pending ? 'Signing in…' : 'Sign in'}
      </Button>
      {preview && (
        <p className="text-xs text-ink-muted">
          Preview site: any email and password open the panel.
        </p>
      )}
    </form>
  )
}
