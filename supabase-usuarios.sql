-- Guilda de Jogos: usuários do controle (perfis Administrador e Jogador)
-- Rode no SQL Editor do projeto Supabase bipo-jogos-1
create table if not exists public.usuarios (
  id bigint generated always as identity primary key,
  nome text not null check (char_length(nome) between 1 and 60),
  email text not null unique,
  senha_hash text not null,
  perfil text not null check (perfil in ('Administrador','Jogador')),
  ativo boolean not null default true,
  criado_em timestamptz not null default now()
);
alter table public.usuarios enable row level security;
-- Sem acesso público: só o porteiro (service_role) lê e escreve.
revoke all on public.usuarios from anon, authenticated;
grant select, insert, update, delete on public.usuarios to service_role;
grant select on public.mensagens to service_role;
alter table public.mensagens add column if not exists visto boolean not null default false;
grant update on public.mensagens to service_role;
