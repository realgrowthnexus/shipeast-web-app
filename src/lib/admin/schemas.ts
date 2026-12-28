import { z } from 'zod'

/** Every admin form is checked here, on the server. Nothing from the browser is trusted. */

const jmdWhole = z.coerce
  .number({ error: 'Enter the price in J$.' })
  .int('Use whole Jamaican dollars, no cents.')
  .min(1, 'The price must be at least J$1.')
  .max(10_000_000, 'That price looks too high. Check it.')

export const productPriceSchema = z.object({
  id: z.string().min(1).max(64),
  priceJmd: jmdWhole,
  status: z.enum(['visible', 'out_of_stock', 'hidden']),
  /** "Checked at the store today": stamps the price as fresh. */
  checked: z.boolean().default(false),
})
export type ProductPriceInput = z.infer<typeof productPriceSchema>

/** A save from the prices grid: only the rows that changed, at most a few hundred. */
export const pricesBatchSchema = z
  .array(productPriceSchema)
  .min(1, 'Nothing has changed yet.')
  .max(500)

export const pricingSettingsSchema = z.object({
  jmdPerUsd: z.coerce
    .number({ error: 'Enter the exchange rate.' })
    .min(50, 'The rate looks too low: J$ per USD$1 is usually 150 to 170.')
    .max(400, 'The rate looks too high: J$ per USD$1 is usually 150 to 170.'),
  markupPercent: z.coerce
    .number({ error: 'Enter the markup in percent.' })
    .min(0, 'The markup can’t be below 0%.')
    .max(200, 'The markup can’t be above 200%.'),
  taxPercent: z.coerce
    .number({ error: 'Enter the GCT rate in percent.' })
    .min(0, 'GCT can’t be below 0%.')
    .max(30, 'GCT can’t be above 30%.'),
  /** Also work out every product's USD price again at the new rate and markup. */
  reprice: z.boolean().default(true),
})
export type PricingSettingsInput = z.infer<typeof pricingSettingsSchema>

const cutoff = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use a time like 15:00.')

export const zoneSchema = z.object({
  id: z.string().min(1).max(64),
  active: z.boolean(),
  feeUsd: z.coerce
    .number({ error: 'Enter the delivery fee.' })
    .min(0, 'The fee can’t be below USD$0.')
    .max(500, 'That fee looks too high.'),
  minOrderUsd: z.coerce
    .number({ error: 'Enter the minimum order.' })
    .min(0, 'The minimum can’t be below USD$0.')
    .max(5000, 'That minimum looks too high.'),
  cutoffTime: cutoff,
})
export type ZoneInput = z.infer<typeof zoneSchema>

const areaRowSchema = z.object({
  /** Null for a community added in this save. */
  id: z.string().min(1).max(64).nullable(),
  name: z
    .string()
    .trim()
    .min(1, 'Enter the community name.')
    .max(80, 'Keep the name under 80 characters.'),
  feeJmd: z
    .number({ error: 'Enter the fee in J$.' })
    .int('Use whole Jamaican dollars.')
    .min(0, 'The fee can’t be below J$0.')
    .max(100_000, 'That fee looks too high.'),
  active: z.boolean(),
})
export type AreaInput = z.infer<typeof areaRowSchema>

/** A parish's communities and their J$ fees, saved together. */
export const areasSaveSchema = z
  .object({
    zoneId: z.string().min(1).max(64),
    rows: z.array(areaRowSchema).min(1, 'Nothing to save.').max(300),
  })
  .refine((v) => new Set(v.rows.map((r) => r.name.toLowerCase())).size === v.rows.length, {
    message: 'Two communities have the same name.',
    path: ['rows'],
  })

export const adminSignInSchema = z.object({
  email: z.email('Enter your email address.'),
  password: z.string().min(1, 'Enter your password.'),
})
