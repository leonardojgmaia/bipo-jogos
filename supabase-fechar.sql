-- Guilda de Jogos: fecha o acesso público direto ao banco.
-- Rode SÓ depois que o porteiro (funções /api na Vercel) estiver no ar e testado.
drop policy if exists "placar leitura publica" on public.scores;
drop policy if exists "placar envio publico" on public.scores;
drop policy if exists "placar atualizacao publica" on public.scores;
revoke select, insert, update on public.scores from anon;
drop policy if exists "enviar mensagem" on public.mensagens;
revoke insert on public.mensagens from anon;
-- o porteiro (chave secreta/service_role) precisa de permissao nas tabelas
grant select, insert, update on public.scores to service_role;
grant insert on public.mensagens to service_role;
