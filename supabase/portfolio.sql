create table if not exists public.portfolio_records (
  table_name text not null,
  record_id text not null,
  fields jsonb not null,
  primary key (table_name, record_id)
);
