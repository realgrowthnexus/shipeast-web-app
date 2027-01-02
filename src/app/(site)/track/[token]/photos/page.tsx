import { ArrowLeft, DoorOpen, Download, ReceiptText } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { Skeleton } from '@/components/ui/card'
import { btn, card } from '@/components/ui/kit'
import { PageEnd } from '@/components/ui/page-section'
import { cn } from '@/lib/cn'
import { formatDateTime } from '@/lib/format'
import { getSenderOrder } from '@/lib/orders/store'

export const metadata: Metadata = {
  title: 'Receipt and door photos',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
}

export default function PhotosPage({ params }: PageProps<'/track/[token]/photos'>) {
  return (
    <div className="mx-auto w-full max-w-wide gutter pt-4 md:pt-6">
      <Suspense fallback={<Skeleton className="h-[40rem] rounded-2xl" />}>
        <Photos params={params} />
      </Suspense>
      <PageEnd />
    </div>
  )
}

/** The two proof photos full size, each in a white frame with a download button. */
async function Photos({ params }: { params: PageProps<'/track/[token]/photos'>['params'] }) {
  const { token } = await params
  const order = await getSenderOrder(token)
  if (!order) notFound()
  const shots = [
    { key: 'receipt', icon: ReceiptText, title: 'The till receipt', photo: order.photos.receipt },
    {
      key: 'door',
      icon: DoorOpen,
      title: `At the door${order.receiverName ? `, received by ${order.receiverName}` : ''}`,
      photo: order.photos.door,
    },
  ]

  return (
    <>
      <div className="animate-rise motion-reduce:animate-none">
        <Link
          href={`/track/${order.token}`}
          className="group inline-flex min-h-control items-center gap-1.5 text-small font-semibold text-crimson underline-offset-4 hover:underline"
        >
          <ArrowLeft
            className="size-icon transition-transform duration-200 group-hover:-translate-x-0.5 motion-reduce:transition-none"
            aria-hidden
          />
          Back to order {order.orderNo}
        </Link>
        <h1 className="mt-2 font-display text-h1 font-semibold text-balance text-ink">
          Receipt and door photos
        </h1>
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2 md:gap-6">
        {shots.map(({ key, icon: Icon, title, photo }, i) => (
          <figure
            key={key}
            className={cn(card, 'animate-settle p-2 motion-reduce:animate-none')}
            style={{ animationDelay: `${120 + i * 60}ms` }}
          >
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photo.url} alt={title} className="w-full rounded-lg bg-surface-muted" />
            ) : (
              <div className="grid aspect-[3/4] place-items-center rounded-lg bg-surface-muted p-card text-center">
                <span className="flex flex-col items-center gap-3 text-small text-ink-muted">
                  <span className="grid size-12 place-items-center rounded-full bg-surface text-crimson">
                    <Icon className="size-6" strokeWidth={1.75} aria-hidden />
                  </span>
                  Not taken yet.
                </span>
              </div>
            )}
            <figcaption className="flex flex-wrap items-center justify-between gap-3 px-3 pt-4 pb-2">
              <span className="text-body font-semibold text-ink">
                {title}
                {photo && (
                  <span className="block text-small font-normal text-ink-muted">
                    {formatDateTime(photo.at)}
                  </span>
                )}
              </span>
              {photo && (
                <a href={photo.url} download className={btn.outline}>
                  <Download className="size-icon" aria-hidden /> Download
                </a>
              )}
            </figcaption>
          </figure>
        ))}
      </div>
    </>
  )
}
