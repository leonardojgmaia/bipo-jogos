# Forja

- **Estreia:** 2026-12-19
- **Chave de pontuação:** `forja` (não mudar — preserva os recordes)
- **Teto no porteiro:** 500 pontos (`TETOS` em `js/api/placar.js`)
- **Código:** `js/jogos/forja.js (canvas 320×403)`; painel, aba, capa dia/noite e card da biblioteca em `index.html`

## Mecânica

Ritmo do martelo: o marcador corre pela barra (embaixo da bigorna) e você martela a espada em brasa. 10 marteladas: perfeito (verde central) 50, bom 25, perto 10, fora 0. O marcador acelera a cada martelada. Forja em dois tons de marrom, dia e noite.

## Controles

Toque/clique ou Espaço/Enter.

## Padrões da Guilda

Botão Começar no meio da área de jogo, tela de fim dentro da área (título curto e
centralizado, pontuação, comparação com o recorde geral — "O recorde", nunca
"Seu recorde"), contadores só com símbolo SVG + valor (gema = pontos, troféu =
recorde), pontuação sempre inteira, música própria via WebAudio (`js/som.js`),
versões dia e noite (capa `-dia` e cena do jogo), pausa ao trocar de jogo ou sair
do navegador, tela cheia própria ao lado do play/olhinho, recorde exibido igual ao
da biblioteca/placar (o maior de todos). Ver [docs/projeto](../projeto/README.md).
