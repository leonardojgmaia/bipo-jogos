# Farol

- **Estreia:** 2026-12-21
- **Chave de pontuação:** `farol` (não mudar — preserva os recordes)
- **Teto no porteiro:** 10000 pontos (`TETOS` em `js/api/placar.js`)
- **Código:** `js/jogos/farol.js (canvas 320×403)`; painel, aba, capa dia/noite e card da biblioteca em `index.html`

## Mecânica

Arraste para girar o feixe de luz do farol. Os barcos vêm dos dois lados do
mar em direção às pedras da ilha, cada vez mais rápido e com mais frequência:
mantenha a luz em um barco até o círculo acima dele encher para guiá-lo de
volta ao porto. Pontuação inteira: 250 pontos por barco guiado e 500 pelo
barco dourado (mais rápido e precisa de mais tempo de luz), contados ao
guiar. Barco que bate nas pedras tira 1 vida (3 vidas); a partida termina
sem vidas ou, ao guiar 20 barcos, com o amanhecer no porto (sol nascendo, feixe apagando e barcos atracados no píer), com vitória. O HUD mostra o contador de
barcos guiados (x/20). Máximo teórico: 10000 pontos (20 barcos × 500). Noite com lua e estrelas; dia com sol e nuvens, feixe mais claro.

## Controles

Arraste o dedo/mouse na área de jogo para apontar a luz ou use as setas
esquerda/direita (ou A/D) para girar o feixe.

Segue os [Padrões da Guilda](../projeto/padroes.md).
