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
laranja morno, azul frio, azul clarinho gelado. São só 14 pás: achar
os 3 tesouros encerra a escavação com bônus de +20 por pá que sobrar
(máximo de 1.010 pontos: 750 dos tesouros + 120 das moedas + 140 de
bônus cavando só nos 7 montinhos certos); acabar as pás encerra com o
que foi achado. Noite roxa com lua e estrelas sobre o monte; dia
azul-claro com sol e nuvens.

## Controles

Toque num montinho para cavar. No teclado, as setas movem o cursor
dourado e Enter ou espaço cava.

Segue os [Padrões da Guilda](../projeto/padroes.md).
