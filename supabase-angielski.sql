-- Schemat dla aplikacji z angielskim (/angielski/): konta dzieci, postęp i ranking.
-- Wklej całość do Supabase → SQL Editor → Run. Można uruchamiać wielokrotnie.
-- Ten sam projekt co kurs włoski, ale osobne tabele; konta mają adresy
-- „pseudonim@angielski.learning-italian.app" (nic na nie nie jest wysyłane,
-- „Confirm email" musi być wyłączone — tak jak dla kursu włoskiego).

-- Cały postęp jednego dziecka (gwiazdki, umiane słówka, ćwiczenia, nagrody).
-- Widzi i zmienia go wyłącznie właściciel konta.
create table if not exists public.english_progress (
  user_id    uuid primary key references auth.users on delete cascade,
  state      jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.english_progress enable row level security;

drop policy if exists "english_progress own select" on public.english_progress;
create policy "english_progress own select" on public.english_progress
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "english_progress own insert" on public.english_progress;
create policy "english_progress own insert" on public.english_progress
  for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "english_progress own update" on public.english_progress;
create policy "english_progress own update" on public.english_progress
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Ranking: tylko pseudonim i gwiazdki. Widzą go wszyscy zalogowani, pisać można
-- tylko swój wiersz.
create table if not exists public.english_scores (
  user_id    uuid primary key references auth.users on delete cascade,
  username   text not null unique check (username ~ '^[a-z0-9_-]{2,20}$'),
  stars      int  not null default 0 check (stars >= 0),
  week       text not null default '',
  week_stars int  not null default 0 check (week_stars >= 0),
  updated_at timestamptz not null default now()
);

alter table public.english_scores enable row level security;

drop policy if exists "english_scores select" on public.english_scores;
create policy "english_scores select" on public.english_scores
  for select to authenticated using (true);

drop policy if exists "english_scores own insert" on public.english_scores;
create policy "english_scores own insert" on public.english_scores
  for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "english_scores own update" on public.english_scores;
create policy "english_scores own update" on public.english_scores
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Awatar kupiony za gwiazdki (identyfikator, np. „fox"). Dodane później — stąd osobno.
alter table public.english_scores add column if not exists avatar text not null default 'star'
  check (avatar ~ '^[a-z]{1,20}$');

-- Dom do odwiedzania: kupione meble, ulepszenia i zwierzątko w stroju. Widzą go wszyscy
-- zalogowani, tak jak ranking. Dodane później — stąd osobno.
alter table public.english_scores add column if not exists home jsonb
  check (home is null or length(home::text) < 6000);

-- Żeby API od razu zobaczyło nową kolumnę.
notify pgrst, 'reload schema';

create index if not exists english_scores_stars on public.english_scores (stars desc);
create index if not exists english_scores_week on public.english_scores (week, week_stars desc);
