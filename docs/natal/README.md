# Natal

Jogo extra de data comemorativa (Natal), fora da fila dos "Em breve": em
feriado ou data comemorativa sai um jogo temático extra, sem consumir a fila.

- **Chave de pontuação:** `natal` (não mudar — preserva os recordes)
- **Teto no porteiro:** 1500 pontos (`TETOS` em `js/api/placar.js`)
- **Código:** `js/jogos/natal.js (canvas 320×403)`; painel, aba, capa dia/noite e card da biblioteca em `index.html`

## Mecânica

O trenó do Papai Noel voa sobre os telhados nevados da guilda, com a rena de
nariz vermelho abrindo caminho, e as casas com chaminé passam por baixo cada
vez mais rápido. Tocar solta o presente, que cai com gravidade e é empurrado
pelo vento da noite (que muda de força e direção de tempos em tempos): acertar
a boca da chaminé vale +50, o presente dourado (quinto e décimo) vale +100;
cair no telhado ou na neve não vale nada. São 12 presentes por partida
(máximo de 700 pontos); pontuação sempre inteira. Noite azul-marinho com lua,
estrelas e neve caindo; dia azul-claro com sol sobre a neve.

## Controles

Toque/clique (ou barra de espaço) solta o presente do trenó, um de cada vez.

Segue os [Padrões da Guilda](../projeto/padroes.md).
