# Tema dia/noite

Botão dia/noite no topo alterna tudo — hub, jogos, capas e até os sons (música
de dia mais aguda/alegre) — com a escolha salva. Jogo novo já nasce com versão
dia e noite. A versão original é a noite; a Mangueira nasceu de dia e ganhou
noite de grama escura.

- Hub clarinho de dia com fundo verde clarinho (diferente do amarelo das áreas
  biblioteca/placar, para dar profundidade), sol no dia e lua só na noite,
  colinas verdes de dia, castelo cinza de dia (o brasão roxo não muda).
- Capas com dia/noite próprios em símbolos `-dia` trocados pelo `js/tema.js`
  (CSS não alcança o conteúdo de `<use>`/`<symbol>`): sem estrelas nem lua de
  dia. Cena interna usa a paleta do material quando não é céu (Masmorra
  pedra/musgo com porta de madeira, Forja dois tons de marrom). Capas sempre
  inovando: fundo bem diferente dos vizinhos, dia e noite.
- Tela do Começar já abre no tema certo e troca ao alternar (`js/tema.js`
  redesenha os jogos em canvas — jogo novo em canvas precisa entrar no
  `redesenharJogos`).
- Contraste do dia: inputs clarinhos, links e ranking em dourado escuro (nada
  de amarelo no amarelo), telas de fim de partida e de pause clarinhas,
  histórias/explicações em marrom legível.
- Detalhes: poção do Draquinho vermelha de dia e azul de noite; capa do
  Draquinho de dia com colina bem clarinha e sem a bolinha com T; chave das
  Runas roxo forte para enxergar dia e noite; imagem principal sem nuvens,
  Draquinho voando menor/longe, sem ponta na cauda e com o rosto limpo.
