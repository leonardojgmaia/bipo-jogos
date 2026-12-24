# Guilda de Jogos — arquitetura e estrutura

Site de jogos diários da guilda, publicado na Vercel a partir deste repositório
(versão única oficial). Sem framework e sem build: HTML, CSS e JavaScript puros,
arte sempre em SVG (cenas completas, nunca emoticons como arte).

## Estrutura de pastas

```
index.html          página dos jogos (hub, painéis, capas SVG, biblioteca, placar)
controle.html       página administrativa /controle (sem link no index, noindex)
privacidade.html    Política de Privacidade (link no rodapé do index)
favicon.svg         escudo da guilda (logo e favicon)
vercel.json         cleanUrls (serve /controle a partir de controle.html)
css/
  base.css          variáveis, tela cheia, topo, hero
  cards.css         cards, capas, tags, contadores
  jogos.css         área de jogo, canvas, D-pad, abas dos jogos
  partidas.css      fim de partida, pausa, Começar, responsivo
  placar.css        tabela do placar, olhinho, história
  carrosseis.css    carrosséis (biblioteca, placar, em breve) e contato
  tema-dia.css      tema dia (body.dia)
  ajustes.css       ajustes recentes (cards, medalhas, botões)
  controle.css      estilos só do /controle
js/
  placar.js         placar local + global, recordes, medalhas (define o $)
  som.js            música por jogo + efeitos (WebAudio), destrava áudio no iPhone
  fim-de-partida.js tela de conclusão dentro da área de jogo
  hub.js            abas, navegação, tela cheia por jogo, anti-zoom
  pausa.js          pausa ao trocar de jogo/sair; botão play/pause
  contato.js        formulário de contato (via porteiro)
  apoie.js          copiar a chave Pix da seção Apoie a Guilda
  privacidade.js    dia/noite da página de Política de Privacidade
  tema.js           dia/noite: troca capas -dia e redesenha canvas
  inicio.js         olhinho de informações e carregamento inicial
  controle.js       lógica do /controle
  jogos/<nome>.js   um arquivo por jogo
  api/              implementação das funções serverless (porteiro)
api/                entradas mínimas exigidas pela Vercel (re-exportam js/api/)
querys/             scripts SQL do Supabase
docs/               esta documentação (um README por jogo + docs/projeto/)
```

Os CSS do hub são blocos contíguos do antigo `style.css`, na mesma ordem de
cascata — a ordem dos `<link>` no `index.html` importa. Todos os assets levam
`?v=<versão>` contra cache velho; subir a versão a cada publicação.

## Regras de interface (resumo)

Mobile primeiro; área de jogo primeiro, um jogo por vez em abas roláveis com
setas; depois biblioteca, placar e próximos jogos em carrossel com encaixe no
meio e setas no mesmo padrão. Título só "Guilda de Jogos" com o escudo ao lado;
fontes Cinzel/Cinzel Decorative; nome do aventureiro com até 10 caracteres, sem
saudação. Cada jogo: olhinho (fechado por padrão) com história em itálico +
explicação, play/pause amarelo só com ícone e tela cheia própria, Começar no
meio da área, fim de partida dentro da área sem pop-up/scroll/corte, animação ao
acertar, contadores numa linha só com símbolo SVG + valor, pontos inteiros,
recorde exibido = recorde geral do jogo. Informações do projeto/GitHub não
aparecem para os usuários — só aqui na documentação e no README.

- [Padrões da Guilda](padroes.md)

## Apoie a Guilda

Botão coração no topo, ao lado do Sobre (ordem: Perfil/Sair quando logado,
Sobre, Apoie, Administrador, Som, Dia/Noite; some na tela cheia junto com
Sobre/Administrador) rola até a seção `#apoie`, logo após o Sobre o
criador, no padrão das seções `.card`, com QR Code Pix
(payload copia-e-cola BR Code embutido como SVG inline no `index.html`, sem
valor fixo), chave Pix aleatória pública
`f7cea708-d667-436d-9422-b99d083763f6` em caixa tracejada e botão de copiar
com confirmação. Copiar em `js/apoie.js`; estilos no fim de `css/ajustes.css`.

## AdSense (preparado, desligado)

Política de Privacidade publicada e espaços de anúncio reservados e
invisíveis (laterais 160×600 no desktop largo, um espaço entre Biblioteca
e Placar no mobile, nunca dentro do jogo), sem script do Google e sem
`ads.txt` — Leonardo ainda não criou domínio nem cadastro. Passo a passo
de ativação em [adsense.md](adsense.md).
