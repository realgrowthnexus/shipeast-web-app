-- 0021: Staff run orders from the admin panel (January 2027 launch).
--
-- Until the driver app is built, the admin (or a staff member) does each step of an order
-- from /admin/orders: confirm a bank transfer, confirm the order, take it on as the driver,
-- photograph the till receipt and the door. Staff could already read and update every order;
-- these policies also let them add the two proof photos. The order lifecycle trigger still
-- refuses "shopped" without a receipt photo and "delivered" without a door photo and the
-- receiver's name, whoever makes the change.
--
-- orders.receipt_total_cents holds the till receipt total in Jamaican cents (J$ x 100), as
-- printed on the receipt. Adds policies only, so it is safe to run before or after the code.

drop policy if exists "order_photos: staff adds" on public.order_photos;
create policy "order_photos: staff adds" on public.order_photos for insert to authenticated
  with check (public.is_staff() and taken_by = auth.uid());

-- Proof photos live in a folder named after the order id: <order_id>/<file>.
drop policy if exists "proof photos: staff upload" on storage.objects;
create policy "proof photos: staff upload" on storage.objects for insert to authenticated
  with check (
    bucket_id in ('receipts', 'door-photos')
    and public.is_staff()
    and exists (
      select 1 from public.orders o where o.id::text = (storage.foldername(name))[1]
    )
  );
