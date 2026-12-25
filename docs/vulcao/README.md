# Vulcão

- **Chave de pontuação:** `vulcao` (não mudar — preserva os recordes)
- **Teto no porteiro:** 2000 pontos (`TETOS` em `js/api/placar.js`)
- **Código:** `js/jogos/vulcao.js (canvas 320×403)`; painel, aba, capa dia/noite e card da biblioteca em `index.html`

## Mecânica

O vulcão da guilda acordou e a lava desce pelas encostas. O aventureiro
parte do acampamento na base e sobe saliência por saliência pela encosta
inclinada — cada degrau tem 2 ou 3 saliências alternativas bem espaçadas
(uma em cada faixa da tela, degraus de 48–60px, as do próximo degrau com
borda dourada), então há mais de um caminho até o topo — até fincar a
bandeira roxa da guilda na cratera fumegante. São 40 degraus (+10 cada),
com um cristal azul (+50) a cada 4 degraus posicionado sobre a saliência
de uma das rotas e coletado por proximidade durante o voo de chegada a
ela; chegar ao topo rende +250 (máximo de 1.100 pontos). A lava enche a
base desde o início e sobe continuamente atrás do aventureiro (27 px/s
no início, acelerando +0,45 por degrau até ~45 px/s perto do topo) — pular não empurra a lava para baixo — e brasas alongadas com rastro de
fagulhas caem da cratera, com a sombra avisando onde vão cair; ser
alcançado pela lava ou levar uma brasa tira 1 de 3 vidas (com breve
invencibilidade) e o aventureiro pula automaticamente para a próxima
saliência, com a lava continuando a subir de onde está, sem reiniciar. Noite roxa com lua e estrelas sobre o cone; dia
azul-claro com sol e nuvens.

## Controles

Toque à esquerda, no meio ou à direita para escolher a saliência
alternativa daquele lado e montar seu caminho até o topo. No teclado, setas esquerda/direita e seta para
cima/espaço escolhem o arco correspondente.

Segue os [Padrões da Guilda](../projeto/padroes.md).
