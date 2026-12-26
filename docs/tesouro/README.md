# Tesouro

- **Chave de pontuação:** `tesouro` (não mudar — preserva os recordes)
- **Teto no porteiro:** 1050 pontos (`TETOS` em `js/api/placar.js`)
- **Código:** `js/jogos/tesouro.js (canvas 320×403)`; painel, aba, capa dia/noite e card da biblioteca em `index.html`

## Mecânica

Um mapa antigo da guilda marca um X no monte atrás do castelo. O
aventureiro cava nos 25 montinhos de terra (grade 5×5) procurando os
3 tesouros escondidos — baú (+300), coroa (+250) e cálice (+200),
sorteados a cada partida com distância mínima entre si — e 4 moedas de
ouro (+30). Cada montinho vazio deixa um anel colorido de pista pela
distância até o tesouro mais próximo: vermelho quentíssimo (ao lado),
laranja morno, azul frio, azul clarinho gelado. São 14 pás para usar
todas: achar os 3 tesouros NÃO encerra a escavação — o jogador
continua cavando atrás das moedas restantes (a pista passa a apontar
para a moeda mais próxima). A partida só acaba quando as pás
terminarem ou quando tudo for desenterrado (3 tesouros + 4 moedas);
nesse caso, cada pá que sobrar vira bônus de +20 (máximo de 1.010
pontos: 750 dos tesouros + 120 das moedas + 140 de bônus cavando só
nos 7 montinhos certos). Noite roxa com lua e estrelas sobre o monte; dia
azul-claro com sol e nuvens.

## Controles

Toque num montinho para cavar. No teclado, as setas movem o cursor
dourado e Enter ou espaço cava.

Segue os [Padrões da Guilda](../projeto/padroes.md).
