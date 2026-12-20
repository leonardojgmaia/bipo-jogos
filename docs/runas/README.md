# Runas

- **Estreia:** 2026-12-18
- **Chave de pontuação:** `memoria-cosmica` (não mudar — preserva os recordes)
- **Teto no porteiro:** 200 pontos (`TETOS` em `js/api/placar.js`)
- **Código:** `js/jogos/runas.js (DOM)`; painel, aba, capa dia/noite e card da biblioteca em `index.html`

## Mecânica

Jogo da memória com 8 pares de itens RPG (espada, escudo, poção, gema, chave roxa, coroa, pergaminho, ovo). Pontuação: `max(10, 200 - jogadas × 10)`.

## Controles

Toque/clique nas cartas.

## Padrões da Guilda

Botão Começar no meio da área de jogo, tela de fim dentro da área (título curto e
centralizado, pontuação, comparação com o recorde geral — "O recorde", nunca
"Seu recorde"), contadores só com símbolo SVG + valor (gema = pontos, troféu =
recorde), pontuação sempre inteira, música própria via WebAudio (`js/som.js`),
versões dia e noite (capa `-dia` e cena do jogo), pausa ao trocar de jogo ou sair
do navegador, tela cheia própria ao lado do play/olhinho, recorde exibido igual ao
da biblioteca/placar (o maior de todos). Ver [docs/projeto](../projeto/README.md).
