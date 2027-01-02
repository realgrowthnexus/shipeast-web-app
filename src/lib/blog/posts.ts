import type { Post } from './types'

/**
 * The ShipEast guides (docs/seo/PLAN.md §7). Written for the questions Jamaicans abroad really
 * ask, answer first, in plain words. Facts only from the business itself: no invented numbers,
 * prices that change (fees, the rate) are linked, not quoted. Newest first.
 */
export const POSTS: Post[] = [
  {
    slug: 'how-to-send-groceries-to-family-in-jamaica',
    title: 'How to Send Groceries to Family in Jamaica from Abroad',
    description:
      'A step-by-step guide to sending groceries to family in Jamaica from the US, UK or Canada: order online, pay in US dollars, and get receipt and door photos.',
    answer:
      'The quickest way to send groceries to family in Jamaica is to order from a service that buys them in Jamaica and delivers to the door. With ShipEast you fill a basket online, pay in US dollars, and a driver shops at a Jamaican store and delivers in St. Thomas or Kingston, with a photo of the till receipt and a photo at the door.',
    category: 'Guides',
    published: '2027-01-01',
    cover: 'homeSenderPhone',
    keywords: [
      'send groceries to Jamaica',
      'how to send groceries to family in Jamaica',
      'grocery delivery Jamaica from USA',
      'send food to Jamaica from UK',
    ],
    body: [
      {
        type: 'p',
        text: 'If you live in New York, London, Toronto or Miami and your family is in Jamaica, there are three usual ways to get food to them: send money, ship a barrel, or buy the groceries in Jamaica and have them delivered. This guide walks through the third way, step by step, and when it makes the most sense.',
      },
      { type: 'h2', id: 'why-buy-in-jamaica', text: 'Why buy the groceries in Jamaica' },
      {
        type: 'p',
        text: 'Nothing crosses the sea. The food is bought at a store in Jamaica the day it is delivered, so there is no shipping, no customs and no trip to collect a barrel. You choose exactly what arrives, and you can see what was bought.',
      },
      {
        type: 'ul',
        items: [
          '**You choose the items.** Rice, flour, chicken, cooking oil, tissue, baby formula: you pick them, not a cash budget that gets spent elsewhere.',
          '**It arrives in days, not weeks.** Same-day delivery is possible when you order before the cut-off.',
          '**You get proof.** A photo of the store’s till receipt and a photo at the door.',
          '**Your family signs up for nothing.** They get a WhatsApp message, then open the door.',
        ],
      },
      { type: 'h2', id: 'step-by-step', text: 'Step by step with ShipEast' },
      {
        type: 'ol',
        items: [
          '**Pick a store and fill a basket.** Shop [PriceSmart](/shop/pricesmart) for big packs or [Gibbo Trading](/shop/gibbo) for everyday groceries. One order comes from one store, so the driver can shop it in one trip. Or choose a [ready-made basket](/baskets).',
          '**Say who it is for.** Enter your family member’s name, phone number and address, then pick their parish and community. The delivery fee for that community is added before you pay.',
          '**Pay in US dollars.** Pay with PayPal, or a debit or credit card through PayPal, or by bank transfer. You see the items, GCT on the items, delivery and the total before you pay.',
          '**We shop in Jamaica.** A ShipEast driver buys your list at the store and photographs the till receipt.',
          '**Out of stock? We ask first.** If something has run out, you choose a similar item or a refund for that item.',
          '**Delivered with proof.** The driver hands over the bags and takes a photo at the door. You follow every step on your [tracking link](/track).',
        ],
      },
      {
        type: 'tip',
        title: 'Order before the cut-off',
        text: 'Orders paid before the same-day cut-off, Jamaica time, aim to go out the same day. Delivery times are estimates; the [delivery page](/delivery) shows the current cut-off for each parish.',
      },
      { type: 'h2', id: 'where', text: 'Where in Jamaica we deliver' },
      {
        type: 'p',
        text: 'ShipEast is based in Morant Bay and delivers across [St. Thomas](/blog/grocery-delivery-st-thomas-jamaica) and in [Kingston](/blog/send-groceries-to-kingston-jamaica). In St. Thomas the fee depends on the community, from Morant Bay and Yallahs to Bath and Golden Grove. Every fee is listed on the [delivery page](/delivery).',
      },
      { type: 'h2', id: 'what-it-costs', text: 'What it costs' },
      {
        type: 'p',
        text: 'You pay the shelf price of each item converted to US dollars, plus ShipEast’s service on the items, 15% GCT on the items (never on delivery), and the delivery fee for the community. Everything is shown line by line before you pay, and the receipt photo shows what the store charged.',
      },
    ],
    faqs: [
      {
        q: 'Can I pay in US dollars to send groceries to Jamaica?',
        a: 'Yes. ShipEast prices every item in US dollars and you pay with PayPal, a debit or credit card through PayPal, or bank transfer.',
      },
      {
        q: 'Does my family need an app or an account?',
        a: 'No. Your family only receives the delivery. You place the order and follow it on your tracking link.',
      },
      {
        q: 'How do I know the groceries were delivered?',
        a: 'The driver takes a photo at the door when the bags are handed over, and you also get a photo of the store’s till receipt.',
      },
      {
        q: 'Which parts of Jamaica do you deliver to?',
        a: 'St. Thomas and Kingston at launch. The delivery page lists every community and its fee.',
      },
    ],
    related: [
      { href: '/how-it-works', label: 'How ShipEast works' },
      { href: '/delivery', label: 'Delivery areas and fees' },
      { href: '/shop', label: 'Shop groceries' },
    ],
  },
  {
    slug: 'barrel-vs-buying-groceries-in-jamaica',
    title: 'Shipping a Barrel to Jamaica vs Buying Groceries There',
    description:
      'Should you ship a barrel to Jamaica or buy the groceries in Jamaica for your family? A plain comparison of time, effort, customs and choice.',
    answer:
      'A barrel suits big, planned shipments of things that are hard to find in Jamaica, but it takes weeks and someone must clear and collect it. Buying groceries in Jamaica and having them delivered is faster and simpler for food and everyday items: nothing is shipped, there is no customs, and it can arrive the same day.',
    category: 'Guides',
    published: '2027-01-01',
    cover: 'homeBasketBags',
    keywords: [
      'shipping a barrel to Jamaica',
      'barrel vs grocery delivery Jamaica',
      'send food to Jamaica without a barrel',
    ],
    body: [
      {
        type: 'p',
        text: 'Packing a barrel is a tradition for many Jamaican families abroad. It still has its place. But for groceries there is now a simpler way: buy the food in Jamaica and have it delivered. Here is how the two compare.',
      },
      { type: 'h2', id: 'time', text: 'Time' },
      {
        type: 'p',
        text: 'A barrel has to be packed, taken to a shipper, sent by sea, cleared and collected, which usually takes weeks. Groceries bought in Jamaica can reach the door the same day when you order before the cut-off.',
      },
      { type: 'h2', id: 'effort', text: 'Effort for your family' },
      {
        type: 'p',
        text: 'With a barrel, someone in Jamaica usually has to deal with the shipping agent and customs and get the barrel home. With local delivery, your family just opens the door.',
      },
      { type: 'h2', id: 'freshness', text: 'Freshness and choice' },
      {
        type: 'p',
        text: 'A barrel can only carry things that survive weeks at sea. Buying locally means fresh items, chilled items and heavy staples such as rice, flour and cooking oil, without paying to move their weight across the sea.',
      },
      { type: 'h2', id: 'proof', text: 'Knowing it arrived' },
      {
        type: 'p',
        text: 'With ShipEast you get a photo of the till receipt, so you see what was bought and what it cost, and a photo at the door when it is delivered.',
      },
      {
        type: 'tip',
        title: 'Use both',
        text: 'Many families keep the barrel for clothes, shoes and things that are hard to get in Jamaica, and send food through [local delivery](/how-it-works) every week or month.',
      },
      { type: 'h2', id: 'side-by-side', text: 'Side by side' },
      {
        type: 'ul',
        items: [
          '**Barrel:** weeks to arrive, customs and collection, best for non-food items and big planned shipments.',
          '**Buying in Jamaica with ShipEast:** same day or next day, no customs, delivered to the door, best for groceries, household, pharmacy and baby items, with photo proof.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Is it cheaper to ship a barrel or buy groceries in Jamaica?',
        a: 'It depends on what you send. Heavy staples cost money to ship and may attract duty, while buying them in Jamaica avoids shipping and customs. ShipEast shows the full total, item by item, before you pay, so you can compare.',
      },
      {
        q: 'Do I pay customs duty when ShipEast delivers groceries?',
        a: 'No. Nothing is imported: the groceries are bought at a store in Jamaica and delivered locally.',
      },
    ],
    related: [
      {
        href: '/blog/how-to-send-groceries-to-family-in-jamaica',
        label: 'How to send groceries to Jamaica',
      },
      { href: '/baskets', label: 'Ready-made baskets' },
    ],
  },
  {
    slug: 'what-to-put-in-a-care-package-for-jamaica',
    title: 'What to Put in a Care Package for Family in Jamaica',
    description:
      'A practical list of what to include in a grocery care package for family in Jamaica: pantry staples, breakfast, household, baby and pharmacy items.',
    answer:
      'A good care package for family in Jamaica covers the basics they use every week: rice, flour, cooking oil, sugar and tinned fish; breakfast items; soap, tissue and detergent; and, where needed, baby or pharmacy items. Buying it in Jamaica lets you include heavy and fresh items without shipping them.',
    category: 'Ideas',
    published: '2027-01-01',
    cover: 'basketFood',
    keywords: [
      'care package Jamaica',
      'what to send family in Jamaica',
      'grocery list Jamaica',
      'gift basket Jamaica',
    ],
    body: [
      {
        type: 'p',
        text: 'The most useful care package is the one that saves your family a trip to the supermarket. Start from what they cook and use every week, then add something special.',
      },
      { type: 'h2', id: 'pantry', text: 'Pantry staples' },
      {
        type: 'ul',
        items: [
          'Rice, flour and cornmeal',
          'Cooking oil and sugar',
          'Tinned mackerel, sardines and corned beef',
          'Pasta, peas and beans',
          'Seasonings and stock cubes',
        ],
      },
      { type: 'h2', id: 'breakfast', text: 'Breakfast' },
      {
        type: 'ul',
        items: [
          'Oats and porridge mixes',
          'Milk powder',
          'Tea, coffee and chocolate tea',
          'Crackers and bread',
        ],
      },
      { type: 'h2', id: 'household', text: 'Household' },
      {
        type: 'ul',
        items: [
          'Bath soap and toothpaste',
          'Toilet tissue',
          'Laundry detergent and bleach',
          'Dish soap',
        ],
      },
      { type: 'h2', id: 'baby-and-pharmacy', text: 'Baby and pharmacy' },
      {
        type: 'p',
        text: 'For a new baby: diapers, wipes and formula. For older relatives: everyday over-the-counter items such as pain relief, vitamins and a first aid kit from the pharmacy aisle.',
      },
      {
        type: 'tip',
        title: 'Start from a ready-made basket',
        text: 'Our [ready-made baskets](/baskets) put the staples together at one price, and you can add extra items before you pay. For birthdays and Christmas, see [gifts](/gifts).',
      },
      { type: 'h2', id: 'make-it-personal', text: 'Make it personal' },
      {
        type: 'p',
        text: 'Add a favourite treat, a cake or a drink they love, and a printed gift message. The photo at the door lets you see it arrive.',
      },
    ],
    faqs: [
      {
        q: 'Can I send fresh or heavy items in a care package to Jamaica?',
        a: 'Yes, when the items are bought in Jamaica. ShipEast shops at a local store and delivers, so heavy staples and fresh items are no problem.',
      },
      {
        q: 'Can I add a gift message?',
        a: 'Yes. Add a message at checkout and we include it with the delivery.',
      },
    ],
    related: [
      { href: '/baskets', label: 'Ready-made baskets' },
      { href: '/gifts', label: 'Gifts and occasions' },
      { href: '/shop', label: 'Shop groceries' },
    ],
  },
  {
    slug: 'grocery-delivery-st-thomas-jamaica',
    title: 'Grocery Delivery in St. Thomas, Jamaica for Families Abroad',
    description:
      'Grocery delivery across St. Thomas, Jamaica: Morant Bay, Yallahs, Port Morant, Bath, Golden Grove and more, ordered from abroad and paid in US dollars.',
    answer:
      'ShipEast delivers groceries across St. Thomas, Jamaica, from its base in Morant Bay. You order online from abroad, pay in US dollars, and the delivery fee depends on the community, from Morant Bay and Yallahs to Bath, Golden Grove and Port Morant.',
    category: 'Delivery areas',
    published: '2027-01-01',
    cover: 'companyCountryRoad',
    keywords: [
      'grocery delivery St. Thomas Jamaica',
      'Morant Bay grocery delivery',
      'Yallahs delivery',
      'send groceries to St. Thomas',
    ],
    body: [
      {
        type: 'p',
        text: 'St. Thomas is home for ShipEast. The company is based in Morant Bay, so the parish is where we know the roads, the districts and the landmarks drivers use to find a gate.',
      },
      { type: 'h2', id: 'communities', text: 'Communities we deliver to' },
      {
        type: 'p',
        text: 'Each community has its own delivery fee, based on the distance from our bases in Morant Bay and Yallahs. They include:',
      },
      {
        type: 'ul',
        items: [
          '**Around Morant Bay:** Morant Bay, Lyssons, White Horses, Grants Pen, Heartease, Louden Hill, Norris, Pamphret',
          '**East:** Port Morant, Easington, Botany Bay, Bath, Golden Grove, Somerset, Wheelerfield',
          '**West and the Yallahs side:** Yallahs, Albion, Eight Mile, Nine Mile, Ten Mile, Twelve Mile, Fourteen Mile, Seaforth, Airy Castle',
        ],
      },
      {
        type: 'p',
        text: 'The full list, with the fee for each community in US dollars, is on the [delivery page](/delivery). You choose the community in your basket and the fee is added before you pay.',
      },
      { type: 'h2', id: 'timing', text: 'When it arrives' },
      {
        type: 'p',
        text: 'Orders paid before the same-day cut-off, Jamaica time, aim to be delivered the same day. We deliver from 9:00 AM to 5:00 PM; Sunday and public holiday delivery is possible but not guaranteed, so ask at least 24 hours ahead.',
      },
      {
        type: 'tip',
        title: 'Help the driver find the house',
        text: 'Add a nearby landmark and a phone number that will be answered. It is the fastest way to a smooth delivery in the country districts.',
      },
    ],
    faqs: [
      {
        q: 'Do you deliver groceries to Morant Bay?',
        a: 'Yes. ShipEast is based in Morant Bay and delivers there and across St. Thomas.',
      },
      {
        q: 'How much is delivery in St. Thomas?',
        a: 'It depends on the community. Every community and its fee in US dollars is listed on the delivery page, and the fee is shown before you pay.',
      },
    ],
    related: [
      { href: '/delivery', label: 'All delivery fees' },
      { href: '/blog/send-groceries-to-kingston-jamaica', label: 'Delivery in Kingston' },
      { href: '/shop', label: 'Shop groceries' },
    ],
  },
  {
    slug: 'send-groceries-to-kingston-jamaica',
    title: 'Send Groceries to Family in Kingston, Jamaica',
    description:
      'Order groceries online for family in Kingston, Jamaica. Shop PriceSmart or Gibbo Trading, pay in US dollars, and get receipt and door photos.',
    answer:
      'To send groceries to family in Kingston, order online with ShipEast, pick PriceSmart or Gibbo Trading, and pay in US dollars. A driver buys the items in Kingston and delivers to the door, with a photo of the till receipt and a photo at the door.',
    category: 'Delivery areas',
    published: '2027-01-01',
    cover: 'jmKingstonHills',
    keywords: [
      'grocery delivery Kingston Jamaica',
      'send groceries to Kingston',
      'PriceSmart Kingston delivery',
    ],
    body: [
      {
        type: 'p',
        text: 'Both stores we shop at are in Kingston: PriceSmart, for big packs and family sizes, and Gibbo Trading on Windward Road, for everyday groceries, drinks and household goods.',
      },
      { type: 'h2', id: 'pick-a-store', text: 'Pick a store' },
      {
        type: 'ul',
        items: [
          '[PriceSmart](/shop/pricesmart): bulk staples and family packs.',
          '[Gibbo Trading](/shop/gibbo): thousands of everyday items across groceries, drinks and household.',
        ],
      },
      {
        type: 'p',
        text: 'One order comes from one store, so the driver can buy everything in one trip. If you need items from both, place two orders.',
      },
      { type: 'h2', id: 'delivery', text: 'Delivery in Kingston' },
      {
        type: 'p',
        text: 'Kingston has one delivery fee, shown on the [delivery page](/delivery) and in your basket before you pay. Orders paid before the same-day cut-off, Jamaica time, aim to go out the same day.',
      },
      {
        type: 'tip',
        title: 'Follow it live',
        text: 'Your [tracking link](/track) shows each step: paid, shopping, shopped with the receipt photo, out for delivery and delivered with the door photo.',
      },
    ],
    faqs: [
      {
        q: 'Can I order from PriceSmart Jamaica from abroad?',
        a: 'Yes. ShipEast lists PriceSmart items on its site. You pay in US dollars and a ShipEast driver buys them at PriceSmart in Kingston and delivers them. ShipEast is independent and is not part of PriceSmart.',
      },
      {
        q: 'Can I mix items from PriceSmart and Gibbo Trading in one order?',
        a: 'No. Each order comes from one store so the driver can shop it in one trip. Place a separate order for the other store.',
      },
    ],
    related: [
      { href: '/shop/pricesmart', label: 'Shop PriceSmart' },
      { href: '/shop/gibbo', label: 'Shop Gibbo Trading' },
      { href: '/delivery', label: 'Delivery areas and fees' },
    ],
  },
  {
    slug: 'looking-after-elderly-parents-in-jamaica-from-abroad',
    title: 'Looking After Elderly Parents in Jamaica from Abroad',
    description:
      'Practical ways to look after elderly parents in Jamaica from overseas: regular groceries, pharmacy basics, a routine they can count on, and proof it arrived.',
    answer:
      'The most reliable way to look after elderly parents in Jamaica from abroad is a regular routine: a grocery and household order every week or month, pharmacy basics included, delivered to their door. With ShipEast you pay in US dollars and get a photo at the door each time, so you know they have what they need.',
    category: 'Guides',
    published: '2027-01-01',
    cover: 'familyPhone',
    keywords: [
      'elderly parents in Jamaica',
      'care for parents in Jamaica from abroad',
      'send groceries to mom in Jamaica',
    ],
    body: [
      {
        type: 'p',
        text: 'Distance makes the small things hard: a heavy bag of rice, a trip to town, running low on tissue or pain tablets. A regular delivery takes those worries off your parents and off you.',
      },
      { type: 'h2', id: 'routine', text: 'Build a routine' },
      {
        type: 'p',
        text: 'Pick a day, a basket and a budget. Many families send a main order once a month and a top-up in between. Save the basket in your account and [send it again](/monthly) in a few taps.',
      },
      { type: 'h2', id: 'what-to-include', text: 'What to include' },
      {
        type: 'ul',
        items: [
          'Staples they cook with every week',
          'Easy breakfasts and soft foods they like',
          'Household basics: soap, tissue, detergent',
          'Over-the-counter pharmacy items from our pharmacy aisle: pain relief, vitamins, a first aid kit',
        ],
      },
      {
        type: 'tip',
        title: 'A phone that answers',
        text: 'Give the number of whoever is at home most, or a neighbour, so the driver can arrange the handover.',
      },
      { type: 'h2', id: 'peace-of-mind', text: 'Peace of mind' },
      {
        type: 'p',
        text: 'Every order comes with a photo of the till receipt and a photo at the door. If something is out of stock, we ask you first, so your parents never get a surprise swap.',
      },
    ],
    faqs: [
      {
        q: 'Can I set up regular grocery deliveries for my parents in Jamaica?',
        a: 'Yes. Save a basket in your account and send it again whenever you need to; the monthly orders page explains how.',
      },
      {
        q: 'Do you deliver medicine?',
        a: 'We deliver over-the-counter items from the pharmacy aisle of our shop, such as pain relief and vitamins.',
      },
    ],
    related: [
      { href: '/monthly', label: 'Monthly orders' },
      { href: '/baskets', label: 'Ready-made baskets' },
      { href: '/contact', label: 'Talk to us' },
    ],
  },
]

export const getPost = (slug: string) => POSTS.find((p) => p.slug === slug) ?? null

/** About 200 words a minute, rounded up. */
export function readingMinutes(post: Post): number {
  const words = [
    post.answer,
    ...post.body.flatMap((b) =>
      b.type === 'ul' || b.type === 'ol' ? b.items : 'text' in b ? [b.text] : [],
    ),
    ...post.faqs.flatMap((f) => [f.q, f.a]),
  ]
    .join(' ')
    .split(/\s+/).length
  return Math.max(1, Math.ceil(words / 200))
}
