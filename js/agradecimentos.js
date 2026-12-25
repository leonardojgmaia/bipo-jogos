/* Agradecimentos — seção depois do Apoie com o avatar e o nome de
   todos os jogadores do placar (fonte do porteiro /api/placar, sem
   o Visitante; jogador novo entra sozinho). Todo nome é clicável e
   abre o perfil normal já com a menção aberta; dourado só nas
   menções especiais originais (Fabi Maia e Gianluca). Quem apoiou
   com dinheiro ganha o selo de apoiador ao lado do nome. Dados em
   js/mencoes.js. Usuários de teste do Leonardo ficam fora só desta
   seção (placar e perfil continuam como estão). */
(function(){
  const GM=window.GuildaMencoes||{APOIADORES:{},MENCOES:{},DESTAQUES:new Set(),tagApoiador:()=>''};
  const EXCLUIDOS=new Set(['visitante','leonardo','maia','cookie','vamos']);
  const lista=$('agradNomes');
  if(!lista)return;
  let nomesAtuais=[];
  function avatar(nome){
    if(typeof Avatares==='undefined')return '';
    const id=(typeof avatarDoJogador==='function'&&Avatares.obter(avatarDoJogador(nome)))
      ?avatarDoJogador(nome):Avatares.padrao;
    return '<span class="agrad-avatar" aria-hidden="true">'
      +Avatares.svg(id,document.body.classList.contains('dia'))+'</span>';
  }
  function render(nomes){
    nomesAtuais=[...new Set(nomes.filter(n=>n&&!EXCLUIDOS.has(n.toLowerCase())))]
      .sort((a,b)=>a.localeCompare(b,'pt-BR',{sensitivity:'base'}));
    lista.innerHTML=nomesAtuais.map(nome=>'<li>'+avatar(nome)
      +'<button type="button" class="agrad-nome'+(GM.DESTAQUES.has(nome)?' agrad-destaque':'')
      +'" data-mencao-nome="'+esc(nome)+'" aria-label="Menção de '+esc(nome)+'">'
      +esc(nome)+'</button>'+GM.tagApoiador(nome)+'</li>').join('');
  }
  /* avatares mudam com o tema dia/noite */
  window.atualizarAgradecimentos=()=>render(nomesAtuais);
  /* primeira pintura com o que já houver (placar global/local);
     depois a fonte do porteiro confirma e traz jogador novo */
  const iniciais=new Set(Object.keys(GM.MENCOES));
  [store.scores(),placarGlobal||{}].forEach(src=>Object.keys(src).forEach(n=>iniciais.add(n)));
  render([...iniciais]);
  fetch('/api/placar').then(r=>r.ok?r.json():null).then(rows=>{
    if(!Array.isArray(rows))return;
    const nomes=new Set(Object.keys(GM.MENCOES));
    rows.forEach(x=>{nomes.add(x.player);
      if(x.avatar&&window.registrarAvatarJogador)registrarAvatarJogador(x.player,x.avatar)});
    render([...nomes]);
  }).catch(()=>{});
  lista.addEventListener('click',e=>{
    const b=e.target.closest('[data-mencao-nome]');
    if(b&&window.abrirPerfil)abrirPerfil(b.dataset.mencaoNome,true);
  });
})();
