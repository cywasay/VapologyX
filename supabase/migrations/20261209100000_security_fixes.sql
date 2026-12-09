-- Security fixes from the December 2026 review.
--
-- 1. My points: a customer's points (and their history) only show once the shop has confirmed an order from this
--    account with that phone. Before, any order counted, so someone could place a fake order with a stranger's phone
--    and see the stranger's points and order numbers. The shop confirms every order by calling that phone, so a fake
--    one never gets confirmed. History notes also stop showing order numbers that belong to someone else.
--
-- 2. Order limits: place_order is open to everyone and every order holds stock, so a script could empty the shelves
--    with fake orders. A trigger now refuses a new order when the same phone already has 3 unconfirmed orders or 6 in
--    the last hour, or the same connection (hashed IP, like the contact form) placed 8 in the last hour. The error
--    rolls back the whole order, including the stock it took.

-- 1. My points ---------------------------------------------------------------------------------------------------------
create or replace function public.my_points()
 returns jsonb
 language plpgsql
 stable security definer
 set search_path to ''
as $function$
declare
  v_user uuid := auth.uid();
  v_phone text;
  v_customer uuid;
begin
  if v_user is null then return null; end if;
  select phone into v_phone from public.customer_profiles where user_id = v_user;
  if v_phone is null then return jsonb_build_object('state', 'no_phone'); end if;
  if not exists (
    select 1 from public.orders
    where user_id = v_user and customer_phone = v_phone and status in ('confirmed', 'shipped', 'delivered')
  ) then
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
        'note', case
          when e.kind = 'adjust' then 'Changed by the shop'
          -- The order's own note (with its number) only when the order was placed from this account.
          when e.order_id is not null then case when o.user_id = v_user then e.note else 'Online order' end
          when e.sale_id is not null then 'Shop purchase'
          else ''
        end
      ) order by e.created_at desc)
      from (select * from public.loyalty_entries where customer_id = v_customer order by created_at desc limit 20) e
      left join public.orders o on o.id = e.order_id
    ), '[]'::jsonb)
  );
end;
$function$;

-- 2. Order limits ------------------------------------------------------------------------------------------------------
alter table public.orders add column if not exists sender_hash text;
create index if not exists orders_sender_idx on public.orders (sender_hash, created_at desc) where sender_hash is not null;
create index if not exists orders_phone_created_idx on public.orders (customer_phone, created_at desc);

create or replace function public.orders_rate_limit()
 returns trigger
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare
  v_headers jsonb := coalesce(nullif(current_setting('request.headers', true), '')::jsonb, '{}'::jsonb);
  v_ip text := btrim(split_part(coalesce(v_headers ->> 'cf-connecting-ip', v_headers ->> 'x-forwarded-for', v_headers ->> 'x-real-ip', ''), ',', 1));
begin
  new.sender_hash := case when v_ip = '' then null else md5('vx-order:' || v_ip) end;
  -- One phone at a time, so two orders sent at the same moment can't both slip under the limit.
  perform pg_advisory_xact_lock(hashtext('vx-order:' || new.customer_phone));
  if (select count(*) from public.orders where customer_phone = new.customer_phone and status = 'placed') >= 3
     or (select count(*) from public.orders where customer_phone = new.customer_phone and created_at > now() - interval '1 hour') >= 6
     or (new.sender_hash is not null
         and (select count(*) from public.orders where sender_hash = new.sender_hash and created_at > now() - interval '1 hour') >= 8) then
    raise exception 'too_many_orders' using errcode = 'P0001';
  end if;
  return new;
end;
$function$;

revoke all on function public.orders_rate_limit() from public, anon, authenticated;

drop trigger if exists orders_rate_limit on public.orders;
create trigger orders_rate_limit before insert on public.orders
  for each row execute function public.orders_rate_limit();
