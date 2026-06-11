-- FishMotors — Supabase schema (paste into the Supabase SQL Editor and Run).
-- After running, set NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local and the app uses the live DB.

-- 1. Hydrophones (the 8 buoys in the northern Caspian: Ural-Caspian canal + Kigach)
create table if not exists hydrophones (
  id          text primary key,
  name        text not null,
  lat         double precision not null,
  lng         double precision not null,
  battery     int default 90,
  signal      int default 90,
  online      boolean default true,
  last_ping   timestamptz default now()
);

-- 2. Sound events (classified acoustic detections per hydrophone)
create table if not exists sound_events (
  id            uuid primary key default gen_random_uuid(),
  hydrophone_id text references hydrophones(id),
  timestamp     timestamptz default now(),
  sound_class   text check (sound_class in ('motor','waves','rain','fauna')),
  confidence    double precision,
  frequency_hz  int,
  intensity     double precision
);

-- 3. Alerts (triangulated boat detections requiring inspector action)
create table if not exists alerts (
  id             uuid primary key default gen_random_uuid(),
  timestamp      timestamptz default now(),
  lat            double precision not null,
  lng            double precision not null,
  confidence     double precision,
  hydrophone_ids text[] default '{}',
  status         text check (status in ('active','dispatched','resolved')) default 'active',
  patrol         text
);

create index if not exists idx_sound_events_ts on sound_events (timestamp desc);
create index if not exists idx_alerts_ts on alerts (timestamp desc);

-- Enable Realtime for live updates
alter publication supabase_realtime add table alerts;
alter publication supabase_realtime add table sound_events;

-- Demo: allow anonymous read/write (relax for production!)
alter table hydrophones enable row level security;
alter table sound_events enable row level security;
alter table alerts enable row level security;
create policy "public read hydrophones" on hydrophones for select using (true);
create policy "public read sound_events" on sound_events for select using (true);
create policy "public all alerts" on alerts for all using (true) with check (true);
create policy "public insert sound_events" on sound_events for insert with check (true);
