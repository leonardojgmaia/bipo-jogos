# Barco

- **Estreia:** 2026-12-19
- **Chave de pontuação:** `barco`
- **Teto no porteiro:** 1000 pontos (`TETOS` em `js/api/placar.js`)
- **Código:** `js/jogos/barco.js (canvas 320×320)`; painel, aba, capa dia/noite e card da biblioteca em `index.html`

## Mecânica

Desvie das pedras do rio e pegue moedas de ouro. Pontuação inteira: 1 ponto por metro + 10 por moeda. A correnteza acelera; 3 vidas, com invencibilidade breve ao bater. O barco sai do píer da guilda (visível ficando para trás) e, ao navegar 600 metros, atraca no píer do porto, que se aproxima nos metros finais com bandeirinhas de festa; a partida termina com vitória. Máximo: 600 pontos de distância mais as moedas do caminho (spawn limitado, abaixo de 1000).

## Controles

Segure as setinhas, arraste o dedo ou setas/A/D.

Segue os [Padrões da Guilda](../projeto/padroes.md).
