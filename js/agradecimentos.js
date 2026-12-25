/* Agradecimentos — seção depois do Apoie com o nome de todos os
   jogadores do placar (fonte do porteiro /api/placar, sem o
   Visitante; jogador novo entra sozinho). Nome dourado tem menção
   especial: clicar abre o perfil normal já com a menção aberta.
   Quem apoiou com dinheiro ganha o selo de apoiador (moeda com
   coração) ao lado do nome. Dados em js/mencoes.js. Usuários de
   teste do Leonardo ficam fora só desta seção (placar e perfil
   continuam como estão). */
(function(){
  const GM=window.GuildaMencoes||{APOIADORES:{},MENCOES:{},tagApoiador:()=>''};
  const EXCLUIDOS=new Set(['visitante','leonardo','maia','cookie','vamos']);
  const lista=$('agradNomes');
  if(!lista)return;
  function render(nomes){
    const ordenados=[...new Set(nomes.filter(n=>n&&!EXCLUIDOS.has(n.toLowerCase())))]
      .sort((a,b)=>a.localeCompare(b,'pt-BR',{sensitivity:'base'}));
    lista.innerHTML=ordenados.map(nome=>GM.MENCOES[nome]
      ?'<li class="agrad-mencao-li"><button type="button" class="agrad-mencao" data-mencao-nome="'+esc(nome)+'" aria-label="Menção especial de '+esc(nome)+'">'+esc(nome)+'</button>'+GM.tagApoiador(nome)+'</li>'
      :'<li>'+esc(nome)+GM.tagApoiador(nome)+'</li>').join('');
  }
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
