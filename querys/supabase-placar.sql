-- Placar global da Guilda de Jogos
create table if not exists public.scores (
  player text not null check (char_length(player) between 1 and 10),
  game text not null check (char_length(game) between 1 and 40),
  points integer not null check (points >= 0 and points <= 100000),
  updated_at timestamptz not null default now(),
  primary key (player, game)
);
alter table public.scores enable row level security;
drop policy if exists "placar leitura publica" on public.scores;
create policy "placar leitura publica" on public.scores
  for select to anon using (true);
drop policy if exists "placar envio publico" on public.scores;
create policy "placar envio publico" on public.scores
  for insert to anon with check (points >= 0 and points <= 100000);
drop policy if exists "placar atualizacao publica" on public.scores;
create policy "placar atualizacao publica" on public.scores
  for update to anon using (true)
  with check (points >= 0 and points <= 100000);
