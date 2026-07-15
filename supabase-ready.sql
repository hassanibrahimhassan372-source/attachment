create extension if not exists pgcrypto;

-- =========================
-- Tables
-- =========================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('student', 'company')),
  full_name text not null,
  email text not null unique,
  phone text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.student_profiles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  university text default '',
  course text default '',
  skills text default '',
  linkedin text default '',
  github text default '',
  portfolio text default '',
  twitter text default '',
  bio text default '',
  edu_degree text default '',
  edu_school text default '',
  edu_years text default '',
  work_title text default '',
  work_company text default '',
  work_years text default '',
  certifications text default '',
  languages text default '',
  avatar_url text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.company_profiles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  industry text default '',
  location text default '',
  website text default '',
  linkedin text default '',
  size text default '',
  contact_person text default '',
  about text default '',
  logo_url text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  company_id uuid references public.profiles(id) on delete set null,
  company_name text not null,
  title text not null,
  type text not null,
  location text not null,
  department text not null,
  deadline date,
  slots integer not null default 1 check (slots > 0),
  applicants_count integer not null default 0,
  status text not null default 'Open',
  description text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid references public.jobs(id) on delete set null,
  company_id uuid references public.profiles(id) on delete set null,
  company_name text not null,
  student_id uuid references public.profiles(id) on delete set null,
  student_name text not null,
  student_email text not null,
  position text not null,
  school text not null,
  date text not null,
  status text not null default 'Pending',
  interview text not null default 'Not scheduled',
  avatar text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  company_id uuid references public.profiles(id) on delete set null,
  company_name text not null,
  student_id uuid references public.profiles(id) on delete set null,
  student_name text not null,
  student_email text default '',
  role text not null default '',
  status text not null default 'Inbox',
  unread boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid references public.profiles(id) on delete set null,
  sender_role text not null check (sender_role in ('student', 'company')),
  body text not null,
  created_at timestamptz not null default now()
);

-- =========================
-- Triggers and Helpers
-- =========================
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.is_company_owner(target_company_id uuid, target_company_name text)
returns boolean
language sql
stable
as $$
  select auth.uid() = target_company_id
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'company'
    );
$$;

create or replace function public.protect_profile_identity()
returns trigger
language plpgsql
as $$
begin
  if new.id <> old.id or new.role <> old.role or new.email <> old.email then
    raise exception 'Profile identity fields cannot be changed here';
  end if;
  return new;
end;
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  user_role text := coalesce(new.raw_user_meta_data->>'role', 'student');
  display_name text := coalesce(new.raw_user_meta_data->>'name', split_part(coalesce(new.email, ''), '@', 1));
begin
  insert into public.profiles (id, role, full_name, email, phone)
  values (
    new.id,
    case when user_role = 'company' then 'company' else 'student' end,
    display_name,
    new.email,
    coalesce(new.raw_user_meta_data->>'phone', '')
  )
  on conflict (id) do update
    set role = excluded.role,
        full_name = excluded.full_name,
        email = excluded.email,
        phone = excluded.phone,
        updated_at = now();

  if user_role = 'company' then
    insert into public.company_profiles (user_id)
    values (new.id)
    on conflict (user_id) do nothing;
  else
    insert into public.student_profiles (user_id)
    values (new.id)
    on conflict (user_id) do nothing;
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
before update on public.profiles
for each row execute function public.touch_updated_at();

drop trigger if exists trg_profiles_protect_identity on public.profiles;
create trigger trg_profiles_protect_identity
before update on public.profiles
for each row execute function public.protect_profile_identity();

drop trigger if exists trg_student_profiles_updated_at on public.student_profiles;
create trigger trg_student_profiles_updated_at
before update on public.student_profiles
for each row execute function public.touch_updated_at();

drop trigger if exists trg_company_profiles_updated_at on public.company_profiles;
create trigger trg_company_profiles_updated_at
before update on public.company_profiles
for each row execute function public.touch_updated_at();

drop trigger if exists trg_jobs_updated_at on public.jobs;
create trigger trg_jobs_updated_at
before update on public.jobs
for each row execute function public.touch_updated_at();

