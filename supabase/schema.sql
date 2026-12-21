-- CloudWise Hardened PostgreSQL Schema for Supabase
-- Preserves existing tables and row data, avoids destructive DDL/DML,
-- keeps RLS enabled, and locks table access strictly to server-side service_role.

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.scenarios (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 100),
  template_id text not null default 'custom',
  users_count integer not null check (users_count >= 1),
  storage_gb numeric(12, 2) not null check (storage_gb >= 0),
  data_transfer_out_gb numeric(12, 2) not null check (data_transfer_out_gb >= 0),
  application_mode text not null check (application_mode in ('custom-app', 'ready-made')),
  os_control_required boolean not null default false,
  data_residency text not null check (data_residency in ('no-restriction', 'on-campus', 'hybrid-split')),
  institution_scope text not null check (institution_scope in ('single', 'multi-institution')),
  hourly_traffic jsonb not null check (jsonb_typeof(hourly_traffic) = 'array' and jsonb_array_length(hourly_traffic) = 24),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.scenario_analyses (
  id uuid primary key default gen_random_uuid(),
  scenario_id uuid not null unique references public.scenarios(id) on delete cascade,
  recommended_service_model text not null,
  recommended_deployment_model text not null,
  cheapest_option_name text not null,
  cheapest_monthly_cost_inr numeric(14, 2) not null,
  recommended_monthly_cost_inr numeric(14, 2) not null,
  peak_rps numeric(12, 2) not null,
  sla_breach_hours integer not null check (sla_breach_hours >= 0),
  elastic_monthly_savings_inr numeric(14, 2) not null,
  analysis_payload jsonb not null,
  updated_at timestamptz not null default now()
);

create index if not exists idx_scenarios_updated_at
  on public.scenarios (updated_at desc);

create or replace trigger trg_scenarios_updated_at
  before update on public.scenarios
  for each row execute function public.set_updated_at();

create or replace trigger trg_scenario_analyses_updated_at
  before update on public.scenario_analyses
  for each row execute function public.set_updated_at();

-- Keep Row-Level Security enabled on all exposed public tables
alter table public.scenarios enable row level security;
alter table public.scenario_analyses enable row level security;

-- Revoke all table privileges from client-facing roles (anon and authenticated).
-- All reads, saves, updates, deletes, and share-page lookups run server-side
-- in Next.js using SUPABASE_SERVICE_ROLE_KEY (service_role bypasses RLS).
revoke all on table public.scenarios from anon, authenticated;
revoke all on table public.scenario_analyses from anon, authenticated;

-- Idempotent restrictive deny-all RLS policies for client roles (no DROP statements)
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'scenarios'
      and policyname = 'scenarios_deny_client_roles'
  ) then
    create policy "scenarios_deny_client_roles"
      on public.scenarios
      as restrictive
      for all
      to anon, authenticated
      using (false)
      with check (false);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'scenario_analyses'
      and policyname = 'scenario_analyses_deny_client_roles'
  ) then
    create policy "scenario_analyses_deny_client_roles"
      on public.scenario_analyses
      as restrictive
      for all
      to anon, authenticated
      using (false)
      with check (false);
  end if;
end;
$$;
