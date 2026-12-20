# Arqueira

- **Estreia:** 2026-12-18
- **Chave de pontuação:** `acerte-o-alvo` (não mudar — preserva os recordes)
- **Teto no porteiro:** 500 pontos (`TETOS` em `js/api/placar.js`)
- **Código:** `js/jogos/arqueira.js (canvas 320×403)`; painel, aba, capa dia/noite e card da biblioteca em `index.html`

## Mecânica

Tiro ao alvo contínuo: o alvo se move e acelera levemente a cada flecha (velocidade reseta ao recomeçar). A flecha só sai no clique/toque; impacto mostra anel e buraquinho, sem marcação persistente. 10 flechas.

## Controles

Mova a mira e toque/clique para atirar.

## Padrões da Guilda

Botão Começar no meio da área de jogo, tela de fim dentro da área (título curto e
centralizado, pontuação, comparação com o recorde geral — "O recorde", nunca
"Seu recorde"), contadores só com símbolo SVG + valor (gema = pontos, troféu =
recorde), pontuação sempre inteira, música própria via WebAudio (`js/som.js`),
versões dia e noite (capa `-dia` e cena do jogo), pausa ao trocar de jogo ou sair
do navegador, tela cheia própria ao lado do play/olhinho, recorde exibido igual ao
da biblioteca/placar (o maior de todos). Ver [docs/projeto](../projeto/README.md).
