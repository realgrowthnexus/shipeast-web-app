-- 0015 Derion's answers of December 8, 2026, and his 58 PriceSmart products.
-- Run after 0013 and 0014. Safe to run again: products are added only when missing (an edited
-- price is never overwritten), and the settings below are the values he confirmed.

-- 1. His grocery products, with the store's catalogue pictures shipped in public/products/.
--    Prices are his J$ shelf prices converted at J$160 to USD$1. Markup is not final yet.
insert into public.products (slug, name, size, description, category_id, price_cents, image_path, featured, aisle_id)
select v.slug, v.name, v.size, v.description, c.id, v.price_cents, v.image_path, v.featured, a.id
from (values
  ('member-s-selection-thai-jasmine-long-grain-rice-9-07-kg-20-l', 'Member''s Selection Thai Jasmine Long Grain Rice', '9.07 kg / 20 lb', 'Member''s Selection Thai Jasmine Long Grain Rice, 9.07 kg / 20 lb. Bought at a store in Jamaica on the day we deliver.', 2766, '/products/member-s-selection-thai-jasmine-long-grain-rice-9-07-kg-20-l.jpg', true, 'rice-and-grains'),
  ('kings-basmati-rice-6-8-kg-15-lb', 'Kings Basmati Rice', '6.8 kg / 15 lb', 'Kings Basmati Rice, 6.8 kg / 15 lb. Bought at a store in Jamaica on the day we deliver.', 2437, '/products/kings-basmati-rice-6-8-kg-15-lb.jpg', false, 'rice-and-grains'),
  ('royal-rose-white-rice-9-kg-19-lb', 'Royal Rose White Rice', '9 kg / 19 lb', 'Royal Rose White Rice, 9 kg / 19 lb. Bought at a store in Jamaica on the day we deliver.', 937, '/products/royal-rose-white-rice-9-kg-19-lb.jpg', false, 'rice-and-grains'),
  ('golden-diamond-thai-jasmine-rice-5-kg', 'Golden Diamond Thai Jasmine Rice', '5 kg', 'Golden Diamond Thai Jasmine Rice, 5 kg. Bought at a store in Jamaica on the day we deliver.', 1468, '/products/golden-diamond-thai-jasmine-rice-5-kg.jpg', false, 'rice-and-grains'),
  ('planters-rice-mill-long-grain-22-6-kg-50-lb', 'Planters Rice Mill Long Grain', '22.6 kg / 50 lb', 'Planters Rice Mill Long Grain, 22.6 kg / 50 lb. Bought at a store in Jamaica on the day we deliver.', 4562, '/products/planters-rice-mill-long-grain-22-6-kg-50-lb.jpg', false, 'rice-and-grains'),
  ('royal-rose-parboiled-rice-9-kg', 'Royal Rose Parboiled Rice', '9 kg', 'Royal Rose Parboiled Rice, 9 kg. Bought at a store in Jamaica on the day we deliver.', 1156, '/products/royal-rose-parboiled-rice-9-kg.jpg', false, 'rice-and-grains'),
  ('golden-grains-extra-long-white-rice-45-kg', 'Golden Grains Extra Long White Rice', '45 kg', 'Golden Grains Extra Long White Rice, 45 kg. Bought at a store in Jamaica on the day we deliver.', 4437, '/products/golden-grains-extra-long-white-rice-45-kg.jpg', false, 'rice-and-grains'),
  ('planters-rice-mill-long-grain-11-3-kg-25-lb', 'Planters Rice Mill Long Grain', '11.3 kg / 25 lb', 'Planters Rice Mill Long Grain, 11.3 kg / 25 lb. Bought at a store in Jamaica on the day we deliver.', 2437, '/products/planters-rice-mill-long-grain-11-3-kg-25-lb.jpg', false, 'rice-and-grains'),
  ('daawat-long-grain-basmati-rice-5-kg-11-lb', 'Daawat Long-Grain Basmati Rice', '5 kg / 11 lb', 'Daawat Long-Grain Basmati Rice, 5 kg / 11 lb. Bought at a store in Jamaica on the day we deliver.', 1749, '/products/daawat-long-grain-basmati-rice-5-kg-11-lb.jpg', false, 'rice-and-grains'),
  ('member-s-selection-organic-white-quinoa-1-36-kg-3-lb', 'Member''s Selection Organic White Quinoa', '1.36 kg / 3 lb', 'Member''s Selection Organic White Quinoa, 1.36 kg / 3 lb. Bought at a store in Jamaica on the day we deliver.', 906, '/products/member-s-selection-organic-white-quinoa-1-36-kg-3-lb.jpg', false, 'rice-and-grains'),
  ('brunswick-canned-tuna-in-water-6-units-142-g', 'Brunswick Canned Tuna in Water', '6 Units / 142 g', 'Brunswick Canned Tuna in Water, 6 Units / 142 g. Bought at a store in Jamaica on the day we deliver.', 937, '/products/brunswick-canned-tuna-in-water-6-units-142-g.jpg', true, 'canned-goods'),
  ('brunswick-chunk-tuna-in-oil-6-units-142-g', 'Brunswick Chunk Tuna in Oil', '6 Units / 142 g', 'Brunswick Chunk Tuna in Oil, 6 Units / 142 g. Bought at a store in Jamaica on the day we deliver.', 937, '/products/brunswick-chunk-tuna-in-oil-6-units-142-g.jpg', false, 'canned-goods'),
  ('grace-mackerel-in-tomato-sauce-10-units-155-g', 'Grace Mackerel in Tomato Sauce', '10 Units / 155 g', 'Grace Mackerel in Tomato Sauce, 10 Units / 155 g. Bought at a store in Jamaica on the day we deliver.', 656, '/products/grace-mackerel-in-tomato-sauce-10-units-155-g.jpg', true, 'canned-goods'),
  ('brunswick-sardines-in-soybean-oil-5-units-106-g', 'Brunswick Sardines in Soybean Oil', '5 Units / 106 g', 'Brunswick Sardines in Soybean Oil, 5 Units / 106 g. Bought at a store in Jamaica on the day we deliver.', 781, '/products/brunswick-sardines-in-soybean-oil-5-units-106-g.jpg', false, 'canned-goods'),
  ('grace-baked-beans-6-units-300-g', 'Grace Baked Beans', '6 Units / 300 g', 'Grace Baked Beans, 6 Units / 300 g. Bought at a store in Jamaica on the day we deliver.', 906, '/products/grace-baked-beans-6-units-300-g.jpg', true, 'canned-goods'),
  ('lasco-canned-beans-assorted-6-units-400-g', 'Lasco Canned Beans Assorted', '6 Units / 400 g', 'Lasco Canned Beans Assorted, 6 Units / 400 g. Bought at a store in Jamaica on the day we deliver.', 812, '/products/lasco-canned-beans-assorted-6-units-400-g.jpg', false, 'canned-goods'),
  ('libby-s-vienna-sausages-18-units-130-g', 'Libby''s Vienna Sausages', '18 Units / 130 g', 'Libby''s Vienna Sausages, 18 Units / 130 g. Bought at a store in Jamaica on the day we deliver.', 2749, '/products/libby-s-vienna-sausages-18-units-130-g.jpg', false, 'canned-goods'),
  ('bumble-bee-pink-salmon-5-units-5-oz', 'Bumble Bee Pink Salmon', '5 Units / 5 oz', 'Bumble Bee Pink Salmon, 5 Units / 5 oz. Bought at a store in Jamaica on the day we deliver.', 1093, '/products/bumble-bee-pink-salmon-5-units-5-oz.jpg', false, 'canned-goods'),
  ('member-s-selection-fruit-cocktail-3-units-820-g', 'Member''s Selection Fruit Cocktail', '3 Units / 820 g', 'Member''s Selection Fruit Cocktail, 3 Units / 820 g. Bought at a store in Jamaica on the day we deliver.', 1099, '/products/member-s-selection-fruit-cocktail-3-units-820-g.jpg', false, 'canned-goods'),
  ('heinz-tomato-paste-3-15-kg-7-lb', 'Heinz Tomato Paste', '3.15 kg / 7 lb', 'Heinz Tomato Paste, 3.15 kg / 7 lb. Bought at a store in Jamaica on the day we deliver.', 1093, '/products/heinz-tomato-paste-3-15-kg-7-lb.jpg', false, 'canned-goods'),
  ('member-s-selection-cold-extracted-extra-virgin-olive-oil-2-l', 'Member''s Selection Cold Extracted Extra Virgin Olive Oil', '2 L', 'Member''s Selection Cold Extracted Extra Virgin Olive Oil, 2 L. Bought at a store in Jamaica on the day we deliver.', 2749, '/products/member-s-selection-cold-extracted-extra-virgin-olive-oil-2-l.jpg', true, 'cooking-oils'),
  ('member-s-selection-soybean-frying-oil-17-2-l', 'Member''s Selection Soybean Frying Oil', '17.2 L', 'Member''s Selection Soybean Frying Oil, 17.2 L. Bought at a store in Jamaica on the day we deliver.', 7812, '/products/member-s-selection-soybean-frying-oil-17-2-l.jpg', false, 'cooking-oils'),
  ('maggi-coconut-milk-powder-12-units-50-g', 'Maggi Coconut Milk Powder', '12 Units / 50 g', 'Maggi Coconut Milk Powder, 12 Units / 50 g. Bought at a store in Jamaica on the day we deliver.', 1093, '/products/maggi-coconut-milk-powder-12-units-50-g.jpg', false, 'pantry'),
  ('kendel-coconut-milk-powder-10-units-50-g', 'Kendel Coconut Milk Powder', '10 Units / 50 g', 'Kendel Coconut Milk Powder, 10 Units / 50 g. Bought at a store in Jamaica on the day we deliver.', 593, '/products/kendel-coconut-milk-powder-10-units-50-g.jpg', false, 'pantry'),
  ('swiss-penne-pasta-6-units-300-g', 'Swiss Penne Pasta', '6 Units / 300 g', 'Swiss Penne Pasta, 6 Units / 300 g. Bought at a store in Jamaica on the day we deliver.', 606, '/products/swiss-penne-pasta-6-units-300-g.jpg', false, 'pasta'),
  ('kraft-easy-mac-and-cheese-cups-12-units-58-g', 'Kraft Easy Mac and Cheese Cups', '12 Units / 58 g', 'Kraft Easy Mac and Cheese Cups, 12 Units / 58 g. Bought at a store in Jamaica on the day we deliver.', 2031, '/products/kraft-easy-mac-and-cheese-cups-12-units-58-g.jpg', false, 'pantry'),
  ('red-onion-1-36-kg-3-lb', 'Red Onion', '1.36 kg / 3 lb', 'Red Onion, 1.36 kg / 3 lb. Bought at a store in Jamaica on the day we deliver.', 424, '/products/red-onion-1-36-kg-3-lb.jpg', false, 'fresh-produce'),
  ('yellow-onion-1-36kg-3lb', 'Yellow Onion', '1.36 kg / 3 lb', 'Yellow Onion, 1.36 kg / 3 lb. Bought at a store in Jamaica on the day we deliver.', 468, '/products/yellow-onion-1-36kg-3lb.jpg', false, 'fresh-produce'),
  ('yellow-onion-4-54kg-10lb', 'Yellow Onion', '4.54 kg / 10 lb', 'Yellow Onion, 4.54 kg / 10 lb. Bought at a store in Jamaica on the day we deliver.', 1437, '/products/yellow-onion-4-54kg-10lb.jpg', false, 'fresh-produce'),
  ('ginger-907-g-2-lb', 'Ginger', '907 g / 2 lb', 'Ginger, 907 g / 2 lb. Bought at a store in Jamaica on the day we deliver.', 1249, '/products/ginger-907-g-2-lb.jpg', false, 'fresh-produce'),
  ('assorted-bell-pepper-1-kg-2-2-lb', 'Assorted Bell Pepper', '1 kg / 2.2 lb', 'Assorted Bell Pepper, 1 kg / 2.2 lb. Bought at a store in Jamaica on the day we deliver.', 1249, '/products/assorted-bell-pepper-1-kg-2-2-lb.jpg', false, 'fresh-produce'),
  ('anchor-unsalted-butter-454-g', 'Anchor Unsalted Butter', '454 g', 'Anchor Unsalted Butter, 454 g. Bought at a store in Jamaica on the day we deliver.', 749, '/products/anchor-unsalted-butter-454-g.jpg', false, 'dairy'),
  ('badia-cinnamon-powder', 'Badia Cinnamon Powder', '', 'Badia Cinnamon Powder. Bought at a store in Jamaica on the day we deliver.', 687, '/products/badia-cinnamon-powder.jpg', false, 'seasonings-and-spices'),
  ('badia-complete-seasoning-herbs-and-spices-mix', 'Badia Complete Seasoning', '', 'Badia Complete Seasoning. Bought at a store in Jamaica on the day we deliver.', 843, '/products/badia-complete-seasoning-herbs-and-spices-mix.jpg', false, 'seasonings-and-spices'),
  ('badia-tropical-seasoning-spice-mix-no-msg-793-8-28oz', 'Badia Tropical Seasoning, No MSG', '793.8 g / 28 oz', 'Badia Tropical Seasoning, No MSG, 793.8 g / 28 oz. Bought at a store in Jamaica on the day we deliver.', 937, '/products/badia-tropical-seasoning-spice-mix-no-msg-793-8-28oz.jpg', false, 'seasonings-and-spices'),
  ('badia-rotisserie-chicken-seasoning-623-7-g-22-oz', 'Badia Rotisserie Chicken Seasoning', '623.7 g / 22 oz', 'Badia Rotisserie Chicken Seasoning, 623.7 g / 22 oz. Bought at a store in Jamaica on the day we deliver.', 1031, '/products/badia-rotisserie-chicken-seasoning-623-7-g-22-oz.jpg', false, 'seasonings-and-spices'),
  ('badia-granulated-onion-566-9g-20oz', 'Badia Granulated Onion', '566.9 g / 20 oz', 'Badia Granulated Onion, 566.9 g / 20 oz. Bought at a store in Jamaica on the day we deliver.', 849, '/products/badia-granulated-onion-566-9g-20oz.jpg', false, 'seasonings-and-spices'),
  ('badia-granulated-garlic-680-g-24-oz', 'Badia Granulated Garlic', '680 g / 24 oz', 'Badia Granulated Garlic, 680 g / 24 oz. Bought at a store in Jamaica on the day we deliver.', 1374, '/products/badia-granulated-garlic-680-g-24-oz.jpg', false, 'seasonings-and-spices'),
  ('badia-parsley-flakes-85g-3oz', 'Badia Parsley Flakes', '85 g / 3 oz', 'Badia Parsley Flakes, 85 g / 3 oz. Bought at a store in Jamaica on the day we deliver.', 499, '/products/badia-parsley-flakes-85g-3oz.jpg', false, 'seasonings-and-spices'),
  ('badia-ground-nutmeg-453-6-1lb', 'Badia Ground Nutmeg', '453.6 g / 1 lb', 'Badia Ground Nutmeg, 453.6 g / 1 lb. Bought at a store in Jamaica on the day we deliver.', 1437, '/products/badia-ground-nutmeg-453-6-1lb.jpg', false, 'seasonings-and-spices'),
  ('badia-basil-leaves-113g-4oz', 'Badia Basil Leaves', '113 g / 4 oz', 'Badia Basil Leaves, 113 g / 4 oz. Bought at a store in Jamaica on the day we deliver.', 218, '/products/badia-basil-leaves-113g-4oz.jpg', false, 'seasonings-and-spices'),
  ('badia-ground-tumeric-453-6g-16oz', 'Badia Ground Turmeric', '453.6 g / 16 oz', 'Badia Ground Turmeric, 453.6 g / 16 oz. Bought at a store in Jamaica on the day we deliver.', 593, '/products/badia-ground-tumeric-453-6g-16oz.jpg', false, 'seasonings-and-spices'),
  ('badia-red-crushed-pepper-340g-12-oz', 'Badia Red Crushed Pepper', '340 g / 12 oz', 'Badia Red Crushed Pepper, 340 g / 12 oz. Bought at a store in Jamaica on the day we deliver.', 468, '/products/badia-red-crushed-pepper-340g-12-oz.jpg', false, 'seasonings-and-spices'),
  ('badia-lemon-pepper-ideal-for-special-recipes-680-4g-24-oz', 'Badia Lemon Pepper', '680.4 g / 24 oz', 'Badia Lemon Pepper, 680.4 g / 24 oz. Bought at a store in Jamaica on the day we deliver.', 718, '/products/badia-lemon-pepper-ideal-for-special-recipes-680-4g-24-oz.jpg', false, 'seasonings-and-spices'),
  ('badia-cayenne-pepper-453-6g-1lb', 'Badia Cayenne Pepper', '453.6 g / 1 lb', 'Badia Cayenne Pepper, 453.6 g / 1 lb. Bought at a store in Jamaica on the day we deliver.', 437, '/products/badia-cayenne-pepper-453-6g-1lb.jpg', false, 'seasonings-and-spices'),
  ('badia-adobo-with-pepper-907-g-32-oz', 'Badia Adobo with Pepper', '907 g / 32 oz', 'Badia Adobo with Pepper, 907 g / 32 oz. Bought at a store in Jamaica on the day we deliver.', 687, '/products/badia-adobo-with-pepper-907-g-32-oz.jpg', false, 'seasonings-and-spices'),
  ('badia-curry-powder-16-oz-453-6-g', 'Badia Curry Powder', '16 oz / 453.6 g', 'Badia Curry Powder, 16 oz / 453.6 g. Bought at a store in Jamaica on the day we deliver.', 656, '/products/badia-curry-powder-16-oz-453-6-g.jpg', false, 'seasonings-and-spices'),
  ('badia-seasoning-salt-32-oz-907-g', 'Badia Seasoning Salt', '32 oz / 907 g', 'Badia Seasoning Salt, 32 oz / 907 g. Bought at a store in Jamaica on the day we deliver.', 468, '/products/badia-seasoning-salt-32-oz-907-g.jpg', false, 'seasonings-and-spices'),
  ('member-s-selection-ground-paprika-453-g-16-oz', 'Member''s Selection Ground Paprika', '453 g / 16 oz', 'Member''s Selection Ground Paprika, 453 g / 16 oz. Bought at a store in Jamaica on the day we deliver.', 562, '/products/member-s-selection-ground-paprika-453-g-16-oz.jpg', false, 'seasonings-and-spices'),
  ('member-s-selection-cinnamon-sticks-227g-8-oz', 'Member''s Selection Cinnamon Sticks', '227 g / 8 oz', 'Member''s Selection Cinnamon Sticks, 227 g / 8 oz. Bought at a store in Jamaica on the day we deliver.', 937, '/products/member-s-selection-cinnamon-sticks-227g-8-oz.jpg', false, 'seasonings-and-spices'),
  ('member-s-selection-ground-black-pepper-453-g-16-oz', 'Member''s Selection Ground Black Pepper', '453 g / 16 oz', 'Member''s Selection Ground Black Pepper, 453 g / 16 oz. Bought at a store in Jamaica on the day we deliver.', 1499, '/products/member-s-selection-ground-black-pepper-453-g-16-oz.jpg', false, 'seasonings-and-spices'),
  ('maggi-season-up-all-purpose-seasoning-2-units-430-g-15-2-oz', 'Maggi Season-Up All Purpose Seasoning', '2 Units / 430 g', 'Maggi Season-Up All Purpose Seasoning, 2 Units / 430 g. Bought at a store in Jamaica on the day we deliver.', 1062, '/products/maggi-season-up-all-purpose-seasoning-2-units-430-g-15-2-oz.jpg', false, 'seasonings-and-spices'),
  ('maggi-season-up-chicken-seasoning', 'Maggi Season-Up Chicken Seasoning', '', 'Maggi Season-Up Chicken Seasoning. Bought at a store in Jamaica on the day we deliver.', 1062, '/products/maggi-season-up-chicken-seasoning.jpg', false, 'seasonings-and-spices'),
  ('walkerswood-mix-and-blenda-green-seasoning', 'Walkerswood Mix and Blenda Green Seasoning', '', 'Walkerswood Mix and Blenda Green Seasoning. Bought at a store in Jamaica on the day we deliver.', 499, '/products/walkerswood-mix-and-blenda-green-seasoning.jpg', false, 'seasonings-and-spices'),
  ('walkerswood-jerk-seasoning', 'Walkerswood Jerk Seasoning', '', 'Walkerswood Jerk Seasoning. Bought at a store in Jamaica on the day we deliver.', 499, '/products/walkerswood-jerk-seasoning.jpg', true, 'seasonings-and-spices'),
  ('island-spice-all-purpose-seasoning-907g', 'Island Spice All-Purpose Seasoning', '907 g', 'Island Spice All-Purpose Seasoning, 907 g. Bought at a store in Jamaica on the day we deliver.', 999, '/products/island-spice-all-purpose-seasoning-907g.jpg', false, 'seasonings-and-spices'),
  ('mccormick-italian-seasoning-classic-spice-blend-177g-6-25-oz', 'McCormick Italian Seasoning', '177 g / 6.25 oz', 'McCormick Italian Seasoning, 177 g / 6.25 oz. Bought at a store in Jamaica on the day we deliver.', 937, '/products/mccormick-italian-seasoning-classic-spice-blend-177g-6-25-oz.jpg', false, 'seasonings-and-spices'),
  ('grace-jerk-seasoning-with-honey-2-units-340g-12oz', 'Grace Jerk Seasoning with Honey', '2 Units / 340 g', 'Grace Jerk Seasoning with Honey, 2 Units / 340 g. Bought at a store in Jamaica on the day we deliver.', 593, '/products/grace-jerk-seasoning-with-honey-2-units-340g-12oz.jpg', false, 'seasonings-and-spices')
) as v (slug, name, size, description, price_cents, image_path, featured, aisle_slug)
join public.categories c on c.slug = 'groceries'
left join public.aisles a on a.category_id = c.id and a.slug = v.aisle_slug
on conflict (slug) do nothing;

