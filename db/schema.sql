-- Touchline Branding & Signage - canonical Supabase schema
-- Safe to re-run. Apply with the Supabase SQL editor or scripts/apply-migration.js.

create extension if not exists pgcrypto;

-- Catalog
create table if not exists public.catalog_items (
  id text primary key,
  sku text,
  division text not null check (division in ('branding', 'signage', 'awards')),
  title text not null,
  category text not null,
  category_slug text not null,
  description text,
  badge text,
  price_kes integer,
  image text not null,
  specs text[] default '{}',
  applications text,
  turnaround text,
  sort_order integer default 0,
  is_active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.catalog_categories (
  slug text not null,
  division text not null check (division in ('branding', 'signage', 'awards')),
  label text not null,
  sort_order integer default 0,
  primary key (slug, division)
);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  division text not null check (division in ('branding', 'signage')),
  category_name text not null,
  category_desc text,
  service_name text not null,
  service_desc text,
  best_for text,
  sort_order integer default 0,
  is_active boolean default true,
  created_at timestamptz default now()
);

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  division text not null check (division in ('branding', 'signage', 'hub')),
  quote text not null,
  author_name text not null,
  author_role text,
  is_active boolean default true,
  sort_order integer default 0,
  created_at timestamptz default now()
);

create table if not exists public.site_config (
  key text primary key,
  value text,
  value_json jsonb,
  description text,
  updated_at timestamptz default now()
);

create index if not exists idx_catalog_items_division
  on public.catalog_items (division);
create index if not exists idx_catalog_items_category_slug
  on public.catalog_items (category_slug);
create index if not exists idx_catalog_items_is_active
  on public.catalog_items (is_active);
create index if not exists idx_services_division
  on public.services (division);
create index if not exists idx_testimonials_division
  on public.testimonials (division);

alter table public.catalog_items enable row level security;
alter table public.catalog_categories enable row level security;
alter table public.services enable row level security;
alter table public.testimonials enable row level security;
alter table public.site_config enable row level security;

drop policy if exists "Public read catalog_items" on public.catalog_items;
create policy "Public read catalog_items"
  on public.catalog_items for select
  using (is_active = true);
drop policy if exists "Public read catalog_categories" on public.catalog_categories;
create policy "Public read catalog_categories"
  on public.catalog_categories for select
  using (true);
drop policy if exists "Public read services" on public.services;
create policy "Public read services"
  on public.services for select
  using (is_active = true);
drop policy if exists "Public read testimonials" on public.testimonials;
create policy "Public read testimonials"
  on public.testimonials for select
  using (is_active = true);

drop policy if exists "Service role write catalog_items" on public.catalog_items;
create policy "Service role write catalog_items"
  on public.catalog_items for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');
drop policy if exists "Service role write catalog_categories" on public.catalog_categories;
create policy "Service role write catalog_categories"
  on public.catalog_categories for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');
drop policy if exists "Service role write services" on public.services;
create policy "Service role write services"
  on public.services for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');
drop policy if exists "Service role write testimonials" on public.testimonials;
create policy "Service role write testimonials"
  on public.testimonials for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');
drop policy if exists "Service role write site_config" on public.site_config;
create policy "Service role write site_config"
  on public.site_config for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

create or replace function public.update_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists catalog_items_updated_at on public.catalog_items;
create trigger catalog_items_updated_at
  before update on public.catalog_items
  for each row execute function public.update_updated_at();

-- Leads
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  brand text not null check (brand in ('branding', 'signage')),
  full_name text not null,
  phone text not null,
  email text,
  service text,
  preferred_date date,
  location text,
  message text,
  status text not null default 'new'
    check (status in ('new', 'contacted', 'converted', 'closed')),
  converted_task_id text,
  converted_at timestamptz
);

alter table public.leads add column if not exists converted_task_id text;
alter table public.leads add column if not exists converted_at timestamptz;
alter table public.leads enable row level security;

drop policy if exists "Public can submit leads" on public.leads;
create policy "Public can submit leads"
  on public.leads for insert
  to anon
  with check (true);

