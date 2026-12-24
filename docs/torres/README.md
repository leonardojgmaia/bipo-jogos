# Torres

- **Estreia:** 2026-12-19
- **Chave de pontuação:** `torres`
- **Teto no porteiro:** 1400 pontos (`TETOS` em `js/api/placar.js`)
- **Código:** `js/jogos/torres.js (canvas)`; painel, aba, capa dia/noite e card da biblioteca em `index.html`

## Mecânica

Empilhe pedras que balançam penduradas numa corda: toque para soltar. A sobra da beirada cai e a torre estreita; encaixe perfeito +30, cada andar vale 10 pontos e a altura aparece com símbolo de régua. A última peça (32º andar) é um telhado com chaminé e bandeira que coroa a torre; ao pô-lo a torre fica pronta e a partida termina com vitória (sem gerar nova pedra); se a pedra cair inteira, a obra acaba. Máximo teórico: 960 pontos (32 andares × 30). Sol de dia (sem estrelas), lua e estrelas de noite.

## Controles

Toque/clique para soltar a pedra.

Segue os [Padrões da Guilda](../projeto/padroes.md).
