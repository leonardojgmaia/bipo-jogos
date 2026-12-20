# Balão

- **Estreia:** 2026-12-20
- **Chave de pontuação:** `balao` (não mudar — preserva os recordes)
- **Teto no porteiro:** 1500 pontos (`TETOS` em `js/api/placar.js`)
- **Código:** `js/jogos/balao.js (canvas 320×403)`; painel, aba, capa dia/noite e card da biblioteca em `index.html`

## Mecânica

Segure para aquecer o balão e subir; solte para esfriar e descer, com inércia.
O vento lateral muda a cada poucos segundos e empurra o balão de verdade.
Pontuação inteira: 1 ponto por metro de altitude + 20 por gema. Nuvens de
tempestade tiram 1 vida (3 vidas); o voo termina quando as vidas acabam.
Dia com sol e céu azul, noite com lua e estrelas.

## Controles

Segure o dedo/mouse na área de jogo ou segure Espaço/seta para cima/W.

Segue os [Padrões da Guilda](../projeto/padroes.md).
