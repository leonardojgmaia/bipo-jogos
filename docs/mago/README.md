# Mago

- **Estreia:** 2026-12-19
- **Chave de pontuação:** `mago` (não mudar — preserva os recordes)
- **Teto no porteiro:** 3000 pontos (`TETOS` em `js/api/placar.js`)
- **Código:** `js/jogos/mago.js (DOM)`; painel, aba, capa dia/noite e card da biblioteca em `index.html`

## Mecânica

Quiz medieval/RPG: 10 perguntas sorteadas de um banco de 20, alternativas embaralhadas, 15 segundos por pergunta. Acerto vale 100 + 5 por segundo restante; erro/tempo esgotado revela a resposta certa.

## Controles

Toque/clique na alternativa.

## Padrões da Guilda

Botão Começar no meio da área de jogo, tela de fim dentro da área (título curto e
centralizado, pontuação, comparação com o recorde geral — "O recorde", nunca
"Seu recorde"), contadores só com símbolo SVG + valor (gema = pontos, troféu =
recorde), pontuação sempre inteira, música própria via WebAudio (`js/som.js`),
versões dia e noite (capa `-dia` e cena do jogo), pausa ao trocar de jogo ou sair
do navegador, tela cheia própria ao lado do play/olhinho, recorde exibido igual ao
da biblioteca/placar (o maior de todos). Ver [docs/projeto](../projeto/README.md).