-- 2. Exchange rate: J$160 to USD$1 for now. It moves daily with the Bank of Jamaica rate, so it
--    becomes an admin setting.
insert into public.settings (key, value) values ('exchange_rate', '{"jmd_per_usd": 160}')
on conflict (key) do update set value = excluded.value;

-- 3. Same-day cut-off: 3:00 PM, Jamaica time, in the two launch parishes.
update public.delivery_zones set cutoff_time = '15:00' where parish in ('St. Thomas', 'Kingston');

-- 4. Bank transfer details. Senders pay in US dollars, so the USD account leads.
insert into public.settings (key, value) values ('bank_transfer', '{
  "bank_name": "Bank of Nova Scotia (Scotiabank)",
  "account_name": "ShipEast Couriers & Bearer Service Ltd",
  "account_number": "970077",
  "branch": "New Kingston, branch 50575",
  "account_type": "US dollar account",
  "currency": "USD",
  "notes": "Paying in Jamaican dollars? Use the JMD account 970075 at the same branch."
}')
on conflict (key) do update set value = excluded.value;

-- 5. Contact: info@shipeastja.com, and his WhatsApp and phone 876-797-4301.
insert into public.settings (key, value) values
  ('contact', '{"email": "info@shipeastja.com", "phone": "18767974301", "whatsapp": "18767974301"}')
on conflict (key) do update set value = excluded.value;

-- 6. No Christmas Hamper this season.
update public.baskets set status = 'hidden' where slug = 'christmas-hamper';
