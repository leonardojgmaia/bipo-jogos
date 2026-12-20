# Dado

- **Estreia:** 2026-12-19
- **Chave de pontuação:** `dado`
- **Teto no porteiro:** 600 pontos (`TETOS` em `js/api/placar.js`) (não mudar — preserva os recordes)
- **Código:** `js/jogos/dado.js (DOM/SVG)`; painel, aba, capa dia/noite e card da biblioteca em `index.html`

## Mecânica

Mão de dados: 8 rodadas, 3 rolagens cada, 3 dados. Toque num dado para travar (só depois da primeira rolagem). Pontos: soma + par +15, sequência +30, trinca +50. Dados parados ao rolar (sem animação girando), área delimitada com dados e botão centrados.

## Controles

Botão Rolar e toque nos dados para travar.

Segue os [Padrões da Guilda](../projeto/padroes.md).
