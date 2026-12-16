-- Daily closing: a report for any day (laid out like the owner's Excel), and closing a day that was missed.
-- A day is the shop's calendar day in Asia/Karachi. Also: a month can only be locked once it is over.

-- 1. Which day an action belongs to. Empty means today. Refuses future days, locked days and days of a locked month.
drop function if exists public.open_day();
create function public.open_day(p_day date default null)
returns public.counter_days
language plpgsql
security definer
set search_path = ''
as $$
declare
  d date := coalesce(p_day, public.shop_day());
  v_day public.counter_days;
begin
  if d > public.shop_day() then raise exception 'invalid_day'; end if;
  if exists (select 1 from public.month_closings where month = date_trunc('month', d)::date and locked_at is not null) then raise exception 'month_locked'; end if;
  insert into public.counter_days (day) values (d) on conflict (day) do nothing;
  select * into v_day from public.counter_days where day = d for update;
  if v_day.locked_at is not null then raise exception 'day_locked'; end if;
  return v_day;
end;
$$;

-- 2. The drawer and expense actions take an optional day. Without one they work on today, as before.
drop function if exists public.counter_set_opening(integer);
create function public.counter_set_opening(p_amount integer, p_day date default null)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare v_day public.counter_days;
begin
  perform public.require_admin();
  v_day := public.open_day(p_day);
  if p_amount is null or p_amount < 0 or p_amount > 100000000 then raise exception 'invalid_opening'; end if;
  update public.counter_days set opening_cash = p_amount where day = v_day.day;
  return p_amount;
end;
$$;

drop function if exists public.counter_add_cash_out(integer, text);
create function public.counter_add_cash_out(p_amount integer, p_note text, p_day date default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_day public.counter_days;
  v_out public.cash_outs;
begin
  perform public.require_admin();
  v_day := public.open_day(p_day);
  if p_amount is null or p_amount < 1 or p_amount > 100000000 then raise exception 'invalid_cash_out'; end if;
  insert into public.cash_outs (day, amount, note, created_by)
  values (v_day.day, p_amount, left(coalesce(nullif(btrim(p_note), ''), 'Cash out'), 120), auth.uid())
  returning * into v_out;
  return jsonb_build_object('id', v_out.id, 'amount', v_out.amount, 'note', v_out.note);
end;
$$;

create or replace function public.counter_remove_cash_out(p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare d date;
begin
  perform public.require_admin();
  select day into d from public.cash_outs where id = p_id and removed_at is null;
  if d is null then raise exception 'not_found'; end if;
  perform public.open_day(d);
  update public.cash_outs set removed_at = now() where id = p_id and removed_at is null;
end;
$$;

drop function if exists public.counter_add_expense(text, integer, text, boolean);
create function public.counter_add_expense(p_kind text, p_amount integer, p_note text, p_from_drawer boolean, p_day date default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_day public.counter_days;
  v_row public.expenses;
begin
  perform public.require_admin();
  v_day := public.open_day(p_day);
  if p_kind is null or p_kind not in ('Food', 'Tea', 'PTCL', 'Tissue', 'Freshner', 'Key', 'Exp', 'Ship', 'Shipping', 'CMC Tax', 'Elite Tax') then raise exception 'invalid_expense: kind'; end if;
  if p_amount is null or p_amount < 1 or p_amount > 100000000 then raise exception 'invalid_expense: amount'; end if;
  insert into public.expenses (day, kind, amount, note, from_drawer, created_by)
  values (v_day.day, p_kind, p_amount, left(btrim(coalesce(p_note, '')), 120), coalesce(p_from_drawer, true), auth.uid())
  returning * into v_row;
  return jsonb_build_object('id', v_row.id, 'kind', v_row.kind, 'amount', v_row.amount, 'note', v_row.note, 'fromDrawer', v_row.from_drawer);
end;
$$;

create or replace function public.counter_remove_expense(p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare d date;
begin
  perform public.require_admin();
  select day into d from public.expenses where id = p_id and removed_at is null;
  if d is null then raise exception 'not_found'; end if;
  perform public.open_day(d);
  update public.expenses set removed_at = now() where id = p_id and removed_at is null;
end;
$$;

-- The drawer's sums for one day. Closing a day and the daily report both use these, so they can never disagree.
create or replace function public.day_drawer(p_day date)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with span as (select public.day_start(p_day) as f, public.day_start(p_day + 1) as t),
  pays as (
    select s.pay, sum(s.total)::integer as total from public.sales s, span
    where s.created_at >= span.f and s.created_at < span.t and s.voided_at is null group by s.pay
  ),
  sums as (
    select
      coalesce((select opening_cash from public.counter_days where day = p_day), 0) as opening,
      coalesce((select sum(total) from pays where lower(pay) = 'cash'), 0)::integer as cash,
      coalesce((select sum(e.amount) from public.refill_entries e, span where e.undone_at is null and e.created_at >= span.f and e.created_at < span.t), 0)::integer as refills,
      coalesce((select sum(amount) from public.cash_outs where day = p_day and removed_at is null), 0)::integer as outs,
      coalesce((select sum(amount) from public.expenses where day = p_day and removed_at is null), 0)::integer as exp_all,
      coalesce((select sum(amount) from public.expenses where day = p_day and removed_at is null and from_drawer), 0)::integer as exp_drawer
  )
  select jsonb_build_object(
    'opening', opening, 'salesByPay', coalesce((select jsonb_object_agg(pay, total) from pays), '{}'::jsonb), 'refills', refills,
    'cashOuts', outs, 'expenses', exp_all, 'expensesFromDrawer', exp_drawer, 'expected', opening + cash + refills - outs - exp_drawer)
  from sums
$$;

drop function if exists public.counter_close_day(integer);
create function public.counter_close_day(p_counted integer, p_day date default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_day public.counter_days;
  v_sums jsonb;
  v_expected integer;
begin
  perform public.require_admin();
  v_day := public.open_day(p_day);
  if p_counted is null or p_counted < 0 or p_counted > 100000000 then raise exception 'invalid_count'; end if;
  v_sums := public.day_drawer(v_day.day);
  v_expected := (v_sums ->> 'expected')::integer;
  update public.counter_days
  set closed_at = now(), closed_by = auth.uid(), counted_cash = p_counted, expected_cash = v_expected, difference = p_counted - v_expected,
      summary = v_sums - 'expected'
  where day = v_day.day;
  return jsonb_build_object('counted', p_counted, 'expected', v_expected, 'difference', p_counted - v_expected);
end;
$$;

drop function if exists public.counter_lock_day();
create function public.counter_lock_day(p_day date default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare v_day public.counter_days;
begin
  perform public.require_admin();
  v_day := public.open_day(p_day);
  if v_day.closed_at is null then raise exception 'close_first'; end if;
  update public.counter_days set locked_at = now(), locked_by = auth.uid() where day = v_day.day;
  return jsonb_build_object('locked', true);
end;
$$;

-- 3. Sales, cost and profit between two days (p_to is not included). These are the same sums month_figures uses,
-- so the days of a month always add up to the month.
create or replace function public.range_figures(p_from date, p_to date)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with span as (select public.day_start(p_from) as f, public.day_start(p_to) as t),
  lines as (
    select coalesce(p.category, 'device') as category,
           l.unit_price * l.quantity * (case when s.list_total > 0 then s.total::numeric / s.list_total else 1 end) as sell,
           l.unit_cost * l.quantity as cost
    from public.sale_lines l
    join public.sales s on s.id = l.sale_id
    cross join span
    left join public.products p on p.id = l.product_id
    where s.voided_at is null and s.created_at >= span.f and s.created_at < span.t
  ),
  shop as (
    select coalesce(sum(sell) filter (where category in ('device', 'disposable')), 0) as hw_sell, coalesce(sum(cost) filter (where category in ('device', 'disposable')), 0) as hw_cost,
           coalesce(sum(sell) filter (where category = 'bottle'), 0) as bt_sell, coalesce(sum(cost) filter (where category = 'bottle'), 0) as bt_cost,
           coalesce(sum(sell) filter (where category = 'coil'), 0) as co_sell, coalesce(sum(cost) filter (where category = 'coil'), 0) as co_cost
    from lines
  ),
  other as (
    select
      coalesce((select sum(e.amount) from public.refill_entries e, span where e.undone_at is null and e.created_at >= span.f and e.created_at < span.t), 0)::numeric as refills,
      coalesce((select sum(b.cost) from public.refill_bottles b, span where b.opened_at >= span.f and b.opened_at < span.t), 0)::numeric as bottles_opened,
      coalesce((select sum(amount) from public.expenses where removed_at is null and day >= p_from and day < p_to and kind in ('Shipping', 'CMC Tax', 'Elite Tax')), 0)::numeric as taxes,
      coalesce((select sum(amount) from public.expenses where removed_at is null and day >= p_from and day < p_to and kind not in ('Shipping', 'CMC Tax', 'Elite Tax')), 0)::numeric as direct,
      coalesce((select sum(-m.change * m.unit_cost) from public.stock_moves m, span where m.reason = 'writeoff' and m.created_at >= span.f and m.created_at < span.t), 0)::numeric as writeoffs,
      coalesce((select sum(m.change * m.unit_cost) from public.stock_moves m, span where m.reason = 'restock' and m.created_at >= span.f and m.created_at < span.t), 0)::numeric as restock
  ),
  web as (
    select coalesce(sum(o.subtotal + o.delivery_fee - o.points_used), 0)::numeric as sell, coalesce(sum(o.cost), 0)::numeric as cost, count(*) as n
    from public.orders o, span where o.status = 'delivered' and o.delivered_at >= span.f and o.delivered_at < span.t
  )
  select jsonb_build_object(
    'hardware', jsonb_build_object('sales', hw_sell + refills, 'cost', hw_cost + taxes + bottles_opened, 'profit', hw_sell + refills - hw_cost - taxes - bottles_opened),
    'cashAdjustment', jsonb_build_object('sales', refills, 'cost', taxes + bottles_opened, 'refills', refills, 'taxes', taxes, 'bottlesOpened', bottles_opened),
    'bottles', jsonb_build_object('sales', bt_sell, 'cost', bt_cost, 'profit', bt_sell - bt_cost),
    'coils', jsonb_build_object('sales', co_sell, 'cost', co_cost, 'profit', co_sell - co_cost),
    'online', jsonb_build_object('sales', web.sell, 'cost', web.cost, 'profit', web.sell - web.cost, 'count', web.n),
    'salesTotal', hw_sell + refills + bt_sell + co_sell + web.sell,
    'profit', hw_sell + refills + bt_sell + co_sell + web.sell - hw_cost - taxes - bottles_opened - bt_cost - co_cost - web.cost,
    'directExpenses', direct, 'writeOffs', writeoffs, 'paidRestock', restock)
  from shop, other, web
$$;

-- 4. Everything about one day: the sale lists like the Excel's, the totals, the month so far, and the drawer.
create or replace function public.day_report(p_day date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_from timestamptz := public.day_start(p_day);
  v_to timestamptz := public.day_start(p_day + 1);
  v_day public.counter_days;
begin
  perform public.require_admin();
  if p_day is null or p_day > public.shop_day() then raise exception 'invalid_day'; end if;
  select * into v_day from public.counter_days where day = p_day;
  return jsonb_build_object(
    'day', p_day, 'today', public.shop_day(),
    'figures', public.range_figures(p_day, p_day + 1),
    'monthSoFar', public.range_figures(date_trunc('month', p_day)::date, p_day + 1),
    'drawer', public.day_drawer(p_day),
    'lines', coalesce((
      select jsonb_agg(jsonb_build_object('section', x.section, 'time', to_char(x.at at time zone 'Asia/Karachi', 'HH24:MI'), 'ref', x.ref, 'name', x.name, 'cost', x.cost, 'sell', x.sell) order by x.at, x.ref, x.pos)
      from (
        select case coalesce(p.category, 'device') when 'bottle' then 'bottles' when 'coil' then 'coils' else 'hardware' end as section,
               s.created_at as at, '#' || s.number as ref, l.id::text as pos, l.quantity || ' × ' || l.name as name, l.unit_cost * l.quantity as cost,
               l.unit_price * l.quantity * (case when s.list_total > 0 then s.total::numeric / s.list_total else 1 end) as sell
        from public.sale_lines l join public.sales s on s.id = l.sale_id left join public.products p on p.id = l.product_id
        where s.voided_at is null and s.created_at >= v_from and s.created_at < v_to
        union all
        select 'adjustment', e.created_at, 'Refill', e.id::text, b.name, 0, e.amount
        from public.refill_entries e join public.refill_bottles b on b.id = e.bottle_id
        where e.undone_at is null and e.created_at >= v_from and e.created_at < v_to
        union all
        select 'adjustment', b.opened_at, 'Opened', b.id::text, b.name, b.cost, 0 from public.refill_bottles b where b.opened_at >= v_from and b.opened_at < v_to
        union all
        select 'adjustment', x.created_at, x.kind, x.id::text, coalesce(nullif(x.note, ''), x.kind), x.amount, 0
        from public.expenses x where x.day = p_day and x.removed_at is null and x.kind in ('Shipping', 'CMC Tax', 'Elite Tax')
        union all
        select 'online', o.delivered_at, o.number, o.id::text, (select string_agg((i.value ->> 'quantity') || ' × ' || (i.value ->> 'name'), ', ') from jsonb_array_elements(o.lines) i),
               coalesce(o.cost, 0), o.subtotal + o.delivery_fee - o.points_used
        from public.orders o where o.status = 'delivered' and o.delivered_at >= v_from and o.delivered_at < v_to
      ) x), '[]'::jsonb),
    'expenses', coalesce((select jsonb_agg(jsonb_build_object('id', e.id, 'kind', e.kind, 'amount', e.amount, 'note', e.note, 'fromDrawer', e.from_drawer) order by e.created_at) from public.expenses e where e.day = p_day and e.removed_at is null), '[]'::jsonb),
    'cashOuts', coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'amount', c.amount, 'note', c.note) order by c.created_at) from public.cash_outs c where c.day = p_day and c.removed_at is null), '[]'::jsonb),
    'stock', coalesce((select jsonb_agg(jsonb_build_object('name', m.product_name, 'change', m.change, 'reason', m.reason, 'note', m.note, 'value', m.change * coalesce(m.unit_cost, 0)) order by m.created_at, m.id)
      from public.stock_moves m where m.reason in ('restock', 'writeoff') and m.created_at >= v_from and m.created_at < v_to), '[]'::jsonb),
    'closing', case when v_day.closed_at is null then null else jsonb_build_object('counted', v_day.counted_cash, 'expected', v_day.expected_cash, 'difference', v_day.difference,
      'at', to_char(v_day.closed_at at time zone 'Asia/Karachi', 'DD Mon, HH24:MI')) end,
    'locked', v_day.locked_at is not null,
    'monthLocked', exists (select 1 from public.month_closings where month = date_trunc('month', p_day)::date and locked_at is not null)
  );
end;
$$;

-- Every day of a month so far, newest first, to check against the Excel at a glance.
create or replace function public.days_report(p_month date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  m0 date := date_trunc('month', p_month)::date;
begin
  perform public.require_admin();
  return coalesce((
    select jsonb_agg(jsonb_build_object('day', g.d, 'sales', f -> 'salesTotal', 'profit', f -> 'profit', 'expenses', f -> 'directExpenses',
      'closed', c.closed_at is not null, 'locked', c.locked_at is not null, 'difference', c.difference) order by g.d desc)
    from (select s::date as d from generate_series(m0::timestamp, least((m0 + interval '1 month' - interval '1 day')::date, public.shop_day())::timestamp, interval '1 day') s) g
    cross join lateral public.range_figures(g.d, g.d + 1) f
    left join public.counter_days c on c.day = g.d), '[]'::jsonb);
end;
$$;

-- Days of the last week that had something happen but were never closed. The counter reminds staff about them.
create or replace function public.unclosed_days()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(g.d order by g.d), '[]'::jsonb)
  from (select (public.shop_day() - n) as d from generate_series(1, 7) n) g
  where not exists (select 1 from public.counter_days c where c.day = g.d and c.closed_at is not null)
    and not exists (select 1 from public.month_closings m where m.month = date_trunc('month', g.d)::date and m.locked_at is not null)
    and (exists (select 1 from public.sales s where s.created_at >= public.day_start(g.d) and s.created_at < public.day_start(g.d + 1))
      or exists (select 1 from public.refill_entries e where e.undone_at is null and e.created_at >= public.day_start(g.d) and e.created_at < public.day_start(g.d + 1))
      or exists (select 1 from public.expenses x where x.day = g.d and x.removed_at is null)
      or exists (select 1 from public.cash_outs o where o.day = g.d and o.removed_at is null))
$$;

-- The counter screen also gets the days still waiting to be closed. The rest is unchanged.
do $$
declare v_def text := pg_get_functiondef('public.counter_state()'::regprocedure);
begin
  if v_def not like '%unclosed_days%' then
    if position('''day'', d, ''opening''' in v_def) = 0 then raise exception 'counter_state has changed, update this migration'; end if;
    execute replace(v_def, '''day'', d, ''opening''', '''day'', d, ''unclosed'', public.unclosed_days(), ''opening''');
  end if;
end $$;

-- 5. A month can be closed at any time, but locked only once it is over: a lock freezes the figures for good,
-- so anything sold later that month would be left out.
create or replace function public.month_close(p_month date, p_lock boolean default false)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  m0 date := date_trunc('month', p_month)::date;
  rec public.month_closings;
begin
  perform public.require_admin();
  if p_lock and public.shop_day() < (m0 + interval '1 month')::date then raise exception 'month_not_over'; end if;
  insert into public.month_closings (month) values (m0) on conflict (month) do nothing;
  select * into rec from public.month_closings where month = m0 for update;
  if rec.locked_at is not null then raise exception 'month_locked'; end if;
  if p_lock and rec.closed_at is null then raise exception 'close_first'; end if;
  update public.month_closings set closed_at = coalesce(case when p_lock then closed_at end, now()), closed_by = auth.uid() where month = m0;
  if p_lock then
    update public.month_closings set summary = public.month_figures(m0) || jsonb_build_object('closed', true, 'locked', true), locked_at = now(), locked_by = auth.uid() where month = m0;
  else
    update public.month_closings set summary = public.month_figures(m0) where month = m0;
  end if;
  return public.month_figures(m0);
end;
$$;

-- 6. Who may call what: admins' logins call the actions (each checks for admin itself); the helpers are internal.
do $$
declare f text;
begin
  foreach f in array array['counter_set_opening(integer, date)', 'counter_add_cash_out(integer, text, date)', 'counter_remove_cash_out(uuid)',
    'counter_add_expense(text, integer, text, boolean, date)', 'counter_remove_expense(uuid)', 'counter_close_day(integer, date)', 'counter_lock_day(date)',
    'day_report(date)', 'days_report(date)', 'month_close(date, boolean)'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
  foreach f in array array['open_day(date)', 'day_drawer(date)', 'range_figures(date, date)', 'unclosed_days()'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
  end loop;
end $$;
