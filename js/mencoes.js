/* Menções e selo de apoiador — dados compartilhados entre o perfil
   (js/perfil.js) e os Agradecimentos (js/agradecimentos.js), sem
   duplicar. Quem apoiou com dinheiro entra em APOIADORES com o
   rótulo do selo (Apoiador/Apoiadora). Todo jogador tem menção:
   texto próprio em MENCOES ou, para quem ainda não tem, o texto
   padrão de boas-vindas. DESTAQUES são as menções especiais
   originais, com nome dourado nos Agradecimentos. */
(function(){
  const APOIADORES={'Fabi Maia':'Apoiadora'};
  const DESTAQUES=new Set(['Fabi Maia','Gianluca']);
  const MENCOES={
    'Fabi Maia':'Minha amada esposa, obrigado por todo o apoio dentro e fora do jogo e por acreditar nas missões!',
    'Gianluca':'Os recordes dele quebravam o ranking e inspiraram os novos limites dos jogos. Obrigado por jogar tão bem que a Guilda precisou se reinventar!',
    'Alonso Von':'Viajante de inúmeros caminhos, Alonso Von percorreu as mais diversas missões da Guilda e, com frequência, fez seu nome ressoar entre os mais honrados do salão. Sua presença constante mantém viva a chama da disputa e inspira os demais aventureiros. Receba, pois, nossa sincera gratidão por trilhar esta jornada conosco.',
    'Brunovisk':'Dotado de mente arguta e espírito de mago, Brunovisk enfrentou os enigmas do grimório com rara destreza, demonstrando que o conhecimento também pode ser uma arma poderosa. Suas respostas certeiras ecoam pelos corredores da Guilda como encantamentos bem lançados. Agradecemos por compartilhar conosco tamanha sabedoria.',
    'Cezana':'Guardião zeloso da luz que orienta os navegantes, Cezana conduziu embarcações em meio à escuridão com firmeza e serenidade. Graças à sua vigilância, muitos barcos encontraram o caminho seguro até o porto. Que esta homenagem reconheça sua dedicação e preserve acesa a chama do nosso agradecimento.',
    'Euglema':'Presença fiel e constante nas missões da Guilda, Euglema jamais deixou de atender ao chamado da aventura. Sua participação, marcada pela perseverança e pelo entusiasmo, fortalece os laços que unem nossa companhia. Receba nossa gratidão por permanecer ao nosso lado em tantas jornadas.',
    'Fabricio':'Sobre a corda bamba, onde cada passo exige coragem e absoluto equilíbrio, Fabricio apresentou-se com a elegância dos grandes artistas do picadeiro. Nem as rajadas mais caprichosas foram capazes de abalar sua concentração. Agradecemos pelo espetáculo memorável que ofereceu à Guilda.',
    'Jj':'Toda grande jornada começa com um ato de coragem, e Jj escolheu iniciar a sua rumo às estrelas, a bordo do foguete da Guilda. Que essa estreia seja apenas o prenúncio de muitas outras conquistas em terras ainda desconhecidas. Obrigado por embarcar conosco nesta aventura.',
    'João':'Entre o fogo da forja e a luz do farol, João revelou-se artesão habilidoso e guia confiável. Seu martelo moldou o aço com precisão, enquanto sua atenção conduziu embarcações em segurança. Agradecemos por ajudar a forjar, com talento e dedicação, a história da nossa Guilda.',
    'Jotape':'Sem hesitar diante das alturas, Jotape estreou descendo pela tirolesa, enfrentando o vento e os morcegos com notável bravura. Sua chegada trouxe novo ânimo às fileiras da Guilda e a promessa de grandes feitos. Receba nosso agradecimento por aceitar o chamado da aventura.',
    'Let':'Exploradora incansável, Let percorreu quase todos os recantos conhecidos da Guilda, sempre movida pela curiosidade e pelo desejo de descobrir novos desafios. Seu espírito aventureiro ilumina caminhos que outros ainda não ousaram trilhar. Obrigado por desbravar, com tanta dedicação, cada missão que lhe foi apresentada.',
    'Lívia':'Campeã de múltiplas artes, Lívia destacou-se nas runas, nos enigmas do mago, na precisão do boliche e na construção das pontes. Sua versatilidade e seu talento elevaram o nível das disputas e engrandeceram o nome da Guilda. Receba, com admiração, o nosso mais sincero agradecimento.',
    'Maria Edua':'Com mira firme e pulso seguro, Maria Edua fez os pinos tombarem como soldados vencidos diante de uma grande campeã. Sua atuação na taverna foi digna dos cantos que celebram os feitos mais memoráveis. Agradecemos por brindar a Guilda com tamanho talento.',
    'Mario':'Construtor paciente e engenhoso, Mario lançou tábuas sobre as águas e atravessou o rio com habilidade admirável. Graças à sua perícia, a Guilda encontrou passagem segura para a outra margem. Receba nossa gratidão por edificar caminhos onde antes havia apenas correnteza.',
    'MarvinhoX':'Artista do picadeiro e senhor do próprio equilíbrio, MarvinhoX enfrentou a corda bamba sob os olhares atentos da plateia. Cada passo seu transformou o risco em espetáculo e a tensão em aplausos. Obrigado por honrar o circo da Guilda com sua coragem e desenvoltura.',
    'Mavis':'Desbravadora por excelência, Mavis percorreu todos os caminhos da Guilda, do mais antigo ao mais recente, abrindo trilhas para aqueles que vieram depois. Nem mesmo os dados ousaram contrariar sua sorte, pois também neles conquistou posição de destaque. Receba nossa profunda gratidão por ser pioneira, inspiração e lenda viva entre nós.',
    'TonLoiro18':'Pescador paciente e observador atento, TonLoiro18 aguardou o momento exato para lançar sua isca nas águas tranquilas do lago da Guilda. Sua serenidade diante da espera revela a virtude dos grandes aventureiros. Agradecemos por compartilhar conosco suas pescarias e sua presença.'
  };
  const MENCAO_PADRAO='Seja bem-vindo à Guilda, nobre aventureiro. Que sua chegada marque o início de uma jornada repleta de coragem, amizade e grandes conquistas. Agradecemos por aceitar nosso chamado e por passar a escrever, conosco, os próximos capítulos desta história.';
  const mencaoDe=nome=>MENCOES[nome]||MENCAO_PADRAO;
  const tagRotulo=rotulo=>'<span class="tag-apoiador"><svg aria-hidden="true"><use href="#i-apoiador"/></svg><span class="tag-apoiador-txt">'+esc(rotulo)+'</span></span>';
  const tagApoiador=nome=>APOIADORES[nome]?tagRotulo(APOIADORES[nome]):'';
  window.GuildaMencoes={APOIADORES,MENCOES,DESTAQUES,MENCAO_PADRAO,mencaoDe,tagApoiador,tagRotulo};
})();
