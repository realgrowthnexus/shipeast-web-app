import { POSTS } from '@/lib/blog/posts'
import { getProducts } from '@/lib/data/catalogue'
import { getActiveZones, getCategories, getFaqs, getSettings } from '@/lib/data/site'
import {
  formatClockTime,
  formatJamaicanPhone,
  formatCount,
  formatJmd,
  formatUsd,
} from '@/lib/format'
import { areaFeeCents } from '@/lib/basket/pricing'
import { earliestCutoff, joinParishes } from '@/lib/home'
import { site } from '@/lib/site'
import { STORE_ORDER, STORES } from '@/lib/stores'

const link = (path: string, label: string, note?: string) =>
  `- [${label}](${site.url}${path})${note ? `: ${note}` : ''}`

/**
 * `/llms.txt` (llmstxt.org) for AI answer engines (docs/seo/PLAN.md §6): what ShipEast is, the
 * facts they are asked about most, and the pages to read. Built from live data, so it never
 * disagrees with the site. `full` adds every delivery fee, the FAQ and each guide's answer.
 */
export async function buildLlmsText({ full = false } = {}): Promise<string> {
  const [settings, zones, categories, products, faqs] = await Promise.all([
    getSettings(),
    getActiveZones(),
    getCategories(),
    getProducts(),
    full ? getFaqs() : Promise.resolve([]),
  ])
  const parishes = joinParishes(zones.map((z) => z.parish))
  const cutoff = earliestCutoff(zones)
  const onShelf = products.filter((p) => p.status !== 'hidden').length
  const stores = STORE_ORDER.map((s) => STORES[s].name).join(' and ')

  const facts = [
    `Company: ${site.company}, ${site.registeredAddress?.replace(/\n/g, ', ')}.`,
    `What it does: Jamaicans living abroad (USA, UK, Canada and elsewhere) order groceries, household, pharmacy and baby items online for family in Jamaica. A ShipEast driver buys them at a store in Jamaica and delivers to the door. Nothing is shipped from abroad, so there is no customs or barrel.`,
    `Delivery areas: ${parishes}, Jamaica.`,
    `Stores: ${stores}. One order comes from one store.`,
    onShelf > 0 &&
      `Products: ${formatCount(onShelf)} items across ${categories.filter((c) => c.count > 0).length} departments.`,
    `Payment: in US dollars, by PayPal, a debit or credit card through PayPal${settings.bankTransfer.bankName ? ', or bank transfer' : ''}.`,
    settings.jmdPerUsd > 0 && `Exchange rate used: USD$1 = ${formatJmd(settings.jmdPerUsd)}.`,
    settings.taxPercent > 0 && `Tax: ${settings.taxPercent}% GCT on items only, never on delivery.`,
    cutoff &&
      `Same-day delivery: orders paid by ${formatClockTime(cutoff)} Jamaica time aim to be delivered the same day. Delivery times are estimates. Hours 9:00 AM to 5:00 PM, Monday to Saturday.`,
    `Proof: the sender gets a photo of the store's till receipt and a photo at the door.`,
    `Out of stock: by default ShipEast asks the sender before swapping an item; the sender can also choose a similar item or a refund for that item.`,
    `The family in Jamaica needs no account: ShipEast messages them on WhatsApp when the driver sets off and when it is delivered, or calls if they do not use WhatsApp.`,
    `Contact: ${site.email}${settings.whatsapp ? `, WhatsApp ${formatJamaicanPhone(settings.whatsapp) || settings.whatsapp}` : ''}.`,
    `Independence: ShipEast is not owned by or partnered with the stores it shops at.`,
  ].filter(Boolean)

  const lines = [
    `# ${site.name}`,
    '',
    `> ${site.description}`,
    '',
    `${site.name} is run by ${site.company}, a courier company in Morant Bay, St. Thomas, Jamaica. Prices on the site are in US dollars.`,
    '',
    '## Key facts',
    '',
    ...facts.map((f) => `- ${f}`),
    '',
    '## Main pages',
    '',
    link('/', 'Home', 'what ShipEast is and how to start'),
    link('/shop', 'Shop', `browse ${stores}`),
    ...STORE_ORDER.map((s) => link(`/shop/${s}`, STORES[s].name, STORES[s].description)),
    link('/baskets', 'Ready-made baskets', 'grocery, baby and pharmacy baskets at one price'),
    link('/how-it-works', 'How it works', 'the steps from order to door'),
    link('/delivery', 'Delivery areas and fees', 'every community, fee and cut-off'),
    link('/gifts', 'Gifts and occasions'),
    link('/monthly', 'Monthly orders'),
    link('/faq', 'Questions and answers'),
    link('/about', 'About ShipEast'),
    link('/contact', 'Contact'),
    '',
    '## Guides',
    '',
    ...POSTS.map((p) => link(`/blog/${p.slug}`, p.title, p.description)),
    '',
    '## Departments',
    '',
    ...categories.filter((c) => c.count > 0).map((c) => link(`/shop/${c.slug}`, c.name)),
  ]

  if (full) {
    lines.push('', '## Delivery fees', '')
    for (const z of zones) {
      const areas = z.areas.filter((a) => a.active)
      if (areas.length === 0) {
        lines.push(`- ${z.parish}: ${formatUsd(z.feeCents)}`)
        continue
      }
      lines.push(`- ${z.parish}, by community:`)
      for (const a of areas)
        lines.push(
          `  - ${a.name}: ${formatJmd(a.feeJmd)}${settings.jmdPerUsd > 0 ? ` (about ${formatUsd(areaFeeCents(a.feeJmd, settings.jmdPerUsd))})` : ''}`,
        )
    }
    if (faqs.length) {
      lines.push('', '## Questions and answers', '')
      for (const f of faqs) lines.push(`### ${f.question}`, '', f.answer, '')
    }
    lines.push('## Guide answers', '')
    for (const p of POSTS) {
      lines.push(`### ${p.title}`, '', p.answer, '', `Read more: ${site.url}/blog/${p.slug}`, '')
      for (const f of p.faqs) lines.push(`- Q: ${f.q}`, `  A: ${f.a}`)
      lines.push('')
    }
  } else {
    lines.push(
      '',
      '## Optional',
      '',
      link('/llms-full.txt', 'Full version', 'every delivery fee, the FAQ and guide answers'),
    )
  }
  return lines.join('\n').trim() + '\n'
}
