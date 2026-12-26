create table if not exists public.portfolio_records (
  table_name text not null,
  record_id text not null,
  fields jsonb not null,
  primary key (table_name, record_id)
);

alter table public.portfolio_records enable row level security;

drop policy if exists "Portfolio pages are readable" on public.portfolio_records;
create policy "Portfolio pages are readable"
  on public.portfolio_records for select
  to anon, authenticated
  using (true);

drop policy if exists "Portfolio owner can insert" on public.portfolio_records;
create policy "Portfolio owner can insert"
  on public.portfolio_records for insert
  to authenticated
  with check ((auth.jwt() ->> 'email') = 'manoharmanu4444@gmail.com');

drop policy if exists "Portfolio owner can update" on public.portfolio_records;
create policy "Portfolio owner can update"
  on public.portfolio_records for update
  to authenticated
  using ((auth.jwt() ->> 'email') = 'manoharmanu4444@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'manoharmanu4444@gmail.com');

drop policy if exists "Portfolio owner can delete" on public.portfolio_records;
create policy "Portfolio owner can delete"
  on public.portfolio_records for delete
  to authenticated
  using ((auth.jwt() ->> 'email') = 'manoharmanu4444@gmail.com');

insert into storage.buckets (id, name, public)
values ('portfolio-media', 'portfolio-media', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists "Public portfolio media can be read" on storage.objects;
create policy "Public portfolio media can be read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'portfolio-media');

drop policy if exists "Portfolio owner can upload media" on storage.objects;
create policy "Portfolio owner can upload media"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'portfolio-media'
    and (auth.jwt() ->> 'email') = 'manoharmanu4444@gmail.com'
  );

drop policy if exists "Portfolio owner can update media" on storage.objects;
create policy "Portfolio owner can update media"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'portfolio-media' and (auth.jwt() ->> 'email') = 'manoharmanu4444@gmail.com')
  with check (bucket_id = 'portfolio-media' and (auth.jwt() ->> 'email') = 'manoharmanu4444@gmail.com');

drop policy if exists "Portfolio owner can delete media" on storage.objects;
create policy "Portfolio owner can delete media"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'portfolio-media' and (auth.jwt() ->> 'email') = 'manoharmanu4444@gmail.com');
