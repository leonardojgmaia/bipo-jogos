# Trem

- **Chave de pontuação:** `trem` (não mudar — preserva os recordes)
- **Teto no porteiro:** 2050 pontos (`TETOS` em `js/api/placar.js`)
- **Código:** `js/jogos/trem.js (canvas 320×403)`; painel, aba, capa dia/noite e card da biblioteca em `index.html`

## Mecânica

O trem da guilda sai da estação da colina levando os
aventureiros para a festa no vale. São 18 trechos, cada um com
uma pedra ou um tronco bloqueando um dos dois trilhos e uma
moeda esperando no trilho livre. A rota é sorteada a cada
partida (nunca repete a anterior): em parte dos trechos é
preciso trocar de trilho e em parte o melhor é seguir sem
trocar, com o obstáculo no outro trilho e a moeda no atual
(sem mais de 3 trocas seguidas). Passar pelo
trilho livre vale +75 e pegar a moeda +25; chegar à estação do
vale vale +200, então o máximo é 18×100 + 200 = 2000. Bater
tira 1 de 3 vidas e perde os pontos do trecho; o trem acelera a
cada trecho e freia ao chegar. Noite com lua e estrelas; dia
com sol e nuvens, sem lua nem estrelas.

## Controles

Toque ou clique em cima/embaixo para mover a chave do desvio;
no teclado, setas para cima/baixo (ou W/S) e espaço/Enter
alterna. A troca não é instantânea: cada trecho tem um desvio
(linhas diagonais ligando os dois trilhos) bem antes do
obstáculo, com uma placa de aviso retangular mostrando o
trilho bloqueado (X vermelho) e o livre (círculo verde) e uma
bandeira verde no trilho escolhido pela chave — nenhum sinal
parecido com a moeda. Além da placa, o painel PRÓXIMO fica
sempre visível no topo da tela mostrando o objeto (pedra ou
tronco) na linha em que ele vem e a moeda na linha livre, com
contorno dourado na linha escolhida pela chave e barrinha do
tempo que falta para o desvio; os trechos são espaçados para
dar tempo de ver, decidir e mover a chave antes do desvio. O trem só muda de trilho ao atravessar
o desvio, deslizando pela diagonal, e a colisão só é decidida
depois da travessia completa, no trilho em que o trem está.
Mover a chave depois de passar pelo desvio é tarde demais
para aquele trecho. A locomotiva viaja de frente para a
direita, no sentido da viagem, com o vagão atrás.

Segue os [Padrões da Guilda](../projeto/padroes.md).
