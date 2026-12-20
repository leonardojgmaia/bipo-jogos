# Masmorra

- **Estreia:** 2026-12-19
- **Chave de pontuação:** `masmorra` (não mudar — preserva os recordes)
- **Teto no porteiro:** 2000 pontos (`TETOS` em `js/api/placar.js`)
- **Código:** `js/jogos/masmorra.js (canvas 320×320)`; painel, aba, capa dia/noite e card da biblioteca em `index.html`

## Mecânica

Labirinto 11×11 gerado a cada partida. Colete 5 gemas (+50 cada) e a chave roxa (+100) e saia pela porta com bônus de 5 pontos por segundo restante. 90 segundos, 3 vidas. O fantasma persegue pelo caminho mais curto, 1 passo a cada 3 do herói (só depois do passo 9); ao pegar, tira 1 vida e o herói fica no lugar. Dia em pedra/musgo, noite roxa escura.

## Controles

D-pad, deslizar o dedo ou teclado.

## Padrões da Guilda

Botão Começar no meio da área de jogo, tela de fim dentro da área (título curto e
centralizado, pontuação, comparação com o recorde geral — "O recorde", nunca
"Seu recorde"), contadores só com símbolo SVG + valor (gema = pontos, troféu =
recorde), pontuação sempre inteira, música própria via WebAudio (`js/som.js`),
versões dia e noite (capa `-dia` e cena do jogo), pausa ao trocar de jogo ou sair
do navegador, tela cheia própria ao lado do play/olhinho, recorde exibido igual ao
da biblioteca/placar (o maior de todos). Ver [docs/projeto](../projeto/README.md).
