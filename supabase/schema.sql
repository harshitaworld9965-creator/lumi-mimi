-- Lumi & Mimi: run this once in Supabase → SQL Editor → New query

create table if not exists routine_items (
  id uuid primary key,
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  name text not null,
  emoji text not null default '✨',
  level int not null check (level between 1 and 3),
  position int not null default 0,
  archived boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists day_entries (
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  day date not null,
  energy text check (energy in ('low', 'medium', 'high')),
  mood int check (mood between 1 and 5),
  done uuid[] not null default '{}',
  no_sleep boolean,
  updated_at timestamptz not null default now(),
  primary key (user_id, day)
);

create table if not exists sleep_chunks (
  id uuid primary key,
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  start_at timestamptz not null,
  end_at timestamptz not null,
  created_at timestamptz not null default now()
);

alter table routine_items enable row level security;
alter table day_entries enable row level security;
alter table sleep_chunks enable row level security;

create policy "own routine items" on routine_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own day entries" on day_entries
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own sleep chunks" on sleep_chunks
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Added later: lets you mark a day as "I didn't sleep" (different from forgetting to log).
-- Safe to run again.
alter table day_entries add column if not exists no_sleep boolean;
