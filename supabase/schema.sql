-- =============================================================================
-- Code Explainer AI — Supabase PostgreSQL Schema & Row Level Security (RLS)
-- Run this script in Supabase Dashboard -> SQL Editor
-- =============================================================================

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- 1. PROFILES TABLE
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default 'Student',
  email text not null,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Automatically create a profile row when a new user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1), 'Student'),
    coalesce(new.email, '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. CODE_EXPLANATIONS TABLE
create table if not exists public.code_explanations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  code_title text not null,
  programming_language text not null,
  original_code text not null,
  explanation jsonb not null,
  corrected_code text not null default '',
  errors_found integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_code_explanations_user_created
  on public.code_explanations (user_id, created_at desc);

create index if not exists idx_code_explanations_user_lang
  on public.code_explanations (user_id, programming_language, created_at desc);

alter table public.code_explanations enable row level security;

create policy "Users can view their own explanations"
  on public.code_explanations for select
  using (auth.uid() = user_id);

create policy "Users can insert their own explanations"
  on public.code_explanations for insert
  with check (auth.uid() = user_id);

create policy "Users can delete their own explanations"
  on public.code_explanations for delete
  using (auth.uid() = user_id);

-- 3. LEARNING_PROGRESS TABLE
create table if not exists public.learning_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  topic text not null,
  completion_status text not null check (completion_status in ('not_started', 'in_progress', 'completed')),
  created_at timestamptz not null default now(),
  unique (user_id, topic)
);

create index if not exists idx_learning_progress_user
  on public.learning_progress (user_id, created_at desc);

alter table public.learning_progress enable row level security;

create policy "Users can view their own learning progress"
  on public.learning_progress for select
  using (auth.uid() = user_id);

create policy "Users can insert their own learning progress"
  on public.learning_progress for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own learning progress"
  on public.learning_progress for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own learning progress"
  on public.learning_progress for delete
  using (auth.uid() = user_id);
