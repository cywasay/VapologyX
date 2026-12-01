-- Site text edited from Admin → Site text: one row per part of the site (store details, home, about, FAQ, shipping,
-- terms, privacy, contact). Everyone can read it, because the shop shows it. Only admins can change it.
-- A missing row (or a missing field in a row) means the shop uses the original text written in the code.

create table if not exists public.site_content (
  key text primary key check (key in ('store', 'home', 'about', 'faq', 'shipping', 'terms', 'privacy', 'contact')),
  value jsonb not null check (jsonb_typeof(value) = 'object' and octet_length(value::text) <= 40000),
  updated_at timestamptz not null default now()
);

drop trigger if exists site_content_set_updated_at on public.site_content;
create trigger site_content_set_updated_at
before update on public.site_content
for each row execute function public.set_updated_at();

alter table public.site_content enable row level security;
revoke all on table public.site_content from anon, authenticated;
grant select on table public.site_content to anon, authenticated;
grant insert, update, delete on table public.site_content to authenticated;
grant select, insert, update, delete on table public.site_content to service_role;

drop policy if exists "Anyone reads site text" on public.site_content;
create policy "Anyone reads site text"
on public.site_content for select to anon, authenticated
using (true);

drop policy if exists "Admins add site text" on public.site_content;
create policy "Admins add site text"
on public.site_content for insert to authenticated
with check ((select public.is_admin()));

drop policy if exists "Admins change site text" on public.site_content;
create policy "Admins change site text"
on public.site_content for update to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

drop policy if exists "Admins reset site text" on public.site_content;
create policy "Admins reset site text"
on public.site_content for delete to authenticated
using ((select public.is_admin()));
