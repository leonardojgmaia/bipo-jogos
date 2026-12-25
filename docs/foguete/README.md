# Foguete

- **Estreia:** 2026-12-20
- **Chave de pontuação:** `foguete` (não mudar — preserva os recordes)
- **Teto no porteiro:** 3500 pontos (`TETOS` em `js/api/placar.js`)
- **Código:** `js/jogos/foguete.js (canvas 320×403)`; painel, aba, capa dia/noite e card da biblioteca em `index.html`

## Mecânica

Arraste para pilotar o foguete entre asteroides que vêm de cima, cada vez mais
rápidos. O combustível acaba com o tempo: pegue tanques para reabastecer (+38)
e estrelas para pontuar. Pontuação inteira: 100 pontos por estrela, contados ao
pegar. Asteroide tira 1 vida (3 vidas); o voo termina sem vidas, sem
combustível ou, ao pegar 35 estrelas, com a atracação no planeta destino (que se aproxima nas últimas estrelas), com vitória. A decolagem é da plataforma de lançamento, que fica para trás. O HUD mostra o contador
de estrelas (x/35). Máximo teórico: 3500 pontos (35 estrelas × 100). Noite com muitas estrelas e planeta com anel; dia com sol e nuvens.

## Controles

Arraste o dedo/mouse na área de jogo ou use setas/WASD.

Segue os [Padrões da Guilda](../projeto/padroes.md).
