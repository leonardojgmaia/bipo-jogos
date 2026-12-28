# Geleira

- **Chave de pontuação:** `geleira` (não mudar — preserva os recordes)
- **Teto no porteiro:** 2050 pontos (`TETOS` em `js/api/placar.js`)
- **Código:** `js/jogos/geleira.js (canvas 320×403)`; painel, aba, capa dia/noite e card da biblioteca em `index.html`

## Mecânica

Na geleira mais distante da guilda, o pinguim de cachecol roxo acordou
longe do iglu, com peixes presos no gelo brilhante do lago congelado.
O tabuleiro é sorteado a cada partida (nunca repete o anterior): uma
grade de gelo de 7 colunas por 9 linhas, com 10 blocos de gelo como
obstáculos, 12 peixes espalhados pelos caminhos e o iglu no canto
superior direito. O gerador monta uma rota de 8 deslizes e só aceita
o tabuleiro se o solver BFS confirmar a rota perfeita em exatamente
8 deslizes — solução sempre garantida e máximo sempre 2000. Ao deslizar numa
direção, o pinguim escorrega em linha reta até bater num bloco ou na
borda, coletando os peixes do caminho; deslizar já encostado no gelo
não gasta deslize. São 20 deslizes para juntar os peixes e parar no
iglu: cada peixe vale +100, chegar ao iglu vale +500 e cada deslize
que sobrar vira bônus de +25. A rota perfeita (12 peixes + iglu) leva
8 deslizes em qualquer tabuleiro sorteado, então o máximo é sempre
1200 + 500 + 12×25 = 2000. Noite com
aurora boreal, lua e estrelas; dia com sol e nuvens, sem lua nem
estrelas.

## Controles

Deslize o dedo ou o mouse na direção desejada, ou use as setas do
teclado. O pinguim só para ao bater num bloco de gelo ou na borda da
geleira.

Segue os [Padrões da Guilda](../projeto/padroes.md).
