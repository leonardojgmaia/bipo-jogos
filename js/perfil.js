/* Modal de perfil: resultado em cada jogo, comparando com o jogador da sessão */
(function(){
  const NOMES={'cobrinha-neon':'Draquinho','memoria-cosmica':'Runas','acerte-o-alvo':'Arqueira','pega-a-estrela':'Estrela','mangueira':'Mangueira','torres':'Torres','masmorra':'Masmorra','barco':'Barco','mago':'Mago','forja':'Forja','pipa':'Pipa','dado':'Dado','boliche':'Boliche','pesca':'Pesca','tirolesa':'Tirolesa','balao':'Balão','foguete':'Foguete','farol':'Farol','circo':'Circo','ponte':'Ponte','moinho':'Moinho','natal':'Natal','vulcao':'Vulcão','tesouro':'Tesouro','colmeia':'Colmeia','geleira':'Geleira','cometa':'Cometa','deserto':'Deserto','sino':'Sino','fogos':'Fogos','trem':'Trem','jardim':'Jardim'};
  const ABRIR={'cobrinha-neon':'cobrinha','memoria-cosmica':'memoria','acerte-o-alvo':'alvo','pega-a-estrela':'estrela'};
  const ICONES={'cobrinha-neon':'i-dragon','memoria-cosmica':'i-rune','acerte-o-alvo':'i-target','pega-a-estrela':'i-star','mangueira':'i-hose','torres':'i-torre','masmorra':'i-masmorra','barco':'i-barco','mago':'i-mago','forja':'i-forja','pipa':'i-pipa','dado':'i-dado','boliche':'i-boliche','pesca':'i-pesca','tirolesa':'i-tirolesa','balao':'i-balao','foguete':'i-foguete','farol':'i-farol','circo':'i-circo','ponte':'i-ponte','moinho':'i-moinho','natal':'i-natal','vulcao':'i-vulcao','tesouro':'i-tesouro','colmeia':'i-colmeia','geleira':'i-geleira','cometa':'i-cometa','deserto':'i-deserto','sino':'i-sino','fogos':'i-fogos','trem':'i-trem','jardim':'i-jardim'};
  const modal=$('perfilModal'),car=$('perfilCarrossel');
  let perfilAtual='',mencaoAbertaAtual=false;
  const GM=()=>window.GuildaMencoes||{APOIADORES:{},MENCOES:{},mencaoDe:()=>'',temMencao:()=>false,tagApoiador:()=>''};
  /* Menção: olhinho no canto esquerdo do modal; fechada não mostra
     nada além do olho, aberta mostra a caixa com o texto. Só quem
     está nos 20 dos Agradecimentos (e o Leonardo) tem olho e
     menção. Selo de apoiador sempre abaixo do nome. */
  function aplicarMencao(aberta){
    mencaoAbertaAtual=aberta;
    const olho=$('perfilMencaoOlho'),caixa=$('perfilMencao');
    caixa.hidden=!aberta;
    olho.setAttribute('aria-expanded',aberta);
    olho.setAttribute('aria-label',aberta?'Ocultar menção especial':'Mostrar menção especial');
    olho.title=aberta?'Ocultar menção especial':'Exibir menção especial';
    olho.querySelector('use').setAttribute('href',aberta?'#i-eye':'#i-eyeoff');
  }
  function renderizarAvatarPerfil(){
    const el=$('perfilAvatar');if(!el||typeof Avatares==='undefined')return;
    const av=(typeof avatarDoJogador==='function')?avatarDoJogador(perfilAtual):Avatares.padrao;
    el.innerHTML=Avatares.svg(Avatares.obter(av)?av:Avatares.padrao,document.body.classList.contains('dia'));
  }
  window.atualizarAvatarPerfil=renderizarAvatarPerfil;
  function todos(){
    const all={};
    [store.scores(),placarGlobal||{}].forEach(src=>Object.entries(src).forEach(([n,g])=>{
      all[n]=all[n]||{};Object.entries(g).forEach(([k,v])=>all[n][k]=Math.max(all[n][k]||0,v));}));
    return all;
  }
  function fechar(){modal.close()}
  function abrirPerfil(nome,mencaoAberta){
    const all=todos(),eu=store.player||'Visitante';
    const dele=all[nome]||{},meu=all[eu]||{};
    const geral=Object.entries(all).map(([n,g])=>[n,Object.values(g).reduce((a,b)=>a+b,0)]).sort((a,b)=>b[1]-a[1]);
    const pos=geral.findIndex(([n])=>n===nome),minhaPos=geral.findIndex(([n])=>n===eu);
    const pontos=pos>=0?geral[pos][1]:0,meusPontos=minhaPos>=0?geral[minhaPos][1]:0;
    perfilAtual=nome;renderizarAvatarPerfil();
    $('perfilNome').textContent=nome;
    $('perfilTag').innerHTML=GM().tagApoiador(nome);
    /* olho/menção só para os 20 dos Agradecimentos (lista fechada,
       frase própria de cada um) e para o Leonardo (frase só dele);
       quem está fora fica sem olho e sem caixa de menção */
    const temMencao=GM().temMencao(nome);
    $('perfilMencaoOlho').hidden=!temMencao;
    $('perfilMencaoTexto').textContent=temMencao?GM().mencaoDe(nome):'';
    aplicarMencao(temMencao&&!!mencaoAberta);
    /* Editar meu usuário: só no perfil do próprio jogador logado */
    const sessao=(typeof sessaoJogador==='function')?sessaoJogador():null;
    $('perfilEditarBtn').hidden=!(sessao&&nome===sessao.nome);
    $('perfilResumo').innerHTML=(pos>=0?'<span>'+(pos+1)+'º de '+geral.length+' no placar geral, com <strong>'+pontos+'</strong></span>':'<span>Sem pontos no placar geral ainda</span>')
      +(nome===eu?'<span>Esse é você!</span>':'<span>Você ('+esc(eu)+') tem <strong>'+meusPontos+'</strong>'+(minhaPos>=0?', em '+(minhaPos+1)+'º':'')+'</span>'
        +'<span>'+(pontos>meusPontos?'Faltam <strong>'+(pontos-meusPontos)+'</strong> para alcançar '+esc(nome):pontos<meusPontos?'Você está <strong>'+(meusPontos-pontos)+'</strong> na frente de '+esc(nome)+'!':'Vocês estão empatados!')+'</span>');
    const medalha=p=>p<=3?'<svg class="medalha medalha-'+['ouro','prata','bronze'][p-1]+'" aria-label="'+['Ouro','Prata','Bronze'][p-1]+'"><use href="#i-medalha"/></svg>':'';
    /* Contador de medalhas: pódios (1º/2º/3º) nos placares por jogo;
       o placar geral não entra. Zero aparece apagado em todo perfil. */
    const contagem=[0,0,0];
    car.innerHTML=Object.keys(NOMES).sort((a,b)=>NOMES[a].localeCompare(NOMES[b])).map(k=>{
      const rec=Math.max(0,...Object.values(all).map(g=>g[k]||0));
      const lider=Object.entries(all).find(([,g])=>(g[k]||0)===rec&&rec>0);
      const posJogo=Object.entries(all).filter(([,g])=>(g[k]||0)>(dele[k]||0)).length+1;
      if((dele[k]||0)>0&&posJogo<=3)contagem[posJogo-1]++;
      return '<article class="perfil-card"><svg class="perfil-icone" aria-hidden="true"><use href="#'+ICONES[k]+'"/></svg><h3>'+NOMES[k]+'</h3>'
        +'<p class="perfil-num">'+(dele[k]||0)+'</p>'
        +((dele[k]||0)>0?'<p class="perfil-pos">'+medalha(posJogo)+posJogo+'º lugar</p>':'<p class="perfil-pos">Sem registro ainda</p>')
        +(nome===eu?'':'<p class="perfil-voce '+((meu[k]||0)>(dele[k]||0)?'ganhando':(meu[k]||0)<(dele[k]||0)?'perdendo':'')+'">Você: '+(meu[k]||0)+' '+((meu[k]||0)>(dele[k]||0)?'▲':(meu[k]||0)<(dele[k]||0)?'▼':'')+'</p>')
        +'<p class="muted"><svg class="ic" aria-label="Recorde"><use href="#i-trophy"/></svg> '+esc(lider?lider[0]:'—')+' · '+rec+'</p>'
        +'<button type="button" class="perfil-jogar" data-perfil-jogar="'+(ABRIR[k]||k)+'" aria-label="Jogar '+NOMES[k]+'"><svg class="ic" aria-hidden="true"><use href="#i-play-escuro"/></svg> Jogar</button></article>';
    }).join('');
    const elMedalhas=$('perfilMedalhas');
    elMedalhas.setAttribute('aria-label',contagem[0]+' medalhas de ouro, '+contagem[1]+' de prata, '+contagem[2]+' de bronze');
    elMedalhas.innerHTML=['ouro','prata','bronze'].map((tipo,i)=>'<span aria-hidden="true"><svg class="medalha medalha-'+tipo+'"><use href="#i-medalha"/></svg>× '+contagem[i]+'</span>').join('');
    document.body.classList.add('modal-aberto');
    if(!modal.open)modal.showModal();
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
  let arrastando=false,inicioX=0,inicioScroll=0,mexeu=false;
  car.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;arrastando=true;mexeu=false;inicioX=e.clientX;inicioScroll=car.scrollLeft});
  addEventListener('pointermove',e=>{
    if(!arrastando)return;
    const dx=e.clientX-inicioX;
    if(Math.abs(dx)>4)mexeu=true;
    if(mexeu)car.scrollLeft=inicioScroll-dx;
  });
  addEventListener('pointerup',()=>{
    if(!arrastando)return;arrastando=false;
    if(mexeu){
      const bloquear=ev=>{ev.preventDefault();ev.stopPropagation()};
      car.addEventListener('click',bloquear,{capture:true,once:true});
      setTimeout(()=>car.removeEventListener('click',bloquear,{capture:true}),50);
    }
  });
  addEventListener('pointercancel',()=>arrastando=false);
  document.addEventListener('click',e=>{
    const jogar=e.target.closest('[data-perfil-jogar]');
    if(jogar){fechar();const alvo=document.querySelector('[data-open="'+jogar.dataset.perfilJogar+'"]');if(alvo)alvo.click();return}
    const b=e.target.closest('[data-perfil-nome]');
    if(b)abrirPerfil(b.dataset.perfilNome);
  });
  $('perfilMencaoOlho').addEventListener('click',()=>aplicarMencao(!mencaoAbertaAtual));
  $('perfilMencaoOlho').addEventListener('pointerdown',e=>{e.stopPropagation()});
  $('perfilFechar').addEventListener('click',fechar);
  $('perfilFechar').addEventListener('pointerdown',e=>{e.stopPropagation()});
  modal.addEventListener('cancel',e=>e.preventDefault());
  modal.addEventListener('close',()=>{if(!document.querySelector('dialog[open]'))document.body.classList.remove('modal-aberto')});
  window.abrirPerfil=abrirPerfil;
})();
