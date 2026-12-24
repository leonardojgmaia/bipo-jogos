# Moinho

- **Chave de pontuação:** `moinho` (não mudar — preserva os recordes)
- **Teto no porteiro:** 3000 pontos (`TETOS` em `js/api/placar.js`)
- **Código:** `js/jogos/moinho.js (canvas 320×403)`; painel, aba, capa dia/noite e card da biblioteca em `index.html`

## Mecânica

O moinho da guilda fica no campo de trigo dourado e o moleiro precisa de
farinha para o banquete. Arrastar em círculo ao redor do eixo gira as pás;
manter a velocidade na faixa verde do medidor mói o trigo e enche o saco
(+50 por saco, e o quinto saco, dourado, vale +100). O vento muda de força e
direção de tempos em tempos: rajada a favor acelera as pás e vento contrário
segura, então é preciso compensar no arrasto. Partida de 60 segundos;
pontuação sempre inteira. Noite roxa com lua e estrelas sobre o trigal; dia
amarelo-claro com sol girando.

## Controles

Arraste o dedo/mouse em círculo ao redor do eixo das pás (sentido horário
mói). No teclado, seta direita/espaço acelera e seta esquerda freia.

Segue os [Padrões da Guilda](../projeto/padroes.md).
