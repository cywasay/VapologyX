-- Suppliers: who the shop buys stock from. Admin only, like costs and stock history.
-- Picking a supplier in Add stock writes it on that stock_moves line. The supplier's name is copied onto the line too,
-- so the history still says who delivered after a supplier is removed.

create table if not exists public.suppliers (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 80),
  phone text not null default '' check (phone ~ '^[0-9+ ()-]{0,30}$'),
  notes text not null default '' check (char_length(notes) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists suppliers_name_key on public.suppliers (lower(btrim(name)));

drop trigger if exists suppliers_set_updated_at on public.suppliers;
create trigger suppliers_set_updated_at
before update on public.suppliers
for each row execute function public.set_updated_at();

alter table public.suppliers enable row level security;
revoke all on table public.suppliers from anon, authenticated;
grant select, insert, update, delete on table public.suppliers to authenticated;
grant select, insert, update, delete on table public.suppliers to service_role;

drop policy if exists "Admins manage suppliers" on public.suppliers;
create policy "Admins manage suppliers"
on public.suppliers for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

alter table public.stock_moves add column if not exists supplier_id uuid references public.suppliers (id) on delete set null;
alter table public.stock_moves add column if not exists supplier_name text not null default '';
create index if not exists stock_moves_supplier_idx on public.stock_moves (supplier_id, created_at desc) where supplier_id is not null;

-- Same as before, plus the supplier set by counter_restock (set_config 'app.stock_supplier', this transaction only).
create or replace function public.log_stock_move()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  moved integer;
  v_supplier uuid := nullif(current_setting('app.stock_supplier', true), '')::uuid;
begin
  if new.stock is null then return new; end if;
  if tg_op = 'INSERT' then
    moved := new.stock;
  else
    moved := new.stock - coalesce(old.stock, 0);
  end if;
  if moved = 0 then return new; end if;
  insert into public.stock_moves (product_id, product_name, change, stock_after, reason, note, created_by, unit_cost, supplier_id, supplier_name)
  values (
    new.id, new.name, moved, new.stock,
    coalesce(nullif(current_setting('app.stock_reason', true), ''), 'adjustment'),
    coalesce(current_setting('app.stock_note', true), ''),
    auth.uid(),
    (select c.unit_cost from public.product_costs c where c.product_id = new.id),
    v_supplier,
    coalesce((select s.name from public.suppliers s where s.id = v_supplier), '')
  );
  return new;
end;
$$;
revoke all on function public.log_stock_move() from public, anon, authenticated;

-- New boxes arrived: adds to the product's stock, optionally from a supplier. Returns the new stock.
drop function if exists public.counter_restock(uuid, integer, text);
create or replace function public.counter_restock(p_product uuid, p_quantity integer, p_note text default '', p_supplier uuid default null)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  prod public.products%rowtype;
begin
  perform public.require_admin();
  if p_quantity is null or p_quantity < 1 or p_quantity > 100000 then raise exception 'invalid_stock: quantity'; end if;
  if p_supplier is not null and not exists (select 1 from public.suppliers where id = p_supplier) then raise exception 'not_found'; end if;
  select * into prod from public.products where id = p_product for update;
  if not found or prod.stock is null then raise exception 'unavailable'; end if;
  perform set_config('app.stock_reason', 'restock', true);
  perform set_config('app.stock_note', left(btrim(coalesce(p_note, '')), 120), true);
  perform set_config('app.stock_supplier', coalesce(p_supplier::text, ''), true);
  update public.products set stock = stock + p_quantity where id = prod.id returning stock into prod.stock;
  perform set_config('app.stock_supplier', '', true);
  return prod.stock;
end;
$$;
revoke all on function public.counter_restock(uuid, integer, text, uuid) from public, anon;
grant execute on function public.counter_restock(uuid, integer, text, uuid) to authenticated;

-- Every supplier with how often they delivered, how many units, and when last. Admin only.
create or replace function public.admin_suppliers()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_admin();
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', s.id, 'name', s.name, 'phone', s.phone, 'notes', s.notes,
      'deliveries', coalesce(m.deliveries, 0), 'units', coalesce(m.units, 0), 'last', m.last
    ) order by lower(s.name))
    from public.suppliers s
    left join lateral (
      select count(*) deliveries, sum(change) units, max(created_at) last
      from public.stock_moves
      where supplier_id = s.id and reason = 'restock'
    ) m on true
  ), '[]'::jsonb);
end;
$$;
revoke all on function public.admin_suppliers() from public, anon;
grant execute on function public.admin_suppliers() to authenticated;
