-- wont v1 schema: profiles, habits, dated completions, scan verdicts, rest days.
-- Gamification (pebbles, nest levels, keepsakes) is not stored. It is derived
-- later from habit_completions: one pebble per row, plus one when verified.
--
-- Every table has row level security. The app ships the publishable key, so
-- these policies are the only thing keeping one person's data from another.

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- profiles: one row per auth user, created by trigger on sign-up
-- ---------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  -- IANA zone from the device ("Europe/London"). The app decides what
  -- "today" is; the server never guesses from UTC.
  timezone text not null default 'UTC',
  week_starts_on smallint not null default 1 check (week_starts_on in (0, 1)),
  notifications_enabled boolean not null default false,
  onboarded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Sign-up passes { name, timezone } as user metadata. Apple and Google put
-- the name in full_name or name.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, timezone)
  values (
    new.id,
    nullif(coalesce(
      new.raw_user_meta_data ->> 'name',
      new.raw_user_meta_data ->> 'full_name'
    ), ''),
    coalesce(new.raw_user_meta_data ->> 'timezone', 'UTC')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;

create policy "Profiles are readable by their owner"
  on public.profiles for select using (id = (select auth.uid()));
create policy "Profiles are editable by their owner"
  on public.profiles for update using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- habits
-- ---------------------------------------------------------------------------

create table public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  icon text not null,
  color text not null,
  category text,
  goal text,
  notes text,
  frequency_kind text not null default 'daily'
    check (frequency_kind in ('daily', 'weekdays', 'weekends', 'flexible')),
  -- 0 = Sunday .. 6 = Saturday. Reserved for custom schedules later.
  days_of_week smallint[],
  reminder_time time,
  photo_check boolean not null default false,
  sort_order integer not null default 0,
  -- Archive instead of delete so past completions keep their habit.
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index habits_user_id_idx on public.habits (user_id) where archived_at is null;

create trigger habits_updated_at
  before update on public.habits
  for each row execute function public.set_updated_at();

alter table public.habits enable row level security;

create policy "Habits are readable by their owner"
  on public.habits for select using (user_id = (select auth.uid()));
create policy "Habits are insertable by their owner"
  on public.habits for insert with check (user_id = (select auth.uid()));
create policy "Habits are editable by their owner"
  on public.habits for update using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create policy "Habits are deletable by their owner"
  on public.habits for delete using (user_id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- habit_completions: one row per habit per local day
-- ---------------------------------------------------------------------------

create table public.habit_completions (
  id uuid primary key default gen_random_uuid(),
  habit_id uuid not null references public.habits (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  -- The day on the user's own calendar, e.g. 2026-10-29.
  local_date date not null,
  completed_at timestamptz not null default now(),
  -- Pengy checked a photo. The photo itself is never stored.
  verified boolean not null default false,
  source text not null default 'tap' check (source in ('tap', 'photo', 'photo_skipped')),
  unique (habit_id, local_date)
);

create index habit_completions_user_date_idx on public.habit_completions (user_id, local_date);

alter table public.habit_completions enable row level security;

create policy "Completions are readable by their owner"
  on public.habit_completions for select using (user_id = (select auth.uid()));
-- The habit has to belong to the same person, so nobody can tick someone
-- else's habit by guessing its id.
create policy "Completions are insertable for own habits"
  on public.habit_completions for insert with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.habits h
      where h.id = habit_id and h.user_id = (select auth.uid())
    )
  );
create policy "Completions are editable by their owner"
  on public.habit_completions for update using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create policy "Completions are deletable by their owner"
  on public.habit_completions for delete using (user_id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- scan_results: Pengy's verdicts, without the photo
-- Written by the scanner server with the user's own token.
-- ---------------------------------------------------------------------------

create table public.scan_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  habit_id uuid references public.habits (id) on delete set null,
  completed boolean not null,
  confidence text not null check (confidence in ('low', 'medium', 'high')),
  reason text,
  created_at timestamptz not null default now()
);

create index scan_results_user_created_idx on public.scan_results (user_id, created_at desc);

alter table public.scan_results enable row level security;

create policy "Scan results are readable by their owner"
  on public.scan_results for select using (user_id = (select auth.uid()));
create policy "Scan results are insertable by their owner"
  on public.scan_results for insert with check (user_id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- rest_days: days the user chose to rest. They never cost anything.
-- ---------------------------------------------------------------------------

create table public.rest_days (
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  local_date date not null,
  created_at timestamptz not null default now(),
  primary key (user_id, local_date)
);

alter table public.rest_days enable row level security;

create policy "Rest days are readable by their owner"
  on public.rest_days for select using (user_id = (select auth.uid()));
create policy "Rest days are insertable by their owner"
  on public.rest_days for insert with check (user_id = (select auth.uid()));
create policy "Rest days are deletable by their owner"
  on public.rest_days for delete using (user_id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- Grants. Signed-out (anon) requests get nothing; RLS narrows the rest.
-- ---------------------------------------------------------------------------

revoke all on public.profiles, public.habits, public.habit_completions,
  public.scan_results, public.rest_days from anon;

grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.habits to authenticated;
grant select, insert, update, delete on public.habit_completions to authenticated;
grant select, insert on public.scan_results to authenticated;
grant select, insert, delete on public.rest_days to authenticated;
