# Sino

- **Chave de pontuação:** `sino` (não mudar — preserva os recordes)
- **Teto no porteiro:** 2050 pontos (`TETOS` em `js/api/placar.js`)
- **Código:** `js/jogos/sino.js (canvas 320×403)`; painel, aba, capa dia/noite e card da biblioteca em `index.html`

## Mecânica

Os cinco sinos coloridos da torre da guilda tocam a canção da
festa e o jogador repete a melodia tocando nos sinos certos.
São 10 canções, cada uma mais longa (3, 3, 4, 4, 5, 5, 6, 6, 7 e
7 notas) e tocada mais rápido; a melodia é sorteada a cada
partida (nunca repete a anterior e nunca repete a mesma nota
duas vezes seguidas). Cada sino tem altura, cor e tamanho
próprios e balança ao tocar. Nota certa vale +30 (50 notas no
total) e canção completa sem erro vale +50, então o máximo é
50×30 + 10×50 = 2000. Errar tira 1 das 3 vidas, perde o bônus
da canção e ela toca de novo; nota já pontuada não pontua outra
vez ao repetir. Noite azul-esverdeada com lua e estrelas sobre
os telhados; dia com sol e nuvens, sem lua nem estrelas.

## Controles

Toque ou clique nos sinos, na ordem da canção; no teclado, as
teclas 1 a 5, da esquerda para a direita.

Segue os [Padrões da Guilda](../projeto/padroes.md).
