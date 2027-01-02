import { formatClockTime } from '@/lib/format'
import { EXAMPLE_TIMES } from '@/lib/how-it-works'

/**
 * The two WhatsApp messages the family gets in the example order, shared by the order day (S2) and the
 * family section (S5) so the wording never drifts. Labelled as examples on the page.
 * Needs Derion: confirm the wording; admin sends these from the order page (`src/lib/admin/family-whatsapp.ts`).
 */
export const exampleTexts = [
  'Hi Paulette, this is ShipEast. Your groceries from Andre are on the way. The driver will call when they are close.',
  `Delivered. Your groceries from Andre were handed over at ${formatClockTime(EXAMPLE_TIMES.delivered ?? '12:52')}.`,
]

/** The example recipient, shown on the drawn door photo. */
export const exampleRecipient = { name: 'Paulette Brown', place: 'Yallahs, St. Thomas' }
