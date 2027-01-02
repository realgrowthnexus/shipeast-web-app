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
    'Send groceries to family in Jamaica. Shop online, pay in US dollars, and we buy it locally and deliver in St. Thomas and Kingston with receipt and door photos.',
  /** Tax registration number (Derion, December 8, 2026). */
  trn: '003-270-998' as string | null,
  /** Registered office address, lines separated by newlines (Derion, December 8, 2026). */
  registeredAddress: 'Unit 40 Morant Bay Urban Centre\nMorant Bay, St. Thomas\nJamaica' as
    string | null,
  /** Delivery and support hours, Jamaica time (Derion, December 8, 2026). */
  hours: '9:00 AM to 5:00 PM, Monday to Saturday',
} as const
