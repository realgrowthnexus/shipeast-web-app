/** Fixed facts about the business. Editable contact details live in the `settings` table. */
export const site = {
  name: 'ShipEast Shop & Send',
  company: 'ShipEast Couriers & Bearer Service Ltd',
  /**
   * The public address. `NEXT_PUBLIC_SITE_URL` sets it on a host that is not shipeastja.com yet
   * (the temporary Hostinger domain); it is read at build time, so changing it needs a rebuild.
   */
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'https://shipeastja.com').replace(/\/+$/, ''),
  email: 'info@shipeastja.com',
  description:
    'Buy groceries, household, pharmacy and baby items for family in Jamaica. We shop locally and deliver the same day when you order before the cut-off, with a photo of the receipt and a photo at the door.',
  /** Tax registration number (Derion, December 8, 2026). */
  trn: '003-270-998' as string | null,
  /** Registered office address, lines separated by newlines (Derion, December 8, 2026). */
  registeredAddress: 'Unit 40 Morant Bay Urban Centre\nMorant Bay, St. Thomas\nJamaica' as
    string | null,
} as const
