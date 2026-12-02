-- CIVIX database starter schema
-- Run this in the Supabase SQL Editor. Review policies before production deployment.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.job_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  job_title text not null,
  details text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references auth.users(id) on delete set null,
  title text not null,
  category text not null,
  area text not null,
  description text,
  priority text not null default 'medium' check (priority in ('low','medium','high','urgent')),
  status text not null default 'submitted' check (status in ('submitted','assigned','in_progress','resolved','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.missions (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports(id) on delete cascade,
  assignee_id uuid references auth.users(id) on delete set null,
  status text not null default 'open' check (status in ('open','accepted','in_progress','completed')),
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.activity_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.job_applications enable row level security;
alter table public.reports enable row level security;
alter table public.missions enable row level security;
alter table public.activity_log enable row level security;

-- A user can read/update only their own profile.
create policy "profiles_read_own" on public.profiles for select to authenticated using (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update to authenticated using (auth.uid() = id);

-- Authenticated users can submit reports; they can read their own reports.
create policy "reports_insert_authenticated" on public.reports for insert to authenticated with check (auth.uid() = reporter_id);
create policy "reports_read_own" on public.reports for select to authenticated using (auth.uid() = reporter_id);

-- Users can create and read their own job applications.
create policy "job_applications_insert_own" on public.job_applications for insert to authenticated with check (auth.uid() = user_id);
create policy "job_applications_read_own" on public.job_applications for select to authenticated using (auth.uid() = user_id);

-- Mission assignees can read their own missions.
create policy "missions_read_assigned" on public.missions for select to authenticated using (auth.uid() = assignee_id);

-- Activity log is intentionally not writable/readable by ordinary clients.
-- Add privileged server-side functions/Edge Functions for admin operations.
-- NEVER put a Supabase service-role key in the browser or GitHub repository.

-- Production note:
-- Define a server-controlled admin identity/claim and audited admin RPC/Edge Functions.
-- Do not implement admin authorization with a frontend boolean or user-editable profile field.
