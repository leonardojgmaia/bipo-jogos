# Barco

- **Estreia:** 2026-12-19
- **Chave de pontuação:** `barco` (não mudar — preserva os recordes)
- **Teto no porteiro:** 5000 pontos (`TETOS` em `js/api/placar.js`)
- **Código:** `js/jogos/barco.js (canvas 320×320)`; painel, aba, capa dia/noite e card da biblioteca em `index.html`

## Mecânica

Desvie das pedras do rio e pegue moedas de ouro. Pontuação inteira: 1 ponto por metro + 10 por moeda. A correnteza acelera; 3 vidas, com invencibilidade breve ao bater.

## Controles

Segure as setinhas, arraste o dedo ou setas/A/D.

## Padrões da Guilda

Botão Começar no meio da área de jogo, tela de fim dentro da área (título curto e
centralizado, pontuação, comparação com o recorde geral — "O recorde", nunca
"Seu recorde"), contadores só com símbolo SVG + valor (gema = pontos, troféu =
recorde), pontuação sempre inteira, música própria via WebAudio (`js/som.js`),
versões dia e noite (capa `-dia` e cena do jogo), pausa ao trocar de jogo ou sair
do navegador, tela cheia própria ao lado do play/olhinho, recorde exibido igual ao
da biblioteca/placar (o maior de todos). Ver [docs/projeto](../projeto/README.md).
