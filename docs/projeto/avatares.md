# Avatares de perfil

Biblioteca de avatares SVG em `svg/avatares.svg`, no mesmo estilo do avatar
atual (boneco no círculo, anel dourado, pescoço curto ligado ao corpo, pele
onde é pele): **12 classes × homem/mulher × noite/dia = 48 símbolos**,
`viewBox="0 0 120 120"`, fundo roxo escuro `#2b1a5e` à noite e azul clarinho
`#bfe3ff` de dia (o fundo já vai embutido em cada símbolo).

A seleção aparece nas modais **Adicionar usuário** e **Editar usuário** do
`/controle` e, no ambiente de jogar, nas modais **Cadastre-se** e **Editar
meu usuário**, com setas de carrossel ao lado da imagem, sem título embaixo
(Adicionar/Cadastre-se começam no Humano homem; Editar abre no avatar
salvo). No jogo, o avatar salvo aparece ao lado do nome no **placar**
(geral e por jogo, medalha preservada), no líder da **biblioteca**, no
botão nome do topo (logado) e no modal de **perfil** da pessoa; o porteiro
do placar (`js/api/placar.js`) devolve o avatar de cada jogador buscando em
`usuarios` pelo nome (sem cadastro ou sem a coluna, padrão). O id escolhido **é salvo no
banco**, na coluna `avatar` de `public.usuarios` (texto, padrão
`'humano-homem'`, check com os 24 ids — criada por
`querys/supabase-usuarios.sql`). O porteiro valida o id contra a lista
(`js/api/_lib.js`); id fora da lista é rejeitado. Lista de usuários, login
do `/controle`, cadastro/login/editar do jogador retornam o avatar, e a
sessão do jogador o guarda. Ao abrir o jogo logado (e ao abrir o Editar
meu usuário), o cliente recupera o avatar do banco pela ação `avatar` do
porteiro do jogador (devolve só o avatar, público no placar) e atualiza a
sessão — sessão antiga sem avatar ou avatar trocado no `/controle` depois
do login não ficam presos no padrão; no placar, o avatar do banco vence o
da sessão. Se a coluna ainda não existir (SQL não rodado),
login e lista continuam funcionando com o padrão, e salvar avatar responde
pedindo para rodar o SQL. O Humano homem é a mesma figura do avatar atual
(`#i-avatar`); a Humana é a versão feminina dele.

## Classes e IDs

Padrão do ID: `avatar-<classe>-<homem|mulher>-<noite|dia>`.

| Classe | `<classe>` |
| --- | --- |
| Humano | `humano` |
| Bárbaro | `barbaro` |
| Mago | `mago` |
| Arqueiro Elfo | `arqueiro-elfo` |
| Clérigo | `clerigo` |
| Goblin | `goblin` |
| Lobisomem | `lobisomem` |
| Ladino | `ladino` |
| Bardo | `bardo` |
| Druida | `druida` |
| Bruxo | `bruxo` |
| Vampiro | `vampiro` |

## Uso pelo JavaScript (`js/avatares.js`)

O arquivo `js/avatares.js` guarda os 48 desenhos e expõe `window.Avatares`.
O **id estável para salvar no banco** é classe+sexo, sem o tema
(ex.: `mago-mulher`); dia/noite vem do tema da tela na hora de desenhar.

```js
Avatares.lista                  // [{id, classeId, classe, sexoId, sexo}...] (24)
Avatares.padrao                 // 'humano-homem'
Avatares.obter('mago-mulher')   // {id, classeId, classe, sexoId, sexo, rotulo}
Avatares.svg('mago-mulher', true)  // string <svg> pronta (true = dia)
Avatares.proximo(id)            // próximo id da lista (dá a volta)
Avatares.anterior(id)           // id anterior da lista (dá a volta)
```

`svg/avatares.svg` continua como a biblioteca-fonte dos desenhos (símbolos
`avatar-<classe>-<homem|mulher>-<noite|dia>`, cada um com `<title>`).
