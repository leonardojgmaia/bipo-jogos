-- Guilda de Jogos: mensagens do formulário de contato
-- Rode no SQL Editor do projeto Supabase bipo-jogos-1
create table if not exists public.mensagens (
  id bigint generated always as identity primary key,
  nome text not null check (char_length(nome) between 1 and 60),
  assunto text not null check (char_length(assunto) between 1 and 100),
  mensagem text not null check (char_length(mensagem) between 1 and 2000),
  criado_em timestamptz not null default now()
);
alter table public.mensagens enable row level security;
-- Visitantes só podem ENVIAR (insert). Ninguém lê pelo site: só você, no painel do Supabase.
drop policy if exists "enviar mensagem" on public.mensagens;
create policy "enviar mensagem" on public.mensagens
  for insert to anon with check (true);
grant insert on public.mensagens to anon;
