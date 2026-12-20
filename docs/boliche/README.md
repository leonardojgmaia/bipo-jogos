# Boliche

- **Estreia:** 2026-12-19
- **Chave de pontuação:** `boliche` (não mudar — preserva os recordes)
- **Teto no porteiro:** 800 pontos (`TETOS` em `js/api/placar.js`)
- **Código:** `js/jogos/boliche.js (canvas 320×403)`; painel, aba, capa dia/noite e card da biblioteca em `index.html`

## Mecânica

A mira balança — inclusive para fora da pista, podendo errar tudo. Toque na pista para lançar. 5 jogadas, cada pino 10 pontos, strike +50 (sem ser fácil). Pinos com pescoço e faixas, próximos, caindo em cadeia de forma caótica. Pista larga cobrindo os pinos, sem parte roxa no fim.

## Controles

Toque/clique na pista para lançar.

## Padrões da Guilda

Botão Começar no meio da área de jogo, tela de fim dentro da área (título curto e
centralizado, pontuação, comparação com o recorde geral — "O recorde", nunca
"Seu recorde"), contadores só com símbolo SVG + valor (gema = pontos, troféu =
recorde), pontuação sempre inteira, música própria via WebAudio (`js/som.js`),
versões dia e noite (capa `-dia` e cena do jogo), pausa ao trocar de jogo ou sair
do navegador, tela cheia própria ao lado do play/olhinho, recorde exibido igual ao
da biblioteca/placar (o maior de todos). Ver [docs/projeto](../projeto/README.md).
