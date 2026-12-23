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

-- Podlewanie kwiatków: jedna osoba podlewa dany kwiatek raz dziennie (dzień polski).
-- Do tabeli nikt nie sięga wprost, tylko przez trzy funkcje poniżej.
create table if not exists public.english_waterings (
  id      bigint generated always as identity primary key,
  owner   uuid not null references auth.users on delete cascade,
  waterer uuid not null references auth.users on delete cascade,
  day     date not null,
  unique (owner, waterer, day),
  check (owner <> waterer)
);

create index if not exists english_waterings_waterer on public.english_waterings (waterer, id);
alter table public.english_waterings enable row level security;
revoke all on public.english_waterings from anon, authenticated;

-- Podlewa kwiatek osoby o danym pseudonimie: ok / already / self / nobody.
create or replace function public.english_water(who text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  target uuid;
begin
  select user_id into target from public.english_scores where username = who;
  if me is null or target is null then return 'nobody'; end if;
  if target = me then return 'self'; end if;
  insert into public.english_waterings (owner, waterer, day)
    values (target, me, (now() at time zone 'Europe/Warsaw')::date)
    on conflict (owner, waterer, day) do nothing;
  if not found then return 'already'; end if;
  return 'ok';
end $$;

-- Ile razy podlano czyjś kwiatek i czy ja zrobiłam to już dziś.
create or replace function public.english_flower(who text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'total', count(*),
    'today', coalesce(bool_or(w.waterer = auth.uid() and w.day = (now() at time zone 'Europe/Warsaw')::date), false))
  from public.english_waterings w
  join public.english_scores s on s.user_id = w.owner
  where s.username = who
$$;

-- Moje podlania i podlania mojego kwiatka nowsze niż `since` — za nie są gwiazdki.
create or replace function public.english_garden(since bigint) returns jsonb
language sql stable security definer set search_path = '' as $$
  with fresh as (
    select w.id, w.owner, w.waterer from public.english_waterings w
    where w.id > since and auth.uid() in (w.owner, w.waterer)
  )
  select jsonb_build_object(
    'last', coalesce((select max(id) from fresh), since),
    'given', (select count(*) from fresh where waterer = auth.uid()),
    'received', (select count(*) from fresh where owner = auth.uid()),
    'from', coalesce((select jsonb_agg(distinct s.username) from fresh f
                      join public.english_scores s on s.user_id = f.waterer
                      where f.owner = auth.uid()), '[]'::jsonb),
    'total', (select count(*) from public.english_waterings where owner = auth.uid()))
$$;

revoke execute on function public.english_water(text), public.english_flower(text), public.english_garden(bigint) from public, anon;
grant execute on function public.english_water(text), public.english_flower(text), public.english_garden(bigint) to authenticated;

-- Żeby API od razu zobaczyło nową kolumnę.
notify pgrst, 'reload schema';

create index if not exists english_scores_stars on public.english_scores (stars desc);
create index if not exists english_scores_week on public.english_scores (week, week_stars desc);
