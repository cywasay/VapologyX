-- Customer accounts: orders placed while logged in belong to the account, a profile with saved details,
-- saved addresses for checkout, a wishlist, and the customer's own Loyalty Club points.
-- Customers only ever reach their own rows. Admin-only data (cost, profit, closing) is not touched.

-- 1. Orders remember the account that placed them (null for guest orders).
alter table public.orders add column if not exists user_id uuid references auth.users (id) on delete set null;
create index if not exists orders_user_idx on public.orders (user_id, created_at desc) where user_id is not null;

-- 2. Profile: name and mobile, used to fill checkout and to find the customer's Loyalty points.
create table if not exists public.customer_profiles (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  name text not null default '' check (char_length(name) <= 120),
  phone text check (phone is null or phone ~ '^03[0-9]{9}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists customer_profiles_set_updated_at on public.customer_profiles;
create trigger customer_profiles_set_updated_at before update on public.customer_profiles for each row execute function public.set_updated_at();

-- 3. Saved addresses (up to 10). Marking one as default unmarks the others.
create table if not exists public.customer_addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  label text not null default '' check (char_length(label) <= 40),
  address text not null check (char_length(address) between 8 and 300),
  city text not null check (char_length(city) between 2 and 100),
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists customer_addresses_user_idx on public.customer_addresses (user_id, created_at);

-- 4. Wishlist: products a customer saved for later (up to 200).
create table if not exists public.wishlist (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);
create index if not exists wishlist_product_idx on public.wishlist (product_id);

create or replace function public.customer_rows_limit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_table_name = 'customer_addresses' then
    if (select count(*) from public.customer_addresses where user_id = new.user_id) >= 10 then raise exception 'limit: addresses'; end if;
  elsif (select count(*) from public.wishlist where user_id = new.user_id) >= 200 then
    raise exception 'limit: wishlist';
  end if;
  return new;
end;
$$;
revoke all on function public.customer_rows_limit() from public, anon, authenticated;

create or replace function public.customer_address_default()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.is_default then
    update public.customer_addresses set is_default = false where user_id = new.user_id and id <> new.id and is_default;
  end if;
  return new;
end;
$$;
revoke all on function public.customer_address_default() from public, anon, authenticated;

drop trigger if exists customer_addresses_limit on public.customer_addresses;
create trigger customer_addresses_limit before insert on public.customer_addresses for each row execute function public.customer_rows_limit();
drop trigger if exists customer_addresses_default on public.customer_addresses;
create trigger customer_addresses_default after insert or update of is_default on public.customer_addresses for each row execute function public.customer_address_default();
drop trigger if exists wishlist_limit on public.wishlist;
create trigger wishlist_limit before insert on public.wishlist for each row execute function public.customer_rows_limit();

-- Row level security: each customer reads and changes only their own rows.
alter table public.customer_profiles enable row level security;
alter table public.customer_addresses enable row level security;
alter table public.wishlist enable row level security;
revoke all on table public.customer_profiles, public.customer_addresses, public.wishlist from anon, authenticated;
grant select, insert, update on table public.customer_profiles to authenticated;
grant select, insert, update, delete on table public.customer_addresses to authenticated;
grant select, insert, delete on table public.wishlist to authenticated;

drop policy if exists "Own profile" on public.customer_profiles;
create policy "Own profile" on public.customer_profiles for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "Own addresses" on public.customer_addresses;
create policy "Own addresses" on public.customer_addresses for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "Own wishlist" on public.wishlist;
create policy "Own wishlist" on public.wishlist for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- 5. The customer's own orders, newest first (the last 100).
create or replace function public.my_orders()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(public.order_json(o) order by o.created_at desc), '[]'::jsonb)
  from (
    select * from public.orders
    where auth.uid() is not null and user_id = auth.uid()
    order by created_at desc
    limit 100
  ) o
$$;
revoke all on function public.my_orders() from public, anon;
grant execute on function public.my_orders() to authenticated;

-- 6. The customer's Loyalty Club points. The mobile in the profile is not verified, so points are only shown
--    once this account has placed an order with that mobile (the same proof Track order asks for).
--    Notes typed by staff on adjustments are never shown.
create or replace function public.my_points()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_phone text;
  v_customer uuid;
begin
  if v_user is null then return null; end if;
  select phone into v_phone from public.customer_profiles where user_id = v_user;
  if v_phone is null then return jsonb_build_object('state', 'no_phone'); end if;
  if not exists (select 1 from public.orders where user_id = v_user and customer_phone = v_phone) then
    return jsonb_build_object('state', 'no_order', 'phone', v_phone);
  end if;
  select id into v_customer from public.loyalty_customers where phone = v_phone;
  if v_customer is null then return jsonb_build_object('state', 'not_member', 'phone', v_phone); end if;
  return jsonb_build_object(
    'state', 'member',
    'phone', v_phone,
    'shop', public.loyalty_balance(v_customer, 'shop'),
    'online', public.loyalty_balance(v_customer, 'online'),
    'history', coalesce((
      select jsonb_agg(jsonb_build_object(
        'date', e.created_at, 'channel', e.channel, 'kind', e.kind, 'points', e.points,
        'note', case when e.kind = 'adjust' then 'Changed by the shop' else e.note end
      ) order by e.created_at desc)
      from (select * from public.loyalty_entries where customer_id = v_customer order by created_at desc limit 20) e
    ), '[]'::jsonb)
  );
end;
$$;
revoke all on function public.my_points() from public, anon;
grant execute on function public.my_points() to authenticated;

-- 7. place_order: unchanged, except it records the account placing the order (auth.uid(), null for guests).
create or replace function public.place_order(draft jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  c jsonb := draft -> 'customer';
  d jsonb := draft -> 'delivery';
  v_name text := btrim(coalesce(c ->> 'name', ''));
  v_phone text := public.normalize_phone(c ->> 'phone');
  v_email text := btrim(coalesce(c ->> 'email', ''));
  v_method text := d ->> 'method';
  v_address text := btrim(coalesce(d ->> 'address', ''));
  v_city text := btrim(coalesce(d ->> 'city', ''));
  v_notes text := btrim(coalesce(d ->> 'notes', ''));
  v_payment text := draft ->> 'payment';
  item jsonb;
  prod public.products%rowtype;
  v_lines jsonb := '[]'::jsonb;
  v_used jsonb := '{}'::jsonb;
  v_qty integer;
  v_price integer;
  v_variety text;
  v_option jsonb;
  v_sub integer := 0;
  v_fee integer;
  v_rules public.store_settings;
  v_number text;
  v_alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_order public.orders;
  r record;
begin
  if jsonb_typeof(draft -> 'lines') is distinct from 'array' or jsonb_array_length(draft -> 'lines') not between 1 and 30 then
    raise exception 'invalid_order: lines';
  end if;
  if char_length(v_name) < 2 or char_length(v_name) > 120 then raise exception 'invalid_order: name'; end if;
  if v_phone is null then raise exception 'invalid_order: phone'; end if;
  if v_email <> '' and v_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then raise exception 'invalid_order: email'; end if;
  if v_method not in ('delivery', 'pickup') then raise exception 'invalid_order: method'; end if;
  if v_payment not in ('cod', 'transfer') then raise exception 'invalid_order: payment'; end if;
  if v_method = 'pickup' then
    v_address := '';
    v_city := '';
  elsif char_length(v_address) < 8 or char_length(v_city) < 2 then
    raise exception 'invalid_order: address';
  end if;
  v_notes := left(v_notes, 300);

  perform 1 from public.products
  where id in (select (value ->> 'productId')::uuid from jsonb_array_elements(draft -> 'lines'))
  order by id
  for update;

  for item in select value from jsonb_array_elements(draft -> 'lines') loop
    v_qty := (item ->> 'quantity')::integer;
    if v_qty is null or v_qty < 1 or v_qty > 20 then raise exception 'invalid_order: quantity'; end if;
    select * into prod from public.products where id = (item ->> 'productId')::uuid and is_published;
    if not found then raise exception 'unavailable: %', coalesce(item ->> 'productId', ''); end if;

    v_price := prod.price;
    v_variety := nullif(btrim(coalesce(item ->> 'variety', '')), '');
    if v_variety is not null then
      select value into v_option from jsonb_array_elements(prod.variants) where value ->> 'name' = v_variety limit 1;
      if v_option is null then raise exception 'unavailable: %', prod.name; end if;
      v_price := coalesce((v_option ->> 'price')::integer, prod.price);
    end if;

    v_used := jsonb_set(v_used, array[prod.id::text], to_jsonb(coalesce((v_used ->> prod.id::text)::integer, 0) + v_qty));
    if prod.stock is not null and prod.stock < (v_used ->> prod.id::text)::integer then
      raise exception 'out_of_stock: %', prod.name;
    end if;

    v_sub := v_sub + v_price * v_qty;
    v_lines := v_lines || jsonb_build_object(
      'productId', prod.id, 'slug', prod.slug, 'name', prod.name, 'variety', v_variety,
      'unitPrice', v_price, 'quantity', v_qty, 'category', prod.category, 'type', prod.type,
      'color', prod.color, 'image_url', prod.image_url
    );
  end loop;

  perform set_config('app.stock_reason', 'order', true);
  for r in select key, value from jsonb_each_text(v_used) loop
    update public.products set stock = stock - r.value::integer where id = r.key::uuid and stock is not null;
  end loop;

  select * into v_rules from public.store_settings where id = 1;
  v_fee := case when v_method = 'delivery' and v_sub > 0 and v_sub < coalesce(v_rules.free_delivery_from, 10000)
                then coalesce(v_rules.delivery_fee, 250) else 0 end;

  loop
    v_number := 'VX-' || (select string_agg(substr(v_alphabet, 1 + floor(random() * 32)::integer, 1), '') from generate_series(1, 6));
    exit when not exists (select 1 from public.orders where number = v_number);
  end loop;

  insert into public.orders (number, customer_name, customer_phone, customer_email, delivery_method, address, city, notes, payment, lines, subtotal, delivery_fee, total, user_id)
  values (v_number, v_name, v_phone, v_email, v_method, v_address, v_city, v_notes, v_payment, v_lines, v_sub, v_fee, v_sub + v_fee, auth.uid())
  returning * into v_order;

  return public.order_json(v_order);
end;
$$;
