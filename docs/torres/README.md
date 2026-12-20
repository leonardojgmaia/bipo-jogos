# Torres

- **Estreia:** 2026-12-19
- **Chave de pontuação:** `torres` (não mudar — preserva os recordes)
- **Teto no porteiro:** 10000 pontos (`TETOS` em `js/api/placar.js`)
- **Código:** `js/jogos/torres.js (canvas)`; painel, aba, capa dia/noite e card da biblioteca em `index.html`

## Mecânica

Empilhe pedras que balançam penduradas numa corda: toque para soltar. A sobra da beirada cai e a torre estreita; encaixe perfeito +30, cada andar vale pontos e a altura aparece com símbolo de régua. Sol de dia (sem estrelas), lua e estrelas de noite.

## Controles

Toque/clique para soltar a pedra.

## Padrões da Guilda

Botão Começar no meio da área de jogo, tela de fim dentro da área (título curto e
centralizado, pontuação, comparação com o recorde geral — "O recorde", nunca
"Seu recorde"), contadores só com símbolo SVG + valor (gema = pontos, troféu =
recorde), pontuação sempre inteira, música própria via WebAudio (`js/som.js`),
versões dia e noite (capa `-dia` e cena do jogo), pausa ao trocar de jogo ou sair
do navegador, tela cheia própria ao lado do play/olhinho, recorde exibido igual ao
da biblioteca/placar (o maior de todos). Ver [docs/projeto](../projeto/README.md).
