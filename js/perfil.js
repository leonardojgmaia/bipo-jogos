/* Modal de perfil: resultado em cada jogo, comparando com o jogador da sessão */
(function(){
  const NOMES={'cobrinha-neon':'Draquinho','memoria-cosmica':'Runas','acerte-o-alvo':'Arqueira','pega-a-estrela':'Estrela','mangueira':'Mangueira','torres':'Torres','masmorra':'Masmorra','barco':'Barco','mago':'Mago','forja':'Forja','pipa':'Pipa','dado':'Dado','boliche':'Boliche','pesca':'Pesca','tirolesa':'Tirolesa','balao':'Balão','foguete':'Foguete','farol':'Farol','circo':'Circo'};
  const CAPAS={'cobrinha-neon':'sc-dragao','memoria-cosmica':'sc-runas','acerte-o-alvo':'sc-arco','pega-a-estrela':'sc-estrela','mangueira':'sc-mangueira','torres':'sc-torres','masmorra':'sc-masmorra','barco':'sc-barco','mago':'sc-mago','forja':'sc-forja','pipa':'sc-pipa','dado':'sc-dado','boliche':'sc-boliche','pesca':'sc-pesca','tirolesa':'sc-tirolesa','balao':'sc-balao','foguete':'sc-foguete','farol':'sc-farol','circo':'sc-circo'};
  const modal=$('perfilModal'),car=$('perfilCarrossel');
  function todos(){
    const all={};
    [store.scores(),placarGlobal||{}].forEach(src=>Object.entries(src).forEach(([n,g])=>{
      all[n]=all[n]||{};Object.entries(g).forEach(([k,v])=>all[n][k]=Math.max(all[n][k]||0,v));}));
    return all;
  }
  function fechar(){modal.close()}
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
    const medalha=p=>p<=3?'<svg class="medalha medalha-'+['ouro','prata','bronze'][p-1]+'" aria-label="'+['Ouro','Prata','Bronze'][p-1]+'"><use href="#i-medalha"/></svg>':'';
    car.innerHTML=Object.keys(NOMES).sort((a,b)=>NOMES[a].localeCompare(NOMES[b])).map(k=>{
      const rec=Math.max(0,...Object.values(all).map(g=>g[k]||0));
      const lider=Object.entries(all).find(([,g])=>(g[k]||0)===rec&&rec>0);
      const posJogo=Object.entries(all).filter(([,g])=>(g[k]||0)>(dele[k]||0)).length+1;
      const capa=CAPAS[k]+(window.temaDia?'-dia':'');
      return '<article class="perfil-card"><svg class="perfil-capa" aria-hidden="true"><use href="#'+capa+'"/></svg><h3>'+NOMES[k]+'</h3>'
        +'<p class="perfil-num">'+(dele[k]||0)+' pts</p>'
        +((dele[k]||0)>0?'<p class="perfil-pos">'+medalha(posJogo)+posJogo+'º lugar</p>':'<p class="perfil-pos">Sem registro ainda</p>')
        +(nome===eu?'':'<p class="perfil-voce">Você: '+(meu[k]||0)+' pts</p>')
        +'<p class="muted"><svg class="ic" aria-label="Recorde"><use href="#i-trophy"/></svg> '+esc(lider?lider[0]:'—')+' · '+rec+' pts</p></article>';
    }).join('');
    document.body.classList.add('modal-aberto');
    modal.showModal();
    car.scrollLeft=0;atualizarSetas();
  }
  function atualizarSetas(){
    const wrap=$('perfilCarWrap');
    wrap.classList.toggle('can-left',car.scrollLeft>4);
    wrap.classList.toggle('at-end',car.scrollLeft+car.clientWidth>=car.scrollWidth-4);
  }
  car.addEventListener('scroll',atualizarSetas,{passive:true});
  $('perfilPrev').addEventListener('click',()=>car.scrollBy({left:-car.clientWidth*.8,behavior:'smooth'}));
  $('perfilNext').addEventListener('click',()=>car.scrollBy({left:car.clientWidth*.8,behavior:'smooth'}));
  car.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();car.scrollLeft+=e.deltaY}},{passive:false});
  let arrastando=false,inicioX=0,inicioScroll=0;
  car.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;arrastando=true;inicioX=e.clientX;inicioScroll=car.scrollLeft});
  car.addEventListener('pointermove',e=>{if(arrastando)car.scrollLeft=inicioScroll-(e.clientX-inicioX)});
  ['pointerup','pointercancel','pointerleave'].forEach(ev=>car.addEventListener(ev,()=>arrastando=false));
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-perfil-nome]');
    if(b)abrirPerfil(b.dataset.perfilNome);
  });
  $('perfilFechar').addEventListener('click',fechar);
  $('perfilFechar').addEventListener('pointerdown',e=>{e.stopPropagation()});
  modal.addEventListener('cancel',e=>e.preventDefault());
  modal.addEventListener('close',()=>document.body.classList.remove('modal-aberto'));
})();
