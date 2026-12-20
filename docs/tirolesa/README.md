# Tirolesa

- **Estreia:** 2026-12-20
- **Chave de pontuação:** `tirolesa` (não mudar — preserva os recordes)
- **Teto no porteiro:** 1500 pontos (`TETOS` em `js/api/placar.js`)
- **Código:** `js/jogos/tirolesa.js (canvas 320×403)`; painel, aba, capa dia/noite e card da biblioteca em `index.html`

## Mecânica

Segure para frear e subir, solte para acelerar e balançar para baixo. Colete gemas (+20), desvie dos morcegos do cânion e complete 3 descidas (+100 por descida, bônus pelas vidas no fim). Jogo "Novo" atual.

## Controles

Segurar/soltar o toque ou tecla.

## Padrões da Guilda

Botão Começar no meio da área de jogo, tela de fim dentro da área (título curto e
centralizado, pontuação, comparação com o recorde geral — "O recorde", nunca
"Seu recorde"), contadores só com símbolo SVG + valor (gema = pontos, troféu =
recorde), pontuação sempre inteira, música própria via WebAudio (`js/som.js`),
versões dia e noite (capa `-dia` e cena do jogo), pausa ao trocar de jogo ou sair
do navegador, tela cheia própria ao lado do play/olhinho, recorde exibido igual ao
da biblioteca/placar (o maior de todos). Ver [docs/projeto](../projeto/README.md).
