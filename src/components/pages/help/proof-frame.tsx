import { CircleCheck, DoorOpen, ReceiptText } from 'lucide-react'
import { formatDateTime } from '@/lib/format'

/**
 * One proof photo as a framed object on the oxblood band, like the home proof: a white frame
 * round the picture, or an honest empty slot that says when it will appear. Signed photo URLs
 * expire, so they skip the image optimiser.
 */
export function ProofFrame({
  kind,
  photo,
  alt,
}: {
  kind: 'receipt' | 'door'
  photo: { url: string; at: string } | null
  alt: string
}) {
  const Icon = kind === 'receipt' ? ReceiptText : DoorOpen
  const title = kind === 'receipt' ? 'The till receipt' : 'The photo at the door'
  return (
    <figure>
      <div className="relative overflow-hidden rounded-xl bg-surface p-1.5">
        <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-surface-muted">
          {photo ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.url} alt={alt} className="absolute inset-0 size-full object-cover" />
              {kind === 'door' && (
                <p className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1.5 text-xs font-semibold text-ink shadow-lift">
                  <CircleCheck className="size-icon-sm text-ok" aria-hidden />
                  Delivered
                </p>
              )}
            </>
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-5 text-center">
              <span className="grid size-12 place-items-center rounded-full bg-surface text-crimson">
                <Icon className="size-6" strokeWidth={1.75} aria-hidden />
              </span>
              <p className="max-w-[22ch] text-small text-ink-muted">
                {kind === 'receipt'
                  ? 'The receipt photo appears here once the driver has shopped.'
                  : 'The door photo appears here once it’s delivered.'}
              </p>
            </div>
          )}
        </div>
      </div>
      <figcaption className="mt-3 text-xs font-medium text-on-oxblood-muted">
        <span className="font-semibold text-on-dark">{title}</span>
        {photo ? `, ${formatDateTime(photo.at)}` : ''}
      </figcaption>
    </figure>
  )
}
