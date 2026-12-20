# Masmorra

- **Estreia:** 2026-12-19
- **Chave de pontuação:** `masmorra`
- **Teto no porteiro:** 2000 pontos (`TETOS` em `js/api/placar.js`) (não mudar — preserva os recordes)
- **Código:** `js/jogos/masmorra.js (canvas 320×320)`; painel, aba, capa dia/noite e card da biblioteca em `index.html`

## Mecânica

Labirinto 11×11 gerado a cada partida. Colete 5 gemas (+50 cada) e a chave roxa (+100) e saia pela porta com bônus de 5 pontos por segundo restante. 90 segundos, 3 vidas. O fantasma persegue pelo caminho mais curto, 1 passo a cada 3 do herói (só depois do passo 9); ao pegar, tira 1 vida e o herói fica no lugar. Dia em pedra/musgo, noite roxa escura.

## Controles

D-pad, deslizar o dedo ou teclado.

Segue os [Padrões da Guilda](../projeto/padroes.md).
