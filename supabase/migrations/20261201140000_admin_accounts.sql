-- Admin → Customers → Accounts: everyone who registered on the website (admins left out), with their saved details
-- and orders. Read only. Admin only.

-- One page of accounts, newest first. Search matches email, name or mobile.
create or replace function public.admin_accounts(p_search text default '', p_offset integer default 0, p_limit integer default 20)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_search text := btrim(coalesce(p_search, ''));
  v_digits text := regexp_replace(coalesce(p_search, ''), '\D', '', 'g');
  v_total integer;
  v_items jsonb;
begin
  perform public.require_admin();
  p_offset := greatest(coalesce(p_offset, 0), 0);
  p_limit := least(greatest(coalesce(p_limit, 20), 1), 100);

  with found as (
    select u.id, coalesce(u.email, '') email, coalesce(nullif(p.name, ''), u.raw_user_meta_data ->> 'name', '') as name,
      coalesce(p.phone, '') phone, u.created_at, u.email_confirmed_at is not null confirmed
    from auth.users u
    left join public.customer_profiles p on p.user_id = u.id
    where coalesce(u.raw_app_meta_data ->> 'role', '') <> 'admin'
      and u.deleted_at is null
  ), matched as (
    select * from found f
    where v_search = ''
      or f.email ilike '%' || v_search || '%'
      or f.name ilike '%' || v_search || '%'
      or (length(v_digits) >= 3 and f.phone like '%' || v_digits || '%')
  ), page as (
    select * from matched order by created_at desc offset p_offset limit p_limit
  )
  select
    (select count(*) from matched),
    coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', f.id, 'email', f.email, 'name', f.name, 'phone', f.phone, 'confirmed', f.confirmed,
        'joined', to_char(f.created_at at time zone 'Asia/Karachi', 'DD Mon YYYY'),
        'orders', coalesce(o.orders, 0), 'spent', coalesce(o.spent, 0),
        'lastOrder', case when o.last is null then null else to_char(o.last at time zone 'Asia/Karachi', 'DD Mon YYYY') end
      ) order by f.created_at desc)
      from page f
      left join lateral (
        select count(*) orders, sum(total) filter (where status = 'delivered') spent, max(created_at) last
        from public.orders where user_id = f.id
      ) o on true
    ), '[]'::jsonb)
  into v_total, v_items;

  return jsonb_build_object('total', v_total, 'items', v_items);
end;
$$;
revoke all on function public.admin_accounts(text, integer, integer) from public, anon;
grant execute on function public.admin_accounts(text, integer, integer) to authenticated;

-- One account: saved details, addresses and the last 50 orders.
create or replace function public.admin_account(p_user uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v jsonb;
begin
  perform public.require_admin();
  select jsonb_build_object(
    'id', u.id, 'email', coalesce(u.email, ''), 'confirmed', u.email_confirmed_at is not null,
    'name', coalesce(nullif(p.name, ''), u.raw_user_meta_data ->> 'name', ''), 'phone', coalesce(p.phone, ''),
    'joined', to_char(u.created_at at time zone 'Asia/Karachi', 'DD Mon YYYY'),
    'lastLogin', case when u.last_sign_in_at is null then null else to_char(u.last_sign_in_at at time zone 'Asia/Karachi', 'DD Mon YYYY, HH24:MI') end,
    'wishlist', (select count(*) from public.wishlist w where w.user_id = u.id),
    'addresses', coalesce((
      select jsonb_agg(jsonb_build_object('label', a.label, 'address', a.address, 'city', a.city, 'isDefault', a.is_default) order by a.is_default desc, a.created_at)
      from public.customer_addresses a where a.user_id = u.id
    ), '[]'::jsonb),
    'orders', coalesce((
      select jsonb_agg(jsonb_build_object('id', o.id, 'number', o.number, 'status', o.status, 'total', o.total,
        'date', to_char(o.created_at at time zone 'Asia/Karachi', 'DD Mon YYYY')) order by o.created_at desc)
      from (select * from public.orders where user_id = u.id order by created_at desc limit 50) o
    ), '[]'::jsonb)
  ) into v
  from auth.users u
  left join public.customer_profiles p on p.user_id = u.id
  where u.id = p_user and coalesce(u.raw_app_meta_data ->> 'role', '') <> 'admin';
  if v is null then raise exception 'not_found'; end if;
  return v;
end;
$$;
revoke all on function public.admin_account(uuid) from public, anon;
grant execute on function public.admin_account(uuid) to authenticated;
