-- New-order alert: the admin panel and the counter listen for new online orders live, like contact messages.
-- Row security still applies to the live feed, so only signed-in admins receive orders (the "Admins can read orders" policy).
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'orders') then
    alter publication supabase_realtime add table public.orders;
  end if;
end $$;
