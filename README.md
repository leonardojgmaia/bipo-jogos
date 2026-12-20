# Bipo Jogos

Projetos de jogos da Bipo, um jogo novo por dia. O hub do GitHub e o hub publicado no Muse têm os mesmos jogos.

## Estrutura

- `index.html` — hub de jogos executável no navegador, com nome do jogador e pontuação de cada jogo salvos no navegador (localStorage). No futuro, usuário e pontuação podem migrar para uma conta de verdade.
- `jogos/AAAA-MM-DD-nome-do-jogo/` — um jogo por dia, com seu próprio README.

## Jogos

| Data | Jogo | Como jogar |
| --- | --- | --- |
| 2026-12-18 | Draquinho | Coma as maçãs sem bater na parede nem em você |
| 2026-12-18 | Runas | Vire as cartas e ache os pares em menos jogadas |
| 2026-12-18 | Arqueira | Tiro ao alvo: a mira se move sozinha, atire na hora certa com 10 flechas |
| 2026-12-18 | Estrela | Toque na estrela o máximo de vezes em 30 segundos |
| 2026-12-18 | Mangueira | Mire e ajuste a força do jato com as setas e evite os três cachorros por 60 segundos |
| 2026-12-19 | Torres | Toque para soltar a pedra que balança na corda e empilhe a torre mais alta |
| 2026-12-19 | Dado | Role 3 dados, trave e monte par, sequencia ou trinca |
| 2026-12-19 | Pipa | Voe com a pipa, colete estrelas e desvie das nuvens |
| 2026-12-19 | Forja | Martele a espada no ritmo: perfeito 50, bom 25, perto 10 |
| 2026-12-19 | Mago | Quiz da guilda: 10 perguntas, acerto vale 100 + bônus de tempo |
| 2026-12-19 | Barco | Desvie das pedras do rio e pegue as moedas |
| 2026-12-19 | Masmorra | Labirinto: pegue as gemas e a chave, fuja do fantasma e escape pela porta |
| 2026-12-19 | Boliche | Mire a bola que balança e derrube os pinos em 5 jogadas |
| 2026-12-19 | Pesca | Espere o ! na boia, fisgue e acerte o verde 3 vezes |
| 2026-12-20 | Tirolesa | Segure para frear e subir, solte para acelerar: pegue as gemas e desvie dos morcegos em 3 descidas |

## Publicação

- Repositório: https://github.com/leonardojgmaia/bipo-jogos
- Versão executável na Vercel: https://guildadejogos.vercel.app/ (deploy automático a cada commit na `main`)
- Hub no Muse: https://muse.ai/s/hub-de-jogos-du6xtxgocx0wrl/PfwIZRlLEZZVsa5EKTTRJKwbmtj3J84mJ7IX80OlUPw

## Estrutura de arquivos

- `index.html` — página única da Guilda (HTML + desenhos SVG)
- `css/style.css` — todo o visual, num arquivo só
- `js/jogos/` — um JavaScript por jogo (`draquinho.js`, `runas.js`, `arqueira.js`, `estrela.js`, `mangueira.js`, `torres.js`, `masmorra.js`, ...)
- `js/placar.js` — placar local + global (Supabase)
- `js/som.js` — música de fundo e efeitos (WebAudio)
- `js/fim-de-partida.js` — tela de conclusão de cada partida
- `js/hub.js` — abas, navegação e tela cheia
- `js/pausa.js` — pausa ao trocar de jogo, botão play/pause
- `js/inicio.js` — olho de informações e carregamento inicial do placar

<!-- porteiro: placar e contato via /api na Vercel -->