drop trigger if exists trg_applications_updated_at on public.applications;
create trigger trg_applications_updated_at
before update on public.applications
for each row execute function public.touch_updated_at();

drop trigger if exists trg_conversations_updated_at on public.conversations;
create trigger trg_conversations_updated_at
before update on public.conversations
for each row execute function public.touch_updated_at();

-- =========================
-- RLS
-- =========================
alter table public.profiles enable row level security;
alter table public.student_profiles enable row level security;
alter table public.company_profiles enable row level security;
alter table public.jobs enable row level security;
alter table public.applications enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
on public.profiles
for select
using (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
on public.profiles
for update
using (auth.uid() = id)
with check (auth.uid() = id);

drop policy if exists "student_profiles_select_own" on public.student_profiles;
create policy "student_profiles_select_own"
on public.student_profiles
for select
using (auth.uid() = user_id);

drop policy if exists "student_profiles_update_own" on public.student_profiles;
create policy "student_profiles_update_own"
on public.student_profiles
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "company_profiles_select_own" on public.company_profiles;
create policy "company_profiles_select_own"
on public.company_profiles
for select
using (auth.uid() = user_id);

drop policy if exists "company_profiles_update_own" on public.company_profiles;
create policy "company_profiles_update_own"
on public.company_profiles
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "jobs_select_public" on public.jobs;
create policy "jobs_select_public"
on public.jobs
for select
using (true);

drop policy if exists "jobs_insert_company" on public.jobs;
create policy "jobs_insert_company"
on public.jobs
for insert
with check (
  auth.uid() is not null
  and public.is_company_owner(company_id, company_name)
);

drop policy if exists "jobs_update_company" on public.jobs;
create policy "jobs_update_company"
on public.jobs
for update
using (public.is_company_owner(company_id, company_name))
with check (public.is_company_owner(company_id, company_name));

drop policy if exists "jobs_delete_company" on public.jobs;
create policy "jobs_delete_company"
on public.jobs
for delete
using (public.is_company_owner(company_id, company_name));

drop policy if exists "applications_select_student_or_company" on public.applications;
create policy "applications_select_student_or_company"
on public.applications
for select
using (
  auth.uid() = student_id
  or public.is_company_owner(company_id, company_name)
);

drop policy if exists "applications_insert_student" on public.applications;
create policy "applications_insert_student"
on public.applications
for insert
with check (
  auth.uid() = student_id
);

drop policy if exists "applications_update_company" on public.applications;
create policy "applications_update_company"
on public.applications
for update
using (public.is_company_owner(company_id, company_name))
with check (public.is_company_owner(company_id, company_name));

drop policy if exists "conversations_select_participants" on public.conversations;
create policy "conversations_select_participants"
on public.conversations
for select
using (
  auth.uid() = student_id
  or public.is_company_owner(company_id, company_name)
);

drop policy if exists "conversations_insert_participants" on public.conversations;
create policy "conversations_insert_participants"
on public.conversations
for insert
with check (
  auth.uid() = student_id
  or public.is_company_owner(company_id, company_name)
);

drop policy if exists "conversations_update_participants" on public.conversations;
create policy "conversations_update_participants"
on public.conversations
for update
using (
  auth.uid() = student_id
  or public.is_company_owner(company_id, company_name)
)
with check (
  auth.uid() = student_id
  or public.is_company_owner(company_id, company_name)
);

drop policy if exists "messages_select_participants" on public.messages;
create policy "messages_select_participants"
on public.messages
for select
using (
  exists (
    select 1
    from public.conversations c
    where c.id = conversation_id
      and (
        c.student_id = auth.uid()
        or public.is_company_owner(c.company_id, c.company_name)
      )
  )
);

drop policy if exists "messages_insert_participants" on public.messages;
create policy "messages_insert_participants"
on public.messages
for insert
with check (
  exists (
    select 1
    from public.conversations c
    where c.id = conversation_id
      and (
        c.student_id = auth.uid()
        or public.is_company_owner(c.company_id, c.company_name)
      )
  )
);

-- =========================
-- Grants
-- =========================
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;
