# Pipa

- **Estreia:** 2026-12-19
- **Chave de pontuação:** `pipa` (não mudar — preserva os recordes)
- **Teto no porteiro:** 1500 pontos (`TETOS` em `js/api/placar.js`)
- **Código:** `js/jogos/pipa.js (canvas 320×403)`; painel, aba, capa dia/noite e card da biblioteca em `index.html`

## Mecânica

Voo de 60 segundos: guie a pipa subindo e descendo, colete estrelas (+20) e desvie das nuvens pesadas (−15). Rajadas de vento (mudam a cada 4–8s) empurram a pipa de verdade.

## Controles

Arraste o dedo ou setas/WASD (inclui cima/baixo).

## Padrões da Guilda

Botão Começar no meio da área de jogo, tela de fim dentro da área (título curto e
centralizado, pontuação, comparação com o recorde geral — "O recorde", nunca
"Seu recorde"), contadores só com símbolo SVG + valor (gema = pontos, troféu =
recorde), pontuação sempre inteira, música própria via WebAudio (`js/som.js`),
versões dia e noite (capa `-dia` e cena do jogo), pausa ao trocar de jogo ou sair
do navegador, tela cheia própria ao lado do play/olhinho, recorde exibido igual ao
da biblioteca/placar (o maior de todos). Ver [docs/projeto](../projeto/README.md).
