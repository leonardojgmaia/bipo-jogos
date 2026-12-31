# Fogos

- **Chave de pontuação:** `fogos` (não mudar — preserva os recordes)
- **Teto no porteiro:** 2050 pontos (`TETOS` em `js/api/placar.js`)
- **Código:** `js/jogos/fogos.js (canvas 320×403)`; painel, aba, capa dia/noite e card da biblioteca em `index.html`

## Mecânica

Extra de Ano Novo: da barcaça ancorada na praia, o jogador
lança foguetes sobre o mar para explodir dentro do anel de
estrelas sorteado no céu. Um toque lança o foguete mirando para
onde tocou e o segundo toque explode; o vento, mostrado na
bandeira da barcaça e no contador, empurra o foguete durante a
subida. Anel (posição e cor) e vento são sorteados a cada
foguete, sem repetir a partida anterior. Explodir bem no centro
do anel vale +125; as faixas por distância valem 100, 75, 40 e
15, e fora delas não pontua. São 16 foguetes, então o máximo é
16×125 = 2000. Foguete que cai no mar ou voa para longe é
perdido. No fim, a contagem regressiva da virada fecha com uma
salva final sobre a praia e o castelo da guilda. Noite com lua
e estrelas; dia com sol e nuvens, sem lua nem estrelas.

## Controles

Toque ou clique para lançar mirando e toque de novo para
explodir; no teclado, espaço ou Enter lança mirando no anel e
explode no segundo toque.

Segue os [Padrões da Guilda](../projeto/padroes.md).
