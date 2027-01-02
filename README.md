# Guilda de Jogos

Jogos diários da guilda: um jogo novo por dia, sempre com mecânica realmente
diferente, seguindo a fila dos "Em breve". Versão única oficial, publicada na
Vercel: https://guildadejogos.vercel.app/ (controle administrativo em
`/controle`, sem link no site).

Documentação completa em [`docs/`](docs/README.md) — um README por jogo e a
documentação do projeto (arquitetura, controle, usuários, ranking, mensagens,
tema dia/noite, banco de dados e publicação).

## Jogos

| Data | Jogo | Como jogar |
| --- | --- | --- |
| 2026-12-18 | [Draquinho](docs/draquinho/README.md) | Coma as gemas sem bater na parede nem em você |
| 2026-12-18 | [Runas](docs/runas/README.md) | Vire as cartas e ache os pares em menos jogadas |
| 2026-12-18 | [Arqueira](docs/arqueira/README.md) | Tiro ao alvo contínuo, 10 flechas |
| 2026-12-18 | [Estrela](docs/estrela/README.md) | Toque na estrela o máximo de vezes em 30 segundos |
| 2026-12-18 | [Mangueira](docs/mangueira/README.md) | Mire o jato e evite os três cachorros por 60 segundos |
| 2026-12-19 | [Torres](docs/torres/README.md) | Solte a pedra que balança e empilhe a torre mais alta |
| 2026-12-19 | [Masmorra](docs/masmorra/README.md) | Labirinto: gemas, chave, fantasma e a porta de saída |
| 2026-12-19 | [Barco](docs/barco/README.md) | Desvie das pedras do rio e pegue as moedas |
| 2026-12-19 | [Mago](docs/mago/README.md) | Quiz da guilda: 10 perguntas, acerto 100 + bônus de tempo |
| 2026-12-19 | [Forja](docs/forja/README.md) | Martele no ritmo: perfeito 50, bom 25, perto 10 |
| 2026-12-19 | [Pipa](docs/pipa/README.md) | Voe com a pipa, colete estrelas e desvie das nuvens |
| 2026-12-19 | [Dado](docs/dado/README.md) | Role 3 dados, trave e monte par, sequência ou trinca |
| 2026-12-19 | [Boliche](docs/boliche/README.md) | Mire a bola que balança e derrube os pinos em 5 jogadas |
| 2026-12-19 | [Pesca](docs/pesca/README.md) | Espere o "!", fisgue e acerte o verde 3 vezes |
| 2026-12-20 | [Tirolesa](docs/tirolesa/README.md) | Segure para frear/subir, solte para acelerar: gemas e morcegos em 3 descidas |
| 2026-12-20 | [Balão](docs/balao/README.md) | Segure para subir, solte para descer: vento, gemas e tempestades |
| 2026-12-20 | [Foguete](docs/foguete/README.md) | Arraste para pilotar entre asteroides, pegue estrelas e tanques |
| 2026-12-21 | [Farol](docs/farol/README.md) | Gire o feixe de luz e guie os barcos até o porto |
| 2026-12-22 | [Circo](docs/circo/README.md) | Equilibre-se na corda bamba contra o vento e atravesse a tenda |
| 2026-12-23 | [Ponte](docs/ponte/README.md) | Segure para a tábua crescer, solte e atravesse o rio de pilar em pilar |
| 2026-12-24 | [Moinho](docs/moinho/README.md) | Arraste em círculo, gire as pás na faixa verde e moa os sacos de trigo |
| 2026-12-24 | [Natal](docs/natal/README.md) | Jogo extra de Natal: solte os presentes do trenó nas chaminés |
| 2026-12-25 | [Vulcão](docs/vulcao/README.md) | Pule entre as saliências da encosta, fugindo da lava e das brasas, até a cratera |
| 2026-12-26 | [Tesouro](docs/tesouro/README.md) | Cave nos montinhos do monte seguindo as pistas de quente e frio |
| 2026-12-27 | [Colmeia](docs/colmeia/README.md) | Atire gotas de pólen e estoure os favos da mesma cor |
| 2026-12-28 | [Geleira](docs/geleira/README.md) | Deslize o pinguim pelo gelo, junte os peixes e pare no iglu |
| 2026-12-29 | [Cometa](docs/cometa/README.md) | Troque de anel de órbita, junte a poeira de estrela e desvie dos asteroides |
| 2026-12-30 | [Deserto](docs/deserto/README.md) | Pule e plane com o camelo da caravana, junte as tâmaras e vá de oásis em oásis |

| 2026-12-31 | [Sino](docs/sino/README.md) | Ouça as canções dos sinos da torre e repita cada melodia |
| 2026-12-31 | [Fogos](docs/fogos/README.md) | Jogo extra de Ano Novo: lance e exploda os foguetes dentro do anel de estrelas |
| 2027-01-01 | [Trem](docs/trem/README.md) | Mova a chave do desvio e troque de trilho para desviar das pedras e troncos |
| 2027-01-02 | [Jardim](docs/jardim/README.md) | Regue cada flor na faixa dourada, antes que a terra seque |

Em breve: Caverna (próximo), Castelo e Mercado.

## Estrutura

- `index.html` — página dos jogos (hub, painéis, capas SVG, biblioteca, placar)
- `controle.html` — controle administrativo (`/controle`)
- `privacidade.html` / `atualizacoes.html` — Privacidade e Atualizações públicas
- `favicon.svg`, `manifest.webmanifest`, `sw.js` — ícone e app instalável (PWA)
- `css/` — estilos por assunto (`base`, `cards`, `jogos`, `partidas`, `placar`,
  `carrosseis`, `tema-dia`, `ajustes`) + `controle.css`; a ordem dos `<link>`
  preserva a cascata
- `js/` — lógica do hub (`placar`, `som`, `hub`, `pausa`, `tema`, `contato`,
  `inicio`, `fim-de-partida`, `controle`), um arquivo por jogo em `js/jogos/` e
  a implementação das funções serverless em `js/api/`
- `api/` — entradas mínimas exigidas pela Vercel (re-exportam `js/api/`)
- `querys/` — scripts SQL do Supabase
- `docs/` — documentação dos jogos e do projeto
- `svg/` — biblioteca de avatares SVG
- `publicidade/` — vídeos/posters dos status em base64 (`.b64`)
- `grafica/` — propaganda impressa/digital em base64 (`.b64`)

Placar e contato passam pelo porteiro na Vercel (`/api/placar`, `/api/contato`,
`/api/controle`); a chave secreta do Supabase fica só em variável de ambiente
da Vercel, nunca neste repositório.