create index if not exists idx_leads_brand_created_at
  on public.leads (brand, created_at desc);
create index if not exists idx_leads_status_created_at
  on public.leads (status, created_at desc);

-- Portfolio media
create table if not exists public.portfolio_media (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  brand text not null check (brand in ('branding', 'signage')),
  title text not null,
  category text not null default 'Project work',
  blurb text,
  alt text,
  image_url text,
  image_webp_url text,
  image_webm_url text,
  is_featured boolean not null default false,
  sort_order integer not null default 0
);

alter table public.portfolio_media enable row level security;

drop policy if exists "Public can read portfolio media" on public.portfolio_media;
create policy "Public can read portfolio media"
  on public.portfolio_media for select
  to anon
  using (true);
drop policy if exists "Authenticated users can manage portfolio media" on public.portfolio_media;
create policy "Authenticated users can manage portfolio media"
  on public.portfolio_media for all
  to authenticated
  using (true)
  with check (true);

create index if not exists idx_portfolio_media_brand_order
  on public.portfolio_media (brand, sort_order, created_at desc);
create index if not exists idx_portfolio_media_featured
  on public.portfolio_media (brand, is_featured, sort_order);

-- Customer profiles and password accounts
create table if not exists public.client_profiles (
  email text primary key,
  full_name text not null,
  phone text,
  company_name text,
  job_title text,
  department text,
  address_line_1 text,
  address_line_2 text,
  city text,
  county text,
  postal_code text,
  country text not null default 'Kenya',
  preferred_contact text not null default 'email'
    check (preferred_contact in ('email', 'phone', 'whatsapp')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.client_password_credentials (
  email text primary key,
  pending_full_name text,
  password_hash text not null,
  email_verified_at timestamptz,
  verification_token_hash text,
  verification_expires_at timestamptz,
  password_reset_token_hash text,
  password_reset_expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.client_password_credentials
  add column if not exists pending_full_name text;

create index if not exists idx_client_password_credentials_verification
  on public.client_password_credentials (verification_token_hash)
  where verification_token_hash is not null;
create index if not exists idx_client_password_credentials_password_reset
  on public.client_password_credentials (password_reset_token_hash)
  where password_reset_token_hash is not null;

create table if not exists public.account_auth_rate_limits (
  key_hash text primary key,
  window_started_at timestamptz not null,
  attempts integer not null check (attempts > 0),
  expires_at timestamptz not null
);

create index if not exists idx_account_auth_rate_limits_expiry
  on public.account_auth_rate_limits (expires_at);

alter table public.client_profiles enable row level security;
alter table public.client_password_credentials enable row level security;
alter table public.account_auth_rate_limits enable row level security;

create or replace function public.consume_account_auth_rate_limit(
  p_key_hash text,
  p_limit integer,
  p_window_seconds integer
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_attempts integer;
  v_now timestamptz := now();
begin
  if length(p_key_hash) <> 64 or p_limit < 1 or p_window_seconds < 1 then
    raise exception 'Invalid account auth rate-limit arguments';
  end if;

  delete from public.account_auth_rate_limits
  where expires_at < v_now;

  insert into public.account_auth_rate_limits as existing (
    key_hash,
    window_started_at,
    attempts,
    expires_at
  )
  values (
    p_key_hash,
    v_now,
    1,
    v_now + make_interval(secs => p_window_seconds)
  )
  on conflict (key_hash) do update
  set attempts = case
        when existing.window_started_at <= v_now - make_interval(secs => p_window_seconds)
          then 1
        else existing.attempts + 1
      end,
      window_started_at = case
        when existing.window_started_at <= v_now - make_interval(secs => p_window_seconds)
          then v_now
        else existing.window_started_at
      end,
      expires_at = v_now + make_interval(secs => p_window_seconds)
  returning attempts into current_attempts;

  return current_attempts <= p_limit;
end;
$$;

revoke all on function public.consume_account_auth_rate_limit(text, integer, integer)
  from public, anon, authenticated;
grant execute on function public.consume_account_auth_rate_limit(text, integer, integer)
  to service_role;
