-- CloudWise PostgreSQL Schema for Supabase
-- Run this script once in the Supabase SQL Editor before enabling persistence.

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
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

drop trigger if exists trg_scenarios_updated_at on public.scenarios;
create trigger trg_scenarios_updated_at
  before update on public.scenarios
  for each row execute function public.set_updated_at();

drop trigger if exists trg_scenario_analyses_updated_at on public.scenario_analyses;
create trigger trg_scenario_analyses_updated_at
  before update on public.scenario_analyses
  for each row execute function public.set_updated_at();

-- Enable RLS; Next.js server routes authenticate via SUPABASE_SERVICE_ROLE_KEY.
-- For direct anon-key hackathon testing, uncomment the policies below in Supabase.
alter table public.scenarios enable row level security;
alter table public.scenario_analyses enable row level security;

-- Optional open policies if running solely with NEXT_PUBLIC_SUPABASE_ANON_KEY:
-- create policy "Allow public read scenarios" on public.scenarios for select using (true);
-- create policy "Allow public write scenarios" on public.scenarios for all using (true) with check (true);
-- create policy "Allow public read analyses" on public.scenario_analyses for select using (true);
-- create policy "Allow public write analyses" on public.scenario_analyses for all using (true) with check (true);
