# Estrela

- **Estreia:** 2026-12-18
- **Chave de pontuação:** `pega-a-estrela` (não mudar — preserva os recordes)
- **Teto no porteiro:** 1500 pontos (`TETOS` em `js/api/placar.js`)
- **Código:** `js/jogos/estrela.js (DOM)`; painel, aba, capa dia/noite e card da biblioteca em `index.html`

## Mecânica

Reflexo: toque na estrela mágica o máximo de vezes em 30 segundos; cada toque vale 10 pontos e ela foge para outro lugar. Conta no primeiro toque (pointerdown), com explosão de faíscas.

## Controles

Toque/clique na estrela.

## Padrões da Guilda

Botão Começar no meio da área de jogo, tela de fim dentro da área (título curto e
centralizado, pontuação, comparação com o recorde geral — "O recorde", nunca
"Seu recorde"), contadores só com símbolo SVG + valor (gema = pontos, troféu =
recorde), pontuação sempre inteira, música própria via WebAudio (`js/som.js`),
versões dia e noite (capa `-dia` e cena do jogo), pausa ao trocar de jogo ou sair
do navegador, tela cheia própria ao lado do play/olhinho, recorde exibido igual ao
da biblioteca/placar (o maior de todos). Ver [docs/projeto](../projeto/README.md).
