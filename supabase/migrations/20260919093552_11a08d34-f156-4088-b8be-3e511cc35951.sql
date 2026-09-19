create table public.brands(id uuid primary key default gen_random_uuid(), name text not null, slug text not null unique, tier text, origin text, description text, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.tyre_sizes(id uuid primary key default gen_random_uuid(), width int not null, aspect_ratio int not null, rim_diameter int not null, display_name text not null unique, slug text not null unique);
create table public.vehicle_makes(id uuid primary key default gen_random_uuid(), name text not null, slug text not null unique);
create table public.vehicle_models(id uuid primary key default gen_random_uuid(), make_id uuid not null references public.vehicle_makes(id) on delete cascade, name text not null, slug text not null, year_from int, year_to int, unique(make_id,slug));
create table public.products(
  id uuid primary key default gen_random_uuid(), name text not null, slug text not null unique, description text,
  brand_id uuid not null references public.brands(id) on delete cascade,
  size_id uuid not null references public.tyre_sizes(id) on delete cascade,
  tier text not null, origin text, warranty text,
  price_min int not null, price_max int not null, sale_price int,
  stock_status text not null default 'in_stock', source_url text,
  load_index text, speed_rating text, tyre_type text, run_flat boolean, tubeless boolean,
  tags text[] not null default '{}', image_key text,
  last_imported_at timestamptz not null default now(),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique(brand_id,size_id));
create table public.vehicle_fitment(
  id uuid primary key default gen_random_uuid(),
  model_id uuid not null references public.vehicle_models(id) on delete cascade,
  size_id uuid not null references public.tyre_sizes(id) on delete cascade,
  is_standard boolean not null default false,
  compatibility_status text not null default 'verified_size',
  source text, notes text, unique(model_id,size_id));
create index on public.products(size_id);
create index on public.products(brand_id);
create index on public.vehicle_fitment(model_id);
grant select on public.brands, public.tyre_sizes, public.vehicle_makes, public.vehicle_models, public.products, public.vehicle_fitment to anon, authenticated;
grant all on public.brands, public.tyre_sizes, public.vehicle_makes, public.vehicle_models, public.products, public.vehicle_fitment to service_role;
alter table public.brands enable row level security;
alter table public.tyre_sizes enable row level security;
alter table public.vehicle_makes enable row level security;
alter table public.vehicle_models enable row level security;
alter table public.products enable row level security;
alter table public.vehicle_fitment enable row level security;
create policy "public read brands" on public.brands for select to anon, authenticated using (true);
create policy "public read sizes" on public.tyre_sizes for select to anon, authenticated using (true);
create policy "public read makes" on public.vehicle_makes for select to anon, authenticated using (true);
create policy "public read models" on public.vehicle_models for select to anon, authenticated using (true);
create policy "public read products" on public.products for select to anon, authenticated using (true);
create policy "public read fitment" on public.vehicle_fitment for select to anon, authenticated using (true);