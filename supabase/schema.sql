-- Supabase schema for the endurance training app

-- Users are managed by Supabase Auth.  The user ID in this schema corresponds to
-- auth.users.id.  Foreign key constraints reference auth.users.

create table if not exists profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  age integer,
  sex text,
  height_cm integer,
  weight_kg numeric(5,2),
  device text,
  timezone text default 'Australia/Melbourne',
  created_at timestamp with time zone default now()
);

create table if not exists master_context (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users (id) on delete cascade,
  version text not null,
  context jsonb not null,
  active boolean default true,
  created_at timestamp with time zone default now()
);

create table if not exists workouts (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users (id) on delete cascade,
  start_time timestamp with time zone not null,
  duration_seconds integer,
  distance_meters numeric(10,2),
  avg_hr numeric(5,2),
  max_hr numeric(5,2),
  avg_cadence numeric(5,2),
  avg_pace_seconds numeric(6,2),
  incline_avg numeric(4,2),
  source text check (source in ('manual','strava','file','apple_health')),
  raw_file_url text,
  created_at timestamp with time zone default now()
);

-- Optional table storing time–series heart rate samples.
create table if not exists hr_samples (
  id uuid default uuid_generate_v4() primary key,
  workout_id uuid references workouts (id) on delete cascade,
  timestamp_offset_seconds integer not null,
  bpm numeric(5,2) not null
);

create table if not exists coach_reviews (
  id uuid default uuid_generate_v4() primary key,
  workout_id uuid references workouts (id) on delete cascade,
  met_purpose boolean not null,
  summary text not null,
  reasons jsonb,
  adjustments jsonb,
  created_at timestamp with time zone default now()
);

create table if not exists plans (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users (id) on delete cascade,
  session_date date not null,
  session_type text, -- e.g., 'base_run', 'long_run', 'strength'
  plan jsonb not null,
  created_at timestamp with time zone default now()
);

-- Grant minimal permissions to authenticated users
alter table profiles enable row level security;
alter table master_context enable row level security;
alter table workouts enable row level security;
alter table hr_samples enable row level security;
alter table coach_reviews enable row level security;
alter table plans enable row level security;

-- Example policy: users can insert/read/update their own records
create policy "Users can manage their own profiles" on profiles
  for all using (auth.uid() = user_id);

create policy "Users can manage their own master context" on master_context
  for all using (auth.uid() = user_id);

create policy "Users can insert and view their own workouts" on workouts
  for all using (auth.uid() = user_id);

create policy "Users can view HR samples for their workouts" on hr_samples
  for select using (exists (select 1 from workouts w where w.id = workout_id and w.user_id = auth.uid()));

create policy "Users can read their own coach reviews" on coach_reviews
  for select using (exists (select 1 from workouts w where w.id = workout_id and w.user_id = auth.uid()));

create policy "Users can manage their plans" on plans
  for all using (auth.uid() = user_id);