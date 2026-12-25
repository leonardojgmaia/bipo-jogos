# Moinho

- **Chave de pontuação:** `moinho` (não mudar — preserva os recordes)
- **Teto no porteiro:** 1000 pontos (`TETOS` em `js/api/placar.js`)
- **Código:** `js/jogos/moinho.js (canvas 320×403)`; painel, aba, capa dia/noite e card da biblioteca em `index.html`

## Mecânica

O moinho da guilda fica no campo de trigo dourado e o moleiro precisa de
farinha para o banquete. Empurrar as pás ao redor do eixo gira o moinho;
manter a velocidade na faixa verde do medidor mói o trigo e enche o saco.
A faixa começa em 2.2–4.4 e, a cada saco moído, desliza para uma nova
posição (alternando o sentido, entre 1.0 e 7.0 no medidor de 0–8) e
estreita um pouco (largura mínima 1.4), com o aviso "A faixa mudou!"
(+50 por saco, e o quinto saco, dourado, vale +100). O vento muda de força e
direção de tempos em tempos: rajada a favor acelera as pás e vento contrário
segura, então é preciso compensar no arrasto. Partida de 60 segundos;
pontuação sempre inteira. Noite roxa com lua e estrelas sobre o trigal; dia
amarelo-claro com sol girando.

## Controles

Segure e empurre as pás com o dedo/mouse ao redor do eixo (sentido horário
mói). No teclado, seta direita/espaço acelera e seta esquerda freia.

Segue os [Padrões da Guilda](../projeto/padroes.md).
