# Pesca

- **Estreia:** 2026-12-19
- **Chave de pontuação:** `pesca` (não mudar — preserva os recordes)
- **Teto no porteiro:** 1000 pontos (`TETOS` em `js/api/placar.js`)
- **Código:** `js/jogos/pesca.js (canvas 320×403)`; painel, aba, capa dia/noite e card da biblioteca em `index.html`

## Mecânica

Toque no lago para jogar a isca (só na água): o arremesso assusta os peixes, que voltam seguindo a isca em todas as direções. Quando um peixe passa na isca aparece "!"; toque para fisgar e capture acertando o verde da barra 3 vezes (amarelo não faz nada, vermelho escapa). 10 peixes, 40–100 pontos cada. A isca pode ser retirada sem fisgar; ondinhas indicam isca na água; uma mensagem de cada vez ("Esperando...").

## Controles

Toque para jogar/retirar a isca, fisgar e acertar a barra.

## Padrões da Guilda

Botão Começar no meio da área de jogo, tela de fim dentro da área (título curto e
centralizado, pontuação, comparação com o recorde geral — "O recorde", nunca
"Seu recorde"), contadores só com símbolo SVG + valor (gema = pontos, troféu =
recorde), pontuação sempre inteira, música própria via WebAudio (`js/som.js`),
versões dia e noite (capa `-dia` e cena do jogo), pausa ao trocar de jogo ou sair
do navegador, tela cheia própria ao lado do play/olhinho, recorde exibido igual ao
da biblioteca/placar (o maior de todos). Ver [docs/projeto](../projeto/README.md).
