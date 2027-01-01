'use client'

import { Camera, Check, PackageX, Repeat } from 'lucide-react'
import { type FormEvent, useActionState, useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Checkbox, describedBy, Field, Input, Select, Textarea } from '@/components/ui/field'
import type { ActionResult } from '@/lib/admin/actions'
import {
  assignDriverAction,
  cancelOrderAction,
  confirmTransferAction,
  failDeliveryAction,
  markDeliveredAction,
  markItemAction,
  markRefundedAction,
  markShoppedAction,
  moveOrderAction,
  retryDeliveryAction,
} from '@/lib/admin/order-actions'
import type { SimpleMove } from '@/lib/admin/order-flow'
import { cn } from '@/lib/cn'

/**
 * The forms on an admin order page. Each posts to its own server action, shows its result
 * right under the button, and the page re-reads the order after a change.
 */

type Action = (prev: ActionResult | null, form: FormData) => Promise<ActionResult>

function Result({ state }: { state: ActionResult | null }) {
  if (!state) return null
  return (
    <p
      role={state.ok ? 'status' : 'alert'}
      className={cn('text-small font-medium', state.ok ? 'text-ok' : 'text-danger')}
    >
      {state.message}
    </p>
  )
}

function Hidden({ orderNo }: { orderNo: string }) {
  return <input type="hidden" name="orderNo" value={orderNo} />
}

/** One-button step: confirm, start shopping, set off, close. */
export function MoveButton({
  orderNo,
  to,
  label,
}: {
  orderNo: string
  to: SimpleMove
  label: string
}) {
  const [state, action, pending] = useActionState(moveOrderAction, null)
  return (
    <form action={action} className="flex flex-col items-start gap-2">
      <Hidden orderNo={orderNo} />
      <input type="hidden" name="to" value={to} />
      <Button type="submit" loading={pending}>
        {label}
      </Button>
      <Result state={state} />
    </form>
  )
}

export function ConfirmTransferForm({ orderNo, total }: { orderNo: string; total: string }) {
  const [state, action, pending] = useActionState(confirmTransferAction, null)
  const e = state?.errors ?? {}
  return (
    <form action={action} noValidate className="grid gap-3 sm:grid-cols-2">
      <Hidden orderNo={orderNo} />
      <Field
        id="amount"
        label="Amount received (USD$)"
        help={`The order total is ${total}.`}
        error={e.amount}
      >
        <Input
          {...describedBy('amount', e.amount)}
          name="amount"
          inputMode="decimal"
          autoComplete="off"
        />
      </Field>
      <Field id="reference" label="Bank reference" optional>
        <Input id="reference" name="reference" autoComplete="off" maxLength={80} />
      </Field>
      <div className="flex flex-col items-start gap-2 sm:col-span-2">
        <Button type="submit" variant="primary" loading={pending}>
          Confirm transfer received
        </Button>
        <Result state={state} />
      </div>
    </form>
  )
}

export function AssignDriverForm({
  orderNo,
  drivers,
}: {
  orderNo: string
  drivers: { id: string; name: string }[]
}) {
  const [state, action, pending] = useActionState(assignDriverAction, null)
  return (
    <form action={action} noValidate className="flex flex-col gap-3">
      <Hidden orderNo={orderNo} />
      <div className="flex flex-wrap items-end gap-3">
        {drivers.length > 0 && (
          <Field id="driver" label="Driver" error={state?.errors?.driver} className="min-w-56">
            <Select id="driver" name="driver" defaultValue="me">
              <option value="me">I’ll shop and deliver it</option>
              {drivers.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </Select>
          </Field>
        )}
        {drivers.length === 0 && <input type="hidden" name="driver" value="me" />}
        <Button type="submit" variant="primary" loading={pending}>
          {drivers.length ? 'Assign' : 'I’ll shop and deliver it'}
        </Button>
      </div>
      <Result state={state} />
    </form>
  )
}

/** Downsizes a phone photo to a ~1600px JPEG so it uploads fast on mobile data. */
async function shrink(file: File): Promise<File> {
  try {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.82))
    return blob && blob.size < file.size
      ? new File([blob], 'photo.jpg', { type: 'image/jpeg' })
      : file
  } catch {
    return file // a format the browser can't draw (some HEIC): send it as it is
  }
}

