# Draquinho

- **Estreia:** 2026-12-18
- **Chave de pontuação:** `cobrinha-neon` (não mudar — preserva os recordes)
- **Teto no porteiro:** 10000 pontos (`TETOS` em `js/api/placar.js`)
- **Código:** `js/jogos/draquinho.js (canvas)`; painel, aba, capa dia/noite e card da biblioteca em `index.html`

## Mecânica

Snake do dragãozinho: guie o Draquinho (cabeça amarela, chifres gordinhos, asinhas roxas) comendo gemas/poções; cada gema vale 10 pontos e ele cresce. Bater na parede ou no próprio rabo encerra. Poção vermelha de dia, azul de noite.

## Controles

Setinhas na tela (D-pad) ou teclado (setas/WASD).

## Padrões da Guilda

Botão Começar no meio da área de jogo, tela de fim dentro da área (título curto e
centralizado, pontuação, comparação com o recorde geral — "O recorde", nunca
"Seu recorde"), contadores só com símbolo SVG + valor (gema = pontos, troféu =
recorde), pontuação sempre inteira, música própria via WebAudio (`js/som.js`),
versões dia e noite (capa `-dia` e cena do jogo), pausa ao trocar de jogo ou sair
do navegador, tela cheia própria ao lado do play/olhinho, recorde exibido igual ao
da biblioteca/placar (o maior de todos). Ver [docs/projeto](../projeto/README.md).
