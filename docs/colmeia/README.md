# Colmeia

- **Chave de pontuação:** `colmeia` (não mudar — preserva os recordes)
- **Teto no porteiro:** 1150 pontos (`TETOS` em `js/api/placar.js`)
- **Código:** `js/jogos/colmeia.js (canvas 320×403)`; painel, aba, capa dia/noite e card da biblioteca em `index.html`

## Mecânica

Na árvore mais antiga da clareira, a colmeia da guilda amanheceu cheia
de favos de pólen colorido — mel dourado, rosa das flores, azul do lago
e roxo da magia, cada cor com um símbolo próprio desenhado no favo
(hexágono, flor, gota e estrela). São 38 favos pendurados no galho em
5 fileiras de grade hexagonal, sorteados a cada partida sem nenhum
grupo de 3 pronto. A abelhinha da guilda atira gotas de pólen de baixo,
do canteiro de flores: juntar 3 ou mais favos da mesma cor estoura o
grupo (+10 por favo) e os favos que ficarem soltos, sem ligação com o
galho, caem nas flores (+20 cada). A cor da gota é sorteada só entre as
cores presentes na colmeia, e a próxima gota espera na florzinha da
esquerda. São 20 gotas para limpar a colmeia; limpar rende bônus de +5
por gota que sobrar. Perde quem ficar sem gotas ou deixar os favos
descerem até a linha das flores. Noite verde-escura com lua, estrelas e
vaga-lumes na clareira; dia azul-claro com sol e nuvens.

## Controles

Arraste para mirar (o guia pontilhado mostra a trajetória, com uma
quicada na parede) e solte para atirar. Toque na florzinha da esquerda
para trocar a gota pela próxima. No teclado, as setas esquerda/direita
miram e espaço ou Enter atira.

Segue os [Padrões da Guilda](../projeto/padroes.md).