/** A form with a photo: the photo is shrunk in the browser, then sent with the rest. */
function usePhotoForm(serverAction: Action) {
  const [state, action, pending] = useActionState(serverAction, null)
  const [preparing, setPreparing] = useState(false)
  const [, startTransition] = useTransition()
  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const photo = form.get('photo')
    if (photo instanceof File && photo.size > 0) {
      setPreparing(true)
      form.set('photo', await shrink(photo))
      setPreparing(false)
    }
    startTransition(() => action(form))
  }
  return { state, onSubmit, busy: pending || preparing }
}

function PhotoField({ label, error }: { label: string; error?: string }) {
  return (
    <Field id="photo" label={label} error={error}>
      <label
        htmlFor="photo"
        className="flex min-h-control cursor-pointer items-center gap-3 rounded-md border-control border-dashed border-line-strong px-4 py-3 text-small text-ink focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-signal hover:bg-surface-muted"
      >
        <Camera className="size-icon shrink-0" aria-hidden />
        <input
          {...describedBy('photo', error)}
          type="file"
          name="photo"
          accept="image/*"
          capture="environment"
          className="w-full text-small file:mr-3 file:rounded-sm file:border-0 file:bg-surface-muted file:px-3 file:py-1.5 file:font-semibold file:text-crimson-deep"
        />
      </label>
    </Field>
  )
}

export function ShoppedForm({ orderNo, pendingItems }: { orderNo: string; pendingItems: number }) {
  const { state, onSubmit, busy } = usePhotoForm(markShoppedAction)
  const e = state?.errors ?? {}
  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-3 sm:grid-cols-2">
      <Hidden orderNo={orderNo} />
      <PhotoField label="Till receipt photo" error={e.photo} />
      <Field id="receiptTotal" label="Receipt total (J$)" error={e.receiptTotal}>
        <Input
          {...describedBy('receiptTotal', e.receiptTotal)}
          name="receiptTotal"
          inputMode="decimal"
          autoComplete="off"
        />
      </Field>
      <div className="flex flex-col items-start gap-2 sm:col-span-2">
        {pendingItems > 0 && (
          <p className="text-small text-ink-muted">
            {pendingItems} {pendingItems === 1 ? 'item still needs' : 'items still need'} a tick
            below.
          </p>
        )}
        <Button type="submit" variant="primary" loading={busy}>
          Save receipt and finish shopping
        </Button>
        <Result state={state} />
      </div>
    </form>
  )
}

export function DeliveredForm({ orderNo }: { orderNo: string }) {
  const { state, onSubmit, busy } = usePhotoForm(markDeliveredAction)
  const e = state?.errors ?? {}
  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-3 sm:grid-cols-2">
      <Hidden orderNo={orderNo} />
      <PhotoField label="Photo at the door" error={e.photo} />
      <Field id="receiver" label="Who took it" error={e.receiver}>
        <Input
          {...describedBy('receiver', e.receiver)}
          name="receiver"
          autoComplete="off"
          maxLength={80}
        />
      </Field>
      <div className="flex flex-col items-start gap-2 sm:col-span-2">
        <Button type="submit" variant="primary" loading={busy}>
          Mark delivered
        </Button>
        <Result state={state} />
      </div>
    </form>
  )
}

