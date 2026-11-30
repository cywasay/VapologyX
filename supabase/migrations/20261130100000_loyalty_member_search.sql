-- Loyalty Club: find a member at the counter by name or by the last digits of their mobile,
-- so a regular doesn't have to say their full number on every visit.
-- Letters search names. Digits (3 or more) search mobiles: numbers ending in them come first.
-- Returns at most 6 members with their shop balance; the full lookup (loyalty_lookup) runs once one is picked.
create or replace function public.loyalty_search(p_query text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_text text := btrim(coalesce(p_query, ''));
  v_digits text := regexp_replace(coalesce(p_query, ''), '[^0-9]', '', 'g');
  v_name text := replace(replace(replace(btrim(coalesce(p_query, '')), '\', ''), '%', ''), '_', '');
  v_by_name boolean := btrim(coalesce(p_query, '')) ~ '[[:alpha:]]';
begin
  perform public.require_admin();
  if v_by_name and char_length(v_name) < 2 then return '[]'::jsonb; end if;
  if not v_by_name and char_length(v_digits) < 3 then return '[]'::jsonb; end if;
  if not v_by_name and v_digits ~ '^(0092|92)3' then v_digits := '0' || regexp_replace(v_digits, '^(0092|92)', ''); end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object('phone', m.phone, 'name', m.name, 'shop', public.loyalty_balance(m.id, 'shop')) order by m.ends desc, m.last desc nulls last, m.name)
    from (
      select c.id, c.phone, c.name,
        (not v_by_name and c.phone like '%' || v_digits) as ends,
        (select max(e.created_at) from public.loyalty_entries e where e.customer_id = c.id) as last
      from public.loyalty_customers c
      where case when v_by_name then c.name ilike '%' || v_name || '%' else c.phone like '%' || v_digits || '%' end
      order by 4 desc, 5 desc nulls last, c.name
      limit 6
    ) m
  ), '[]'::jsonb);
end;
$$;

revoke all on function public.loyalty_search(text) from public, anon;
grant execute on function public.loyalty_search(text) to authenticated;
