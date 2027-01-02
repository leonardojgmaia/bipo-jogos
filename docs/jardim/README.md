# Jardim

- **Chave de pontuação:** `jardim` (não mudar — preserva os recordes)
- **Teto no porteiro:** 2050 pontos (`TETOS` em `js/api/placar.js`)
- **Código:** `js/jogos/jardim.js (canvas 320×403)`; painel, aba, capa dia/noite e card da biblioteca em `index.html`

## Mecânica

Ao amanhecer, as flores do jardim da guilda brotam nos
9 canteiros ao redor da fonte e a terra de cada uma vai
secando. São 20 flores sorteadas a cada partida (canteiro
preferido, cor, número de pétalas e tempo de secagem mudam;
nunca repete a anterior), com 2 a 4 flores ativas ao mesmo
tempo conforme o dia passa e secagem cada vez mais rápida
(de cerca de 6,6s para 4,1s). A barrinha embaixo de cada
flor mostra a terra secando, com faixas azul, verde e
dourada: regar na faixa dourada (75–100% seco, com a gota
pulsando) vale +100 e abre a flor maior; na verde
(45–75%) vale +60; cedo demais vale +30 e abre flor menor;
se a terra secar de vez, a flor murcha e vale 0. O máximo
é 20×100 = 2000. O sol (de dia) ou a lua (de noite)
atravessa o céu conforme as flores se resolvem, as flores
regadas enfeitam a cerca embaixo e a partida termina ao
pôr do sol. Noite com lua e estrelas; dia com sol e
nuvens, sem lua nem estrelas.

## Controles

Toque ou clique num canteiro para regar a flor dele; no
teclado, as teclas 1 a 9 regam os canteiros na ordem dos
números desenhados neles. Regar canteiro vazio só molha a
terra, sem penalidade.

Segue os [Padrões da Guilda](../projeto/padroes.md).
