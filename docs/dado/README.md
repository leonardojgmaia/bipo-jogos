# Dado

- **Estreia:** 2026-12-19
- **Chave de pontuação:** `dado` (não mudar — preserva os recordes)
- **Teto no porteiro:** 600 pontos (`TETOS` em `js/api/placar.js`)
- **Código:** `js/jogos/dado.js (DOM/SVG)`; painel, aba, capa dia/noite e card da biblioteca em `index.html`

## Mecânica

Mão de dados: 8 rodadas, 3 rolagens cada, 3 dados. Toque num dado para travar (só depois da primeira rolagem). Pontos: soma + par +15, sequência +30, trinca +50. Dados parados ao rolar (sem animação girando), área delimitada com dados e botão centrados.

## Controles

Botão Rolar e toque nos dados para travar.

## Padrões da Guilda

Botão Começar no meio da área de jogo, tela de fim dentro da área (título curto e
centralizado, pontuação, comparação com o recorde geral — "O recorde", nunca
"Seu recorde"), contadores só com símbolo SVG + valor (gema = pontos, troféu =
recorde), pontuação sempre inteira, música própria via WebAudio (`js/som.js`),
versões dia e noite (capa `-dia` e cena do jogo), pausa ao trocar de jogo ou sair
do navegador, tela cheia própria ao lado do play/olhinho, recorde exibido igual ao
da biblioteca/placar (o maior de todos). Ver [docs/projeto](../projeto/README.md).
