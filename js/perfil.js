/* Modal de perfil: resultado em cada jogo, comparando com o jogador da sessão */
(function(){
  const NOMES={'cobrinha-neon':'Draquinho','memoria-cosmica':'Runas','acerte-o-alvo':'Arqueira','pega-a-estrela':'Estrela','mangueira':'Mangueira','torres':'Torres','masmorra':'Masmorra','barco':'Barco','mago':'Mago','forja':'Forja','pipa':'Pipa','dado':'Dado','boliche':'Boliche','pesca':'Pesca','tirolesa':'Tirolesa','balao':'Balão','foguete':'Foguete','farol':'Farol','circo':'Circo'};
  function todos(){
    const all={};
    [store.scores(),placarGlobal||{}].forEach(src=>Object.entries(src).forEach(([n,g])=>{
      all[n]=all[n]||{};Object.entries(g).forEach(([k,v])=>all[n][k]=Math.max(all[n][k]||0,v));}));
    return all;
  }
  function abrirPerfil(nome){
    const all=todos(),eu=store.player||'Visitante';
    const dele=all[nome]||{},meu=all[eu]||{};
    const geral=Object.entries(all).map(([n,g])=>[n,Object.values(g).reduce((a,b)=>a+b,0)]).sort((a,b)=>b[1]-a[1]);
    const pos=geral.findIndex(([n])=>n===nome),minhaPos=geral.findIndex(([n])=>n===eu);
    const pontos=pos>=0?geral[pos][1]:0,meusPontos=minhaPos>=0?geral[minhaPos][1]:0;
    $('perfilNome').textContent=nome;
    $('perfilResumo').innerHTML=(pos>=0?'<strong>'+(pos+1)+'º</strong> de '+geral.length+' no placar geral, com <strong>'+pontos+' pts</strong>. ':'Sem pontos no placar geral ainda. ')
      +(nome===eu?'Esse é você!':'Você ('+esc(eu)+') tem <strong>'+meusPontos+' pts</strong>'
        +(minhaPos>=0?', em '+(minhaPos+1)+'º':'')
        +(pontos>meusPontos?' — faltam <strong>'+(pontos-meusPontos)+' pts</strong> para alcançar.':pontos<meusPontos?' — você está <strong>'+(meusPontos-pontos)+' pts</strong> na frente!':' — empatados!'));
    $('perfilCarrossel').innerHTML=Object.keys(NOMES).sort((a,b)=>NOMES[a].localeCompare(NOMES[b])).map(k=>{
      const rec=Math.max(0,...Object.values(all).map(g=>g[k]||0));
      const lider=Object.entries(all).find(([,g])=>(g[k]||0)===rec&&rec>0);
      const posJogo=Object.entries(all).filter(([,g])=>(g[k]||0)>(dele[k]||0)).length+1;
      return '<article class="perfil-card"><h3>'+NOMES[k]+'</h3>'
        +'<p class="perfil-num">'+(dele[k]||0)+' pts</p>'
        +'<p>'+posJogo+'º lugar</p>'
        +(nome===eu?'':'<p>Você: '+(meu[k]||0)+' pts</p>')
        +'<p class="muted">Recordista: '+esc(lider?lider[0]:'—')+' · '+rec+' pts</p></article>';
    }).join('');
    $('perfilModal').showModal();
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-perfil-nome]');
    if(b)abrirPerfil(b.dataset.perfilNome);
  });
  $('perfilFechar').addEventListener('click',()=>$('perfilModal').close());
  $('perfilModal').addEventListener('cancel',e=>e.preventDefault());
})();
