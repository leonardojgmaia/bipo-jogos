# Mangueira

- **Estreia:** 2026-12-18
- **Chave de pontuação:** `mangueira` (não mudar — preserva os recordes)
- **Teto no porteiro:** 600 pontos (`TETOS` em `js/api/placar.js`)
- **Código:** `js/jogos/mangueira.js (canvas, D-pad)`; painel, aba, capa dia/noite e card da biblioteca em `index.html`

## Mecânica

Canhão de água no canto inferior esquerdo de um quintal gramado em perspectiva. Três cachorros (um branco, dois caramelos) perseguem o jato; +10 pontos por segundo sem nenhum pegar a água, por 60 segundos. Sem penalidade quando pegam: só param os pontos (com latido + splash). Cachorro inverte o desenho ao andar para a esquerda.

## Controles

Esquerda/direita miram; cima/baixo ajustam a força (passos rápidos, jato alcança a borda).

## Padrões da Guilda

Botão Começar no meio da área de jogo, tela de fim dentro da área (título curto e
centralizado, pontuação, comparação com o recorde geral — "O recorde", nunca
"Seu recorde"), contadores só com símbolo SVG + valor (gema = pontos, troféu =
recorde), pontuação sempre inteira, música própria via WebAudio (`js/som.js`),
versões dia e noite (capa `-dia` e cena do jogo), pausa ao trocar de jogo ou sair
do navegador, tela cheia própria ao lado do play/olhinho, recorde exibido igual ao
da biblioteca/placar (o maior de todos). Ver [docs/projeto](../projeto/README.md).
