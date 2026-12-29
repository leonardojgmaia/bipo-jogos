# Cometa

- **Chave de pontuação:** `cometa` (não mudar — preserva os recordes)
- **Teto no porteiro:** 2050 pontos (`TETOS` em `js/api/placar.js`)
- **Código:** `js/jogos/cometa.js (canvas 320×403)`; painel, aba, capa dia/noite e card da biblioteca em `index.html`

## Mecânica

O cometa da guilda gira sozinho em órbita ao redor do planeta do
observatório, em 3 anéis de órbita (raios 78, 104 e 130), com o anel
atual destacado em dourado. São 3 voltas completas, cada uma mais
rápida (0,46, 0,55 e 0,65 radianos por segundo), até voltar ao
observatório no topo do planeta. Poeiras de estrela e asteroides são
sorteados a cada partida (nunca repete a anterior): a poeira vizinha
em anel distante exige ângulo maior para dar tempo de trocar duas
vezes, e asteroide nunca fica colado numa poeira do mesmo anel, então
sempre dá para coletar sem bater. O asteroide permanece na órbita
volta após volta — só some se o cometa bater nele; entram 5 na 1ª
volta, +1 na 2ª e +1 na 3ª (5/6/7 ativos por volta). A poeira não
coletada também permanece na órbita nas voltas seguintes, até ser
coletada. Cada poeira vale +35 (são 40),
completar uma volta vale +150 e a chegada ao observatório vale +150,
então o máximo é sempre 40×35 + 3×150 + 150 = 2000. Bater num
asteroide tira 1 das 3 vidas, com invulnerabilidade curta; perder as
3 vidas apaga o cometa. Noite com estrelas, nebulosa roxa e lua; dia
com sol e nuvens, sem lua nem estrelas.

## Controles

Toque dentro da órbita para aproximar do planeta e fora dela para
afastar, deslize o dedo ou o mouse para cima/baixo, ou use as setas
cima/baixo do teclado (W/S também). A troca de anel é suave e o
cometa nunca para de girar.

Segue os [Padrões da Guilda](../projeto/padroes.md).
