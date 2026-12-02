-- GymAI data. Everything hangs off "user": deleting an account deletes the
-- profile, the injury notes (health data) and every plan version with it.

create table profiles (
  user_id           text primary key references "user" (id) on delete cascade,
  goal              text not null
                    check (goal in ('bulk', 'cut', 'recomp', 'strength', 'endurance', 'maintain')),
  experience        text not null
                    check (experience in ('beginner', 'intermediate', 'advanced')),
  days_per_week     smallint not null check (days_per_week between 2 and 6),
  session_length    smallint not null check (session_length in (30, 45, 60, 90)),
  equipment         text not null
                    check (equipment in ('full_gym', 'home_gym', 'dumbbells', 'bodyweight')),
  split             text not null
                    check (split in ('full_body', 'upper_lower', 'push_pull_legs', 'custom')),
  injuries          text check (char_length(injuries) <= 500),
  -- Injury notes are health data (GDPR art. 9): stored only with a dated consent.
  health_consent_at timestamptz,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  constraint injuries_require_consent check (injuries is null or health_consent_at is not null)
);

create function touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_touch_updated_at
  before update on profiles
  for each row execute function touch_updated_at();

create table plans (
  id         uuid primary key default gen_random_uuid(),
  user_id    text not null references "user" (id) on delete cascade,
  version    integer not null check (version > 0),
  content    jsonb not null,
  -- Which model wrote it ("demo" for the offline generator).
  model      text,
  created_at timestamptz not null default now(),
  -- Two generations racing for the same user can't both claim a version.
  unique (user_id, version)
);

-- Daily e-mail counters. 'global' = every e-mail sent (the provider's
-- quota); 'ip' = requests per hashed IP. A day is a calendar day in Paris.
create table email_quotas (
  scope text not null check (scope in ('global', 'ip')),
  key   text not null,
  day   date not null,
  count integer not null default 0 check (count >= 0),
  primary key (scope, key, day)
);

-- Fixed-window request counters (plan generations per user).
create table rate_limits (
  key          text not null,
  window_start timestamptz not null,
  count        integer not null default 0 check (count >= 0),
  primary key (key, window_start)
);
