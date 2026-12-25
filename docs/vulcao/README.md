# Vulcão

- **Chave de pontuação:** `vulcao` (não mudar — preserva os recordes)
- **Teto no porteiro:** 2000 pontos (`TETOS` em `js/api/placar.js`)
- **Código:** `js/jogos/vulcao.js (canvas 320×403)`; painel, aba, capa dia/noite e card da biblioteca em `index.html`

## Mecânica

O vulcão da guilda acordou e a lava desce pelas encostas. O aventureiro
parte do acampamento na base e sobe saliência por saliência — três colunas
de pedra — até fincar a bandeira roxa da guilda na cratera. São 40
saliências (+10 cada), com um cristal azul (+50) numa das colunas a cada
4 degraus, e chegar ao topo rende +250 (máximo de 1.100 pontos). A lava
sobe sem parar por baixo, mais rápido perto do topo, e brasas caem da
cratera com a sombra avisando a coluna; ser alcançado pela lava ou levar
uma brasa tira 1 de 3 vidas (com breve invencibilidade). Noite roxa com
lua e estrelas sobre a encosta; dia azul-claro com sol e nuvens.

## Controles

Toque à esquerda ou à direita para pular para aquela saliência, ou no
meio para subir reto. No teclado, setas esquerda/direita sobem na diagonal
e seta para cima/espaço sobe reto.

Segue os [Padrões da Guilda](../projeto/padroes.md).
