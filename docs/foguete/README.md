# Foguete

- **Estreia:** 2026-12-20
- **Chave de pontuação:** `foguete` (não mudar — preserva os recordes)
- **Teto no porteiro:** 1500 pontos (`TETOS` em `js/api/placar.js`)
- **Código:** `js/jogos/foguete.js (canvas 320×403)`; painel, aba, capa dia/noite e card da biblioteca em `index.html`

## Mecânica

Arraste para pilotar o foguete entre asteroides que vêm de cima, cada vez mais
rápidos. O combustível acaba com o tempo: pegue tanques para reabastecer (+38)
e estrelas para pontuar. Pontuação inteira: 30 pontos por estrela, contados ao
pegar. Asteroide tira 1 vida (3 vidas); o voo termina sem vidas ou sem
combustível. Noite com muitas estrelas e planeta com anel; dia com sol e nuvens.

## Controles

Arraste o dedo/mouse na área de jogo ou use setas/WASD.

Segue os [Padrões da Guilda](../projeto/padroes.md).
