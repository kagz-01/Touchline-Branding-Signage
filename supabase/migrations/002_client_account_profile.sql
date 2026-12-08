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
