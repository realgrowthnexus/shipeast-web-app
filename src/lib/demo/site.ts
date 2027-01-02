import type { DeliveryZone, Faq, SiteSettings } from '@/lib/types'

/**
 * Settings, zones and FAQs. The exchange rate (J$160), the 3:00 PM cut-off and the bank details
 * come from Derion's answers of December 8, 2026. Parish fees in US dollars are still
 * placeholders, except St. Thomas, which is charged per community in J$ (see `stThomasRates`).
 */

export const settings: SiteSettings = {
  jmdPerUsd: 160,
  markupPercent: 0,
  // Derion, December 2026: 15% GCT on products, not on delivery.
  taxPercent: 15,
  // Derion's WhatsApp and phone (docs/CLIENT-NOTES.md). Links hide when a number is empty.
  whatsapp: '18767974301',
  phone: '18767974301',
  email: 'info@shipeastja.com',
  bankTransferHoursToPay: 48,
  // Derion, December 8, 2026. Senders pay in US dollars, so the USD account leads.
  bankTransfer: {
    bankName: 'Bank of Nova Scotia (Scotiabank)',
    accountName: 'ShipEast Couriers & Bearer Service Ltd',
    accountNumber: '970077',
    branch: 'New Kingston, branch 50575',
    accountType: 'US dollar account',
    currency: 'USD',
    notes: 'Paying in Jamaican dollars? Use the JMD account 970075 at the same branch.',
  },
  features: {
    monthly_orders: false,
    auto_offers: false,
    item_requests: false,
    cms: false,
    advanced_reports: false,
  },
}

/** Launch coverage is St. Thomas and Kingston; the other parishes exist but are switched off. */
const parishes: [
  parish: string,
  active: boolean,
  feeCents: number,
  speed: DeliveryZone['speed'],
][] = [
  ['St. Thomas', true, 800, 'same_day'],
  ['Kingston', true, 1000, 'same_day'],
  ['St. Andrew', false, 1000, 'same_day'],
  ['St. Catherine', false, 1200, 'next_day'],
  ['Clarendon', false, 1500, 'next_day'],
  ['Manchester', false, 1800, 'scheduled'],
  ['St. Elizabeth', false, 1800, 'scheduled'],
  ['Westmoreland', false, 2000, 'scheduled'],
  ['Hanover', false, 2000, 'scheduled'],
  ['St. James', false, 2000, 'scheduled'],
  ['Trelawny', false, 2000, 'scheduled'],
  ['St. Ann', false, 1800, 'scheduled'],
  ['St. Mary', false, 1800, 'scheduled'],
  ['Portland', false, 1500, 'scheduled'],
]

/**
 * Derion's St. Thomas delivery rates (email "st thomas delivery rate", December 8, 2026). His
 * sheet prices each community from two bases, Morant Bay and Yallahs. A community on both
 * lists takes the lower fee, since the driver goes from the nearer base. "Yallahs Area" and
 * "Yallahs/Albion" are one place here; Port Morant was listed at J$2,500 and J$2,000.
 * Migration 0017 loads the same list.
 */
export const stThomasRates: [community: string, feeJmd: number][] = [
  ['Airy Castle', 2500],
  ['Bath', 3000],
  ['Botany Bay', 1500],
  ['Easington', 1500],
  ['Eight Mile', 2300],
  ['Fourteen Mile', 1200],
  ['Friendship Pen', 2000],
  ['Golden Grove', 2500],
  ['Grants Pen', 1000],
  ['Heartease', 1100],
  ['Leith Hall', 2000],
  ['Louden Hill', 1100],
  ['Lyssons', 1200],
  ['Morant', 1000],
  ['Morant Bay', 1000],
  ['Nine Mile', 2000],
  ['Norris', 1200],
  ['Pamphret', 1200],
  ['Port Morant', 2000],
  ['Prospect', 1800],
  ['Retreat', 1500],
  ['Roselle', 1500],
  ['Seaforth', 2000],
  ['Seven Mile', 2300],
  ['Soho', 2000],
  ['Somerset', 3000],
  ['Spring Garden', 2000],
  ['Style Hut', 2500],
  ['Sunning Hill', 2500],
  ['Ten Mile', 1800],
  ['Twelve Mile', 1500],
  ['Wheelerfield', 3000],
  ['White Hall', 2500],
  ['White Horses', 1000],
  ['Woodburn', 1500],
  ['Yallahs and Albion', 1000],
  ['Yallahs Scheme', 1000],
  ['York', 1500],
]

