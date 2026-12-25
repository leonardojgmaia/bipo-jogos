# Ponte

- **Chave de pontuação:** `ponte` (não mudar — preserva os recordes)
- **Teto no porteiro:** 1000 pontos (`TETOS` em `js/api/placar.js`)
- **Código:** `js/jogos/ponte.js (canvas 320×403)`; painel, aba, capa dia/noite e card da biblioteca em `index.html`

## Mecânica

A ponte velha caiu e o aventureiro atravessa o rio de pilar em pilar com uma
tábua encantada que cresce enquanto o jogador segura. Ao soltar, a tábua
deita e ele anda sobre ela: se a ponta pousar no próximo pilar, +50 pontos
(+80 no total se pousar bem no centro dourado); curta ou longa demais, cai no
rio e perde 1 vida (3 vidas). Os pilares ficam mais distantes e estreitos e a
tábua cresce mais rápido a cada travessia. Pontuação sempre inteira. Noite de
entardecer laranja com sol baixo; dia verde-azulado com sol e nuvens.

## Controles

Segure o dedo/mouse (ou a barra de espaço) para a tábua crescer e solte para
deitá-la sobre o rio.

Segue os [Padrões da Guilda](../projeto/padroes.md).
