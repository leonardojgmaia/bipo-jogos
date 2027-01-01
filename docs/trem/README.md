# Trem

- **Chave de pontuação:** `trem` (não mudar — preserva os recordes)
- **Teto no porteiro:** 2050 pontos (`TETOS` em `js/api/placar.js`)
- **Código:** `js/jogos/trem.js (canvas 320×403)`; painel, aba, capa dia/noite e card da biblioteca em `index.html`

## Mecânica

O trem da guilda sai da estação da colina levando os
aventureiros para a festa no vale. São 18 trechos, cada um com
uma pedra ou um tronco bloqueando um dos dois trilhos e uma
moeda esperando no trilho livre. O trilho bloqueado e o tipo de
obstáculo são sorteados a cada partida (nunca repete a anterior,
sem mais de 3 bloqueios seguidos no mesmo trilho). Passar pelo
trilho livre vale +75 e pegar a moeda +25; chegar à estação do
vale vale +200, então o máximo é 18×100 + 200 = 2000. Bater
tira 1 de 3 vidas e perde os pontos do trecho; o trem acelera a
cada trecho e freia ao chegar. Noite com lua e estrelas; dia
com sol e nuvens, sem lua nem estrelas.

## Controles

Toque ou clique em cima/embaixo para mover a chave do desvio;
no teclado, setas para cima/baixo (ou W/S) e espaço/Enter
alterna. A troca não é instantânea: cada trecho tem um desvio
(linhas diagonais ligando os dois trilhos, com sinal da chave)
antes do obstáculo, e o trem só muda de trilho ao atravessar
esse desvio, deslizando pela diagonal. Mover a chave depois de
passar pelo desvio é tarde demais para aquele trecho. A
locomotiva viaja de frente para a direita, no sentido da
viagem, com o vagão atrás.

Segue os [Padrões da Guilda](../projeto/padroes.md).
