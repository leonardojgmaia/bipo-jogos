# Ranking e placar

Placar global no Supabase (tabela `scores`), com placar local (localStorage)
como reserva e migração dos recordes locais na primeira visita. Sem login no
site principal: a identidade é só o nome do aventureiro (até 10 caracteres).

- Placar geral (soma dos recordes por jogo) primeiro; depois uma tabela por
  jogo em ordem alfabética. Só top 10 no geral e em cada jogo.
- Biblioteca e lista de jogos em ordem alfabética, com o jogo do dia primeiro
  e marcado "Novo"; a página abre direto nele.
- Recorde no card da biblioteca com troféu, nome do líder atual e "pts".
- Medalhas de ouro, prata e bronze à direita do nome dos 3 primeiros de cada
  ranking, na tela de jogos e no `/controle`.
- Recorde exibido dentro do jogo = recorde geral do jogo (igual ao da
  biblioteca/placar); mensagens dizem "O recorde", nunca "Seu recorde", e o fim
  de partida também compara com o recorde geral.
- Pontuação sempre inteira — o porteiro recusa decimal.

## Porteiro

O navegador nunca fala direto com o Supabase: tudo passa pelas funções na
Vercel (`js/api/placar.js`, `js/api/contato.js`, `js/api/controle.js`,
`js/api/_lib.js`; entradas mínimas em `api/` porque a Vercel só executa funções
em `/api` na raiz). Credenciais ficam só em variáveis de ambiente da
hospedagem — nunca no git, no chat ou no cliente. O porteiro valida as
requisições e protege os recordes contra valores inválidos e abuso; os
detalhes e limites dessa proteção não são documentados aqui. O acesso público
direto ao banco foi revogado.