export const zones: DeliveryZone[] = parishes.map(([parish, active, feeCents, speed], i) => {
  const id = `zone-${i + 1}`
  return {
    id,
    parish,
    active,
    feeCents,
    speed,
    cutoffTime: '15:00',
    minOrderCents: 2500,
    sort: i + 1,
    areas:
      parish === 'St. Thomas'
        ? stThomasRates.map(([name, feeJmd], j) => ({
            id: `area-${j + 1}`,
            zoneId: id,
            name,
            feeJmd,
            active: true,
            sort: j + 1,
          }))
        : [],
  }
})

export const faqs: Faq[] = [
  {
    id: 'faq-1',
    group: 'Ordering',
    question: 'Does anything get shipped from overseas?',
    answer:
      'No. You pay online and our driver buys everything at a store in Jamaica, then delivers it to the door, the same day when you order before the cut-off. Only the money crosses the border.',
    sort: 1,
  },
  {
    id: 'faq-2',
    group: 'Ordering',
    question: 'Which stores do you shop at?',
    answer:
      'Well-known stores in Jamaica, such as PriceSmart. The receipt photo shows exactly where we shopped.',
    sort: 2,
  },
  {
    id: 'faq-3',
    group: 'Ordering',
    question: 'Can I add a gift message?',
    answer: 'Yes. Add one at checkout and we hand it over with the order.',
    sort: 3,
  },
  {
    id: 'faq-4',
    group: 'Payment',
    question: 'How do I pay?',
    answer:
      'By PayPal, by debit or credit card through PayPal, or by bank transfer. Prices are in US dollars, with the Jamaican dollar amount shown for reference.',
    sort: 4,
  },
  {
    id: 'faq-5',
    group: 'Payment',
    question: 'When do you start shopping for a bank transfer order?',
    answer:
      'As soon as the money arrives. Use your order number as the reference so we can match it.',
    sort: 5,
  },
  {
    id: 'faq-6',
    group: 'Substitutions',
    question: 'What happens if an item is out of stock?',
    answer:
      'We ask you first. If the store is out of something, we text or email you before we swap it. You can also choose to allow a similar item, or to leave it out and be refunded for it.',
    sort: 6,
  },
  {
    id: 'faq-7',
    group: 'Delivery',
    question: 'Where do you deliver?',
    answer: 'We deliver in St. Thomas and Kingston today, and we are adding more parishes soon.',
    sort: 7,
  },
  {
    id: 'faq-8',
    group: 'Delivery',
    question: 'How will I know it arrived?',
    answer:
      'You get a photo of the store receipt when we finish shopping and a photo at the door when we deliver, plus a tracking link you can share with family.',
    sort: 8,
  },
  {
    id: 'faq-9',
    group: 'Delivery',
    question: 'Does my family need to install an app?',
    answer:
      'No. They get a WhatsApp message when the driver is on the way and when the order is delivered. If they don’t use WhatsApp, the driver calls them.',
    sort: 9,
  },
  {
    id: 'faq-10',
    group: 'Refunds',
    question: 'Can I cancel my order?',
    answer: 'Yes, for a full refund, until our driver starts shopping.',
    sort: 10,
  },
  {
    id: 'faq-11',
    group: 'Account',
    question: 'Do I need an account to order?',
    answer:
      'No. You can check out as a guest. An account saves your family addresses and lets you send the same order again in one tap.',
    sort: 11,
  },
]
