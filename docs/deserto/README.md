# Deserto

- **Chave de pontuação:** `deserto` (não mudar — preserva os recordes)
- **Teto no porteiro:** 2050 pontos (`TETOS` em `js/api/placar.js`)
- **Código:** `js/jogos/deserto.js (canvas 320×403)`; painel, aba, capa dia/noite e card da biblioteca em `index.html`

## Mecânica

A caravana da guilda cruza o deserto do acampamento até o grande
oásis, em 5 trechos de dunas entre 4 oásis de parada. O camelo
trota sozinho e acelera pelo caminho (de 132 a 172 px/s); o jogador
toca para pular e segurar no ar abre a capa da caravana para planar,
alcançando as tâmaras mais altas e pousando com calma. Obstáculos
(pedras, escorpiões que patrulham e cactos), tâmaras e o relevo das
dunas são sorteados a cada partida (nunca repete a anterior): em
cada trecho entram 3 obstáculos bem espaçados e 6 tâmaras em dois
grupos de 3 — um grupo baixo junto ao chão e um arco sobre um dos
obstáculos (baixo para pular ou alto para planar) —, então toda
tâmara é alcançável na mesma corrida. Cada tâmara vale +50 (são 30),
cada oásis de parada vale +75, enche os cantis e recupera 1 vida, e
a chegada ao grande oásis vale +200, então o máximo é sempre
30×50 + 4×75 + 200 = 2000. Bater num obstáculo tira 1 das 3 vidas,
com invulnerabilidade curta; perder as 3 vidas para a caravana no
meio das dunas. A barra embaixo mostra o progresso da travessia com
os oásis marcados. Noite roxa com lua e estrelas sobre as pirâmides;
dia com sol e nuvens, sem lua nem estrelas.

## Controles

Toque ou clique para pular e segure para planar no ar; no teclado,
espaço ou seta para cima (W também), segurando para planar. O camelo
nunca para de trotar.

Segue os [Padrões da Guilda](../projeto/padroes.md).
