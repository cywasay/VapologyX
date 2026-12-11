-- Online orders are paid by bank transfer only. place_order now refuses any other payment, so a cash order can't be
-- placed even by calling the database directly. The orders table still allows 'cod', so older cash orders stay valid.
-- The function is otherwise unchanged from the live version.
create or replace function public.place_order(draft jsonb)
 returns jsonb
 language plpgsql
 security definer
 set search_path to ''
as $function$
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
  if v_payment is distinct from 'transfer' then raise exception 'invalid_order: payment'; end if;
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
$function$;