/** Tick one item while shopping. */
export function ItemCheck({
  orderNo,
  itemId,
  outcome,
  note,
}: {
  orderNo: string
  itemId: string
  outcome: string
  note: string | null
}) {
  const [state, action, pending] = useActionState(markItemAction, null)
  const [swapping, setSwapping] = useState(outcome === 'substituted')
  const button = (value: string, label: string, Icon: typeof Check) => (
    <Button
      type="submit"
      name="outcome"
      value={value}
      size="sm"
      variant={outcome === value ? 'dark' : 'ghost'}
      aria-pressed={outcome === value}
      disabled={pending}
      className="border border-line"
    >
      <Icon aria-hidden />
      {label}
    </Button>
  )
  return (
    <form action={action} noValidate className="flex flex-col gap-2">
      <Hidden orderNo={orderNo} />
      <input type="hidden" name="itemId" value={itemId} />
      <div className="flex flex-wrap gap-2">
        {button('found', 'Got it', Check)}
        {button('missing', 'Not in stock', PackageX)}
        <Button
          type="button"
          size="sm"
          variant={outcome === 'substituted' ? 'dark' : 'ghost'}
          aria-pressed={outcome === 'substituted'}
          aria-expanded={swapping}
          onClick={() => setSwapping((v) => !v)}
          className="border border-line"
        >
          <Repeat aria-hidden />
          Bought instead
        </Button>
      </div>
      {swapping && (
        <div className="flex flex-wrap items-end gap-2">
          <Field
            id={`note-${itemId}`}
            label="What you bought instead"
            error={state?.errors?.note}
            className="min-w-56 flex-1"
          >
            <Input
              {...describedBy(`note-${itemId}`, state?.errors?.note)}
              name="note"
              defaultValue={note ?? ''}
              maxLength={200}
            />
          </Field>
          <Button
            type="submit"
            name="outcome"
            value="substituted"
            size="sm"
            variant="outline"
            disabled={pending}
          >
            Save swap
          </Button>
        </div>
      )}
      {state && !state.ok && <Result state={state} />}
    </form>
  )
}

export function FailDeliveryForm({ orderNo }: { orderNo: string }) {
  const [state, action, pending] = useActionState(failDeliveryAction, null)
  return (
    <form action={action} noValidate className="flex flex-col gap-3">
      <Hidden orderNo={orderNo} />
      <Field id="reason" label="What happened at the door" error={state?.errors?.reason}>
        <Textarea
          {...describedBy('reason', state?.errors?.reason)}
          name="reason"
          rows={2}
          maxLength={300}
        />
      </Field>
      <div className="flex flex-col items-start gap-2">
        <Button type="submit" variant="outline" size="sm" loading={pending}>
          Couldn’t deliver
        </Button>
        <Result state={state} />
      </div>
    </form>
  )
}

export function RetryDeliveryButton({ orderNo }: { orderNo: string }) {
  const [state, action, pending] = useActionState(retryDeliveryAction, null)
  return (
    <form action={action} className="flex flex-col items-start gap-2">
      <Hidden orderNo={orderNo} />
      <Button type="submit" variant="primary" loading={pending}>
        Try the delivery again
      </Button>
      <Result state={state} />
    </form>
  )
}

/** Cancel or refund: both need a deliberate tick before they go through. */
function ConfirmedStep({
  orderNo,
  serverAction,
  label,
  confirmLabel,
  withReason,
}: {
  orderNo: string
  serverAction: Action
  label: string
  confirmLabel: string
  withReason?: boolean
}) {
  const [state, action, pending] = useActionState(serverAction, null)
  return (
    <form action={action} noValidate className="flex flex-col gap-3">
      <Hidden orderNo={orderNo} />
      {withReason && (
        <Field id="cancel-reason" label="Why" optional>
          <Textarea id="cancel-reason" name="reason" rows={2} maxLength={300} />
        </Field>
      )}
      <Checkbox name="confirm" value="yes" label={confirmLabel} />
      {state?.errors?.confirm && (
        <p className="text-small font-medium text-danger">{state.errors.confirm}</p>
      )}
      <div className="flex flex-col items-start gap-2">
        <Button type="submit" variant="destructive" size="sm" loading={pending}>
          {label}
        </Button>
        {state && !state.errors?.confirm && <Result state={state} />}
      </div>
    </form>
  )
}

export function CancelOrderForm({ orderNo }: { orderNo: string }) {
  return (
    <ConfirmedStep
      orderNo={orderNo}
      serverAction={cancelOrderAction}
      label="Cancel order"
      confirmLabel="Yes, cancel this order"
      withReason
    />
  )
}

export function RefundForm({ orderNo }: { orderNo: string }) {
  return (
    <ConfirmedStep
      orderNo={orderNo}
      serverAction={markRefundedAction}
      label="Mark refunded"
      confirmLabel="I sent the money back to the sender"
    />
  )
}
