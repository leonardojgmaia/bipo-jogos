# Vulcão

- **Chave de pontuação:** `vulcao` (não mudar — preserva os recordes)
- **Teto no porteiro:** 2000 pontos (`TETOS` em `js/api/placar.js`)
- **Código:** `js/jogos/vulcao.js (canvas 320×403)`; painel, aba, capa dia/noite e card da biblioteca em `index.html`

## Mecânica

O vulcão da guilda acordou e a lava desce pelas encostas. O aventureiro
parte do acampamento na base e sobe saliência por saliência pela encosta
inclinada — plataformas de pedra de larguras e alturas variadas — até
fincar a bandeira roxa da guilda na cratera fumegante. São 40 saliências
(+10 cada), com um cristal azul (+50) a cada 4 degraus posicionado num
dos três arcos de pulo (esquerda, meio ou direita, mostrados pontilhados)
e coletado por proximidade durante o voo; chegar ao topo rende +250
(máximo de 1.100 pontos). A lava enche a base desde o início e sobe
continuamente atrás do aventureiro (15 px/s no início, acelerando até
~26 px/s perto do topo) — pular não empurra a lava para baixo — e brasas alongadas com rastro de
fagulhas caem da cratera, com a sombra avisando onde vão cair; ser
alcançado pela lava ou levar uma brasa tira 1 de 3 vidas (com breve
invencibilidade) e o aventureiro pula automaticamente para a próxima
saliência, com a lava continuando a subir de onde está, sem reiniciar. Noite roxa com lua e estrelas sobre o cone; dia
azul-claro com sol e nuvens.

## Controles

Toque à esquerda, no meio ou à direita para escolher o arco do pulo e
passar pelo cristal. No teclado, setas esquerda/direita e seta para
cima/espaço escolhem o arco correspondente.

Segue os [Padrões da Guilda](../projeto/padroes.md).
