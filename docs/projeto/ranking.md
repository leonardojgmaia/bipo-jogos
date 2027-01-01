# Ranking e placar

Placar global no Supabase (tabela `scores`), com placar local (localStorage)
como reserva e migração dos recordes locais na primeira visita. Sem login no
site principal: a identidade é só o nome do aventureiro (até 10 caracteres).

- Placar geral (soma dos recordes por jogo) primeiro; depois uma tabela por
  jogo em ordem alfabética. Só top 10 no geral e em cada jogo.
- Biblioteca e lista de jogos em ordem alfabética, com o jogo do dia primeiro
  e marcado "Novo"; a página abre direto nele.
- Recorde no card da biblioteca com troféu, nome do líder atual e a pontuação.
- Filtros (`js/filtros.js`): biblioteca filtra os cards pelo nome do jogo;
  placar filtra por jogo (tabela inteira) ou jogador (só as linhas dele,
  mantendo medalhas e posições originais). Busca sem acento/caixa, limpar
  restaura tudo e sem resultado mostra mensagem numa linha.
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
em `/api` na raiz). O endereço do banco fica só na variável `SUPABASE_URL` e a chave secreta só
na variável `SUPABASE_SECRET_KEY`, ambas na Vercel — nunca no git, no chat ou
no cliente; nunca reintroduzir endereço embutido nem chave publishable no
cliente. Sem uma das duas, o porteiro responde só erro genérico. O porteiro valida a origem, aplica teto de pontos por
jogo (`TETOS` em `js/api/placar.js`), só deixa o recorde subir e tem anti-spam.
O acesso público direto (anon) foi revogado; as tabelas têm grant para
`service_role`.
