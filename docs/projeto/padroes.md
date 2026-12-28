# Padrões da Guilda

Padrões que valem para todos os jogos (não repetir nos docs de cada jogo):

- Botão Começar no meio da área de jogo, sumindo ao começar.
- Tela de fim dentro da área de jogo, sem pop-up: título curto e centralizado,
  pontuação, comparação com o recorde geral ("O recorde", nunca "Seu recorde"),
  troféu e Tentar novamente; persiste ao trocar de jogo e voltar.
- Contadores só com símbolo SVG + valor, sem label (gema = pontos, troféu =
  recorde, e um símbolo próprio para cada contador).
- Pontuação sempre inteira. Jogos novos (a partir de 2026-12-28) nascem com
  pontuação máxima por volta de 2000, com o teto do porteiro justo logo acima
  do máximo alcançável; jogos já lançados mantêm seus máximos e tetos.
- Fase sorteada a cada partida (regra de 2026-12-28): nenhum jogo pode
  ser sempre a mesma fase — layout, posições, ordem ou fase inicial mudam
  a cada Começar, sem mudar pontuação/máximo dos jogos já lançados e
  sempre com solução garantida quando houver tabuleiro.
- Música própria via WebAudio e efeitos sonoros, com a escolha de som salva.
- Versões dia e noite: capa própria de dia e de noite e cena do jogo nos dois
  temas; capas sempre com fundos diferentes entre si.
- Pausa ao trocar de jogo ou sair do navegador, com Continuar/Recomeçar.
- Tela cheia própria ao lado do play/olhinho; olhinho fechado por padrão com
  história curta e explicação simples.
- Recorde exibido no jogo igual ao da biblioteca/placar (o maior de todos);
  medalhas de ouro, prata e bronze para os 3 primeiros de cada ranking.
- Arte em SVG (cenas completas), nunca emoticons; temática anime e RPG
  medieval; nome simples de uma palavra; mecânica realmente diferente.
- Ícones SVG alinhados nos botões, play escuro em botão amarelo.
- Jogo novo entra como "Novo" primeiro na biblioteca/abas, mostrando as duas
  tags (Novo e estilo) lado a lado no card, a página abre nele,
  e um novo "Em breve" entra por último, à direita da fila.
