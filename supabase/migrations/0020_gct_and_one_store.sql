-- 0020: GCT on items and one store per order (Derion's answers, December 2026).
--
-- Run it only after the code that sends `expect.tax_cents` is live (PR for this migration):
-- from then on checkout adds 15% GCT on the items, after any promo, never on delivery, and an
-- order holds items from one store only (PriceSmart or Gibbo Trading). Safe to run more than once.

-- Orders keep the GCT they were charged, and the rate at the time.
alter table public.orders add column if not exists tax_cents int not null default 0;
alter table public.orders add column if not exists tax_percent numeric(5, 2) not null default 0;
alter table public.orders drop constraint if exists orders_tax_cents_check;
alter table public.orders add constraint orders_tax_cents_check check (tax_cents >= 0);
alter table public.orders drop constraint if exists orders_check;
alter table public.orders add constraint orders_check
  check (total_cents = subtotal_cents - discount_cents + tax_cents + delivery_fee_cents);

-- 15% GCT; Derion changes it in Admin -> Rate, markup and GCT.
insert into public.settings (key, value) values ('tax', '{"percent": 15}')
on conflict (key) do nothing;

-- create_order from 0017, now adding GCT and holding each order to one store.
create or replace function public.create_order(p jsonb)
returns table (order_no text, tracking_token text)
language plpgsql security definer set search_path = '' as $$
declare
  v_zone public.delivery_zones;
  v_area public.delivery_areas;
  v_fee int;
  v_rate numeric;
  v_promo public.promo_codes;
  v_line jsonb;
  v_qty int;
  v_unit int;
  v_name text;
  v_size text;
  v_subtotal int := 0;
  v_discount int := 0;
  v_total int;
  v_items jsonb := '[]'::jsonb;
  v_tax int := 0;
  v_tax_pct numeric := 0;
  v_store text;
  v_line_store text;
  v_order_id uuid;
  v_sort int := 0;
  v_today date := (now() at time zone 'America/Jamaica')::date;
  v_email text := lower(btrim(p #>> '{sender,email}'));
begin
  if jsonb_array_length(coalesce(p -> 'lines', '[]'::jsonb)) = 0 then
    raise exception 'EMPTY' using errcode = 'P0001';
  end if;

  select * into v_zone from public.delivery_zones z
  where z.id = (p ->> 'zone_id')::uuid and z.active;
  if not found then
    raise exception 'ZONE_CLOSED' using errcode = 'P0001';
  end if;

  -- A parish with communities charges the community's J$ fee at today's rate; the app works
  -- it out the same way (areaFeeCents). Other parishes charge their flat fee.
  v_fee := v_zone.fee_cents;
  if exists (select 1 from public.delivery_areas a where a.zone_id = v_zone.id and a.active) then
    select * into v_area from public.delivery_areas a
    where a.id = nullif(p ->> 'area_id', '')::uuid and a.zone_id = v_zone.id and a.active;
    if not found then
      raise exception 'AREA_CLOSED' using errcode = 'P0001';
    end if;
    select (s.value ->> 'jmd_per_usd')::numeric into v_rate
    from public.settings s where s.key = 'exchange_rate';
    if coalesce(v_rate, 0) <= 0 then
      raise exception 'UNKNOWN' using errcode = 'P0001';
    end if;
    v_fee := round(v_area.fee_jmd * 100.0 / v_rate)::int;
  end if;

  if (p ->> 'delivery_date')::date < v_today then
    raise exception 'DATE_PASSED' using errcode = 'P0001';
  end if;

  -- Price every line from the catalogue.
  for v_line in select * from jsonb_array_elements(p -> 'lines') loop
    v_qty := (v_line ->> 'quantity')::int;
    if v_qty is null or v_qty < 1 or v_qty > 20 then
      raise exception 'BAD_QUANTITY' using errcode = 'P0001';
    end if;

    if v_line ->> 'kind' = 'product' then
      select pr.price_cents, pr.name, pr.size, pr.store into v_unit, v_name, v_size, v_line_store
      from public.products pr
      where pr.id = (v_line ->> 'id')::uuid and pr.status = 'visible';
    elsif v_line ->> 'kind' = 'basket' then
      select b.price_cents, b.name,
             'Ready-made basket, ' || (select sum(bi.quantity) from public.basket_items bi where bi.basket_id = b.id) || ' items'
      into v_unit, v_name, v_size
      from public.baskets b
      where b.id = (v_line ->> 'id')::uuid and b.status = 'visible'
        and not exists (
          select 1 from public.basket_items bi join public.products pr on pr.id = bi.product_id
          where bi.basket_id = b.id and pr.status <> 'visible'
        );
    else
      raise exception 'BAD_LINE' using errcode = 'P0001';
    end if;

    if v_unit is null then
      raise exception 'ITEM_UNAVAILABLE' using errcode = 'P0001';
    end if;

    -- A ready-made basket is bought where its products are.
    if v_line ->> 'kind' = 'basket' then
      select min(pr.store) into v_line_store
      from public.basket_items bi join public.products pr on pr.id = bi.product_id
      where bi.basket_id = (v_line ->> 'id')::uuid;
    end if;
    -- Each order is bought at one store; a second store is a separate order.
    if v_line_store is not null then
      if v_store is null then
        v_store := v_line_store;
      elsif v_store <> v_line_store then
        raise exception 'MIXED_STORES' using errcode = 'P0001';
      end if;
    end if;

    v_subtotal := v_subtotal + v_unit * v_qty;
    v_items := v_items || jsonb_build_object(
      'kind', v_line ->> 'kind', 'id', v_line ->> 'id', 'name', v_name, 'size', v_size,
      'unit', v_unit, 'quantity', v_qty, 'sort', v_sort
    );
    v_sort := v_sort + 1;
    v_unit := null;
    v_line_store := null;
  end loop;

  if v_subtotal < v_zone.min_order_cents then
    raise exception 'BELOW_MINIMUM' using errcode = 'P0001';
  end if;

  -- Promo code: same rules as the basket page, plus usage limits that only the database knows.
  if coalesce(p ->> 'promo_code', '') <> '' then
    select * into v_promo from public.promo_codes pc
    where pc.code = upper(btrim(p ->> 'promo_code')) and pc.active
      and (pc.starts_at is null or pc.starts_at <= now())
      and (pc.ends_at is null or pc.ends_at > now())
    for update;
    if not found or v_subtotal < v_promo.min_order_cents then
      raise exception 'PROMO_INVALID' using errcode = 'P0001';
    end if;
    if v_promo.max_uses is not null
       and (select count(*) from public.promo_redemptions r where r.promo_code_id = v_promo.id) >= v_promo.max_uses then
      raise exception 'PROMO_USED_UP' using errcode = 'P0001';
    end if;
    if (select count(*) from public.promo_redemptions r
        where r.promo_code_id = v_promo.id and lower(r.sender_email) = v_email) >= v_promo.max_uses_per_customer then
      raise exception 'PROMO_ALREADY_USED' using errcode = 'P0001';
    end if;
    v_discount := least(
      v_subtotal,
      coalesce(round(v_subtotal * v_promo.percent_off / 100.0)::int, v_promo.amount_off_cents)
    );
  end if;

  -- GCT on the items after the discount, never on delivery (Derion, December 2026).
  select coalesce((s.value ->> 'percent')::numeric, 0) into v_tax_pct
  from public.settings s where s.key = 'tax';
  v_tax_pct := coalesce(v_tax_pct, 0);
  if v_tax_pct > 0 and v_subtotal - v_discount > 0 then
    v_tax := round((v_subtotal - v_discount) * v_tax_pct / 100.0)::int;
  end if;

  v_total := v_subtotal - v_discount + v_tax + v_fee;

  if (p #>> '{expect,subtotal_cents}')::int is distinct from v_subtotal
     or (p #>> '{expect,discount_cents}')::int is distinct from v_discount
     or coalesce((p #>> '{expect,tax_cents}')::int, 0) is distinct from v_tax
     or (p #>> '{expect,delivery_fee_cents}')::int is distinct from v_fee
     or (p #>> '{expect,total_cents}')::int is distinct from v_total then
    raise exception 'PRICE_CHANGED' using errcode = 'P0001';
  end if;

  insert into public.orders (
    customer_id, sender_name, sender_email, sender_phone,
    recipient_name, recipient_phone, street, community, parish, landmark, delivery_notes,
    zone_id, area_id, delivery_date, substitution_rule, gift_message,
    subtotal_cents, delivery_fee_cents, discount_cents, tax_cents, tax_percent, total_cents, jmd_per_usd,
    promo_code_id, payment_method
  ) values (
    nullif(p ->> 'customer_id', '')::uuid,
    p #>> '{sender,name}', v_email, nullif(p #>> '{sender,phone}', ''),
    p #>> '{recipient,name}', p #>> '{recipient,phone}', p #>> '{recipient,street}',
    coalesce(v_area.name, p #>> '{recipient,community}'), v_zone.parish, coalesce(p #>> '{recipient,landmark}', ''),
    coalesce(p #>> '{recipient,notes}', ''),
    v_zone.id, v_area.id, (p ->> 'delivery_date')::date, (p ->> 'substitution_rule')::public.substitution_rule,
    nullif(p ->> 'gift_message', ''),
    v_subtotal, v_fee, v_discount, v_tax, v_tax_pct, v_total, (p ->> 'jmd_per_usd')::numeric,
    v_promo.id, (p ->> 'payment_method')::public.payment_method
  )
  returning id into v_order_id;

  insert into public.order_items (order_id, product_id, basket_id, name, size, unit_price_cents, quantity, sort)
  select v_order_id,
         case when i ->> 'kind' = 'product' then (i ->> 'id')::uuid end,
         case when i ->> 'kind' = 'basket' then (i ->> 'id')::uuid end,
         i ->> 'name', i ->> 'size', (i ->> 'unit')::int, (i ->> 'quantity')::int, (i ->> 'sort')::int
  from jsonb_array_elements(v_items) i;

  if v_promo.id is not null then
    insert into public.promo_redemptions (promo_code_id, order_id, customer_id, sender_email)
    values (v_promo.id, v_order_id, nullif(p ->> 'customer_id', '')::uuid, v_email);
  end if;

  return query select o.order_no, o.tracking_token from public.orders o where o.id = v_order_id;
end $$;

revoke all on function public.create_order(jsonb) from public, anon, authenticated;
grant execute on function public.create_order(jsonb) to service_role;

-- order_for_sender from 0011, with the GCT lines for the order pages and receipt.
create or replace function public.order_for_sender(token text)
returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'order_no', o.order_no,
    'token', o.tracking_token,
    'status', o.status,
    'payment_method', o.payment_method,
    'payment_status', o.payment_status,
    'sender_email', o.sender_email,
    'recipient_name', o.recipient_name,
    'community', o.community,
    'parish', o.parish,
    'delivery_date', o.delivery_date,
    'substitution_rule', o.substitution_rule,
    'gift_message', o.gift_message,
    'subtotal_cents', o.subtotal_cents,
    'delivery_fee_cents', o.delivery_fee_cents,
    'discount_cents', o.discount_cents,
    'tax_cents', o.tax_cents,
    'tax_percent', o.tax_percent,
    'total_cents', o.total_cents,
    'jmd_per_usd', o.jmd_per_usd,
    'receipt_total_cents', o.receipt_total_cents,
    'receiver_name', o.receiver_name,
    'driver_first_name', nullif(split_part(p.full_name, ' ', 1), ''),
    'created_at', o.created_at,
    'paid_at', o.paid_at,
    'delivered_at', o.delivered_at,
    'items', coalesce((
      select jsonb_agg(jsonb_build_object(
        'name', i.name, 'size', i.size, 'quantity', i.quantity, 'unit_price_cents', i.unit_price_cents,
        'outcome', i.outcome, 'substitute_note', i.substitute_note, 'refund_cents', i.refund_cents
      ) order by i.sort)
      from public.order_items i where i.order_id = o.id
    ), '[]'::jsonb),
    'events', coalesce((
      select jsonb_agg(jsonb_build_object('status', e.to_status, 'at', e.created_at) order by e.created_at, e.id)
      from public.order_events e where e.order_id = o.id
    ), '[]'::jsonb),
    'photos', coalesce((
      select jsonb_agg(jsonb_build_object('kind', ph.kind, 'path', ph.storage_path, 'at', ph.created_at) order by ph.created_at desc)
      from public.order_photos ph where ph.order_id = o.id
    ), '[]'::jsonb)
  )
  from public.orders o
  left join public.profiles p on p.id = o.driver_id
  where length(token) >= 32 and o.tracking_token = token
$$;
