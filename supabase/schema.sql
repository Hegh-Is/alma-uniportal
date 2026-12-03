create table if not exists public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  name text not null,
  email_alerts_on boolean not null default false,
  saved_program_ids text[] not null default '{}',
  saved_mobility_ids text[] not null default '{}',
  saved_job_ids text[] not null default '{}',
  applied_job_ids text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.sent_notifications (
  user_id uuid not null references auth.users (id) on delete cascade,
  alert_id text not null,
  status text not null check (status in ('reserved', 'sent')),
  created_at timestamptz not null default now(),
  primary key (user_id, alert_id)
);

alter table public.profiles enable row level security;
alter table public.sent_notifications enable row level security;
revoke all on public.profiles, public.sent_notifications from anon, authenticated;
grant all on public.profiles, public.sent_notifications to service_role;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();
