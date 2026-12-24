# Circo

- **Chave de pontuação:** `circo` (não mudar — preserva os recordes)
- **Teto no porteiro:** 1200 pontos (`TETOS` em `js/api/placar.js`)
- **Código:** `js/jogos/circo.js (canvas 320×403)`; painel, aba, capa dia/noite e card da biblioteca em `index.html`

## Mecânica

Equilíbrio na corda bamba dentro da tenda do circo. A equilibrista anda
sozinha e a inclinação obedece à física: quanto mais inclinada, mais a
gravidade puxa para o mesmo lado, e rajadas de vento (cada vez mais fortes a
cada travessia) empurram para um dos lados. Arrastar para a esquerda/direita
inclina para compensar. Pontuação inteira: 2 pontos por metro, +20 ao passar
bem equilibrada (|inclinação| pequena) pela argola dourada e +100 a cada
travessia de 40 metros. Inclinar além do limite derruba na rede de segurança
e tira 1 vida (3 vidas); a partida termina sem vidas ou ao completar as
3 travessias (120 metros), com vitória. Máximo teórico: 780 pontos
(120m × 2 + 3 × 100 + até 12 argolas × 20). Noite com lua, estrelas
e luzes da tenda acesas; dia com sol no alto da tenda e faixas claras.

## Controles

Arraste o dedo/mouse para a esquerda ou para a direita para inclinar, ou use
as setas esquerda/direita (ou A/D).

Segue os [Padrões da Guilda](../projeto/padroes.md).
