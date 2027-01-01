/* Ao sair da tela cheia, volta com a tela do jogo focada: painel
   ativo centralizado na área livre (descontando o topo fixo) e com
   o foco nele, pronto pro teclado. */
function focarJogoAtivo(){
  const painel=document.querySelector('.panel.active');
  if(!painel)return;
  const topo=document.querySelector('header')?.getBoundingClientRect().height||0;
  const livre=innerHeight-topo;
  const respiro=Math.max(8,(livre-painel.offsetHeight)/2);
  scrollTo({top:painel.getBoundingClientRect().top+scrollY-topo-respiro,behavior:'auto'});
  painel.tabIndex=-1;painel.focus({preventScroll:true});
}
function alternarTelaCheia(){
  const sair=()=>{const soPseudo=!document.fullscreenElement;
    document.body.classList.remove('pseudo-fs');
    if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
    /* sem tela cheia nativa, o fullscreenchange não dispara: foca aqui */
    if(soPseudo)requestAnimationFrame(focarJogoAtivo)};
  if(document.body.classList.contains('pseudo-fs')||document.fullscreenElement){sair();return}
  document.body.classList.add('pseudo-fs');
  const el=document.documentElement;
  if(el.requestFullscreen)el.requestFullscreen().catch(()=>{});
}
document.querySelectorAll('.fs-btn').forEach(b=>{b.title='Tela cheia';b.addEventListener('click',alternarTelaCheia)});
/* Dica nativa (title) do D-pad; Fechar e Perfil vão no HTML (os modais ficam depois deste script) */
document.querySelectorAll('.dpad button').forEach(b=>{
  const v=b.dataset.dir||b.dataset.hdir||b.dataset.ddir||b.dataset.bdir||'';
  const rotulo={'0,-1':'Cima','0,1':'Baixo','-1,0':'Esquerda','1,0':'Direita','-1':'Esquerda','1':'Direita'}[v];
  if(rotulo){b.title=rotulo;if(!b.getAttribute('aria-label'))b.setAttribute('aria-label',rotulo)}
});
document.addEventListener('fullscreenchange',()=>{
  if(document.fullscreenElement)return;
  document.body.classList.remove('pseudo-fs');
  /* layout assenta depois da saída (topo volta, painel muda de
     tamanho): centraliza já e de novo no quadro seguinte */
  requestAnimationFrame(()=>{focarJogoAtivo();requestAnimationFrame(focarJogoAtivo)});
  setTimeout(focarJogoAtivo,120)});
/* iPhone: sem zoom no toque duplo nem no gesto de pinca */
addEventListener('dblclick',e=>e.preventDefault(),{passive:false});
addEventListener('gesturestart',e=>e.preventDefault(),{passive:false});
let ultimoToque=0;
addEventListener('touchend',e=>{
  const agora=Date.now();
  if(agora-ultimoToque<350&&e.cancelable&&!e.target.closest('button,a,input,textarea,select'))e.preventDefault();
  ultimoToque=agora;
},{passive:false});


function openGame(key){
  document.querySelectorAll('[data-panel]').forEach(p=>p.classList.toggle('active',p.dataset.panel===key));
  if(typeof redesenharJogos==='function')redesenharJogos();
  document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===key));
}
/* Link direto do jogo: ?<nome> (ex. ?vulcao) abre a página já no jogo
   indicado; ?jogo=<nome> continua funcionando. Inválido ignora. */
const slugJogo=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const jogoDoParametro=(()=>{
  const params=new URLSearchParams(location.search);
  const pedido=params.get('jogo')||[...params.keys()][0];
  if(!pedido)return null;
  const alvo=slugJogo(pedido);
  for(const painel of document.querySelectorAll('[data-panel]')){
    const chave=painel.dataset.panel;
    const nome=document.querySelector('[data-open="'+chave+'"]')?.closest('article')?.querySelector('h3')?.textContent.trim()||'';
    if(alvo===slugJogo(nome)||alvo===slugJogo(chave))return chave;
  }
  return null;
})();
if(jogoDoParametro){
  openGame(jogoDoParametro);
  /* Centraliza o jogo na tela descontando o topo fixo (no desktop ele
     tem duas linhas e o scrollIntoView comum deixava o jogo embaixo
     dele/fora do centro). Repete ao assentar o layout (fontes e os
     botões que o auth reposiciona mudam a altura do topo). */
  const centralizarJogo=()=>{
    const painel=document.querySelector('[data-panel="'+jogoDoParametro+'"]');
    const aba=document.querySelector('[data-tab="'+jogoDoParametro+'"]');
    const trilho=document.querySelector('.tabs');
    if(aba&&trilho)trilho.scrollLeft=aba.offsetLeft+aba.offsetWidth/2-trilho.clientWidth/2;
    if(!painel)return;
    const topo=document.querySelector('header')?.getBoundingClientRect().height||0;
    const livre=innerHeight-topo;
    const respiro=Math.max(8,(livre-painel.offsetHeight)/2);
    scrollTo({top:painel.getBoundingClientRect().top+scrollY-topo-respiro,behavior:'auto'});
  };
  requestAnimationFrame(centralizarJogo);
  addEventListener('load',centralizarJogo);
  document.fonts?.ready.then(centralizarJogo);
  setTimeout(centralizarJogo,350);
}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{
  openGame(b.dataset.tab);
  b.scrollIntoView({behavior:'smooth',block:'nearest',inline:'center'});
  document.querySelector('[data-panel="'+b.dataset.tab+'"]').scrollIntoView({behavior:'smooth',block:'start'});
});
const tabsEl=document.querySelector('.tabs'),tabsWrap=document.querySelector('.tabs-wrap');
function tabsHint(){tabsWrap.classList.toggle('at-end',tabsEl.scrollLeft+tabsEl.clientWidth>=tabsEl.scrollWidth-6);tabsWrap.classList.toggle('can-left',tabsEl.scrollLeft>6)}
document.querySelector('.tabs-prev').addEventListener('click',e=>{e.stopPropagation();tabsEl.scrollBy({left:-tabsEl.clientWidth*0.7,behavior:'smooth'})});
document.querySelector('.tabs-next').addEventListener('click',e=>{e.stopPropagation();tabsEl.scrollBy({left:tabsEl.clientWidth*0.7,behavior:'smooth'})});
tabsEl.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();tabsEl.scrollLeft+=e.deltaY}},{passive:false});
let tabArrasta=false,tabX=0,tabScroll=0,tabMexeu=false;
tabsEl.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;tabArrasta=true;tabMexeu=false;tabX=e.clientX;tabScroll=tabsEl.scrollLeft});
addEventListener('pointermove',e=>{if(!tabArrasta)return;const dx=e.clientX-tabX;if(Math.abs(dx)>4)tabMexeu=true;if(tabMexeu)tabsEl.scrollLeft=tabScroll-dx});
addEventListener('pointerup',()=>{if(!tabArrasta)return;tabArrasta=false;if(tabMexeu){const b=ev=>{ev.preventDefault();ev.stopPropagation()};tabsEl.addEventListener('click',b,{capture:true,once:true});setTimeout(()=>tabsEl.removeEventListener('click',b,{capture:true}),50)}});
let tabsHintPendente=false;const tabsHintRaf=()=>{if(tabsHintPendente)return;tabsHintPendente=true;requestAnimationFrame(()=>{tabsHintPendente=false;tabsHint()})};
tabsEl.addEventListener('scroll',tabsHintRaf,{passive:true});addEventListener('resize',tabsHintRaf);tabsHint();
document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>{
  openGame(b.dataset.open);
  document.querySelector('[data-panel="'+b.dataset.open+'"]').scrollIntoView({behavior:'smooth',block:'start'});
  document.querySelector('[data-tab="'+b.dataset.open+'"]').scrollIntoView({behavior:'smooth',block:'nearest',inline:'center'});
});

document.querySelectorAll('.car-wrap').forEach(w=>{
  const car=w.querySelector('.carrossel');
  const itens=()=>[...car.children].filter(el=>!el.hidden);
  const centro=el=>el.offsetLeft+el.offsetWidth/2-car.clientWidth/2;
  const atual=()=>{let m=0,d=1e9;itens().forEach((el,i)=>{const alvo=innerWidth>640?el.offsetLeft:centro(el);const dd=Math.abs(alvo-car.scrollLeft);if(dd<d){d=dd;m=i}});return m};
  const ir=i=>{const a=itens();if(!a.length)return;i=Math.max(0,Math.min(a.length-1,i));car.scrollTo({left:innerWidth>640?a[i].offsetLeft:centro(a[i]),behavior:'smooth'})};
  const passoItens=()=>innerWidth>640?2:1;
  w.querySelector('.car-prev').addEventListener('click',e=>{e.stopPropagation();ir(atual()-passoItens())});
  w.querySelector('.car-next').addEventListener('click',e=>{e.stopPropagation();ir(atual()+passoItens())});
  let rodaTrava=0;
  w.addEventListener('wheel',e=>{
    if(Math.abs(e.deltaY)<=Math.abs(e.deltaX))return;
    e.preventDefault();
    const agora=Date.now();if(agora-rodaTrava<350)return;rodaTrava=agora;
    ir(atual()+(e.deltaY>0?passoItens():-passoItens()));
  },{passive:false});
  let arrastando=false,inicioX=0,inicioScroll=0,mexeu=false;
  car.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='mouse')return;
    arrastando=true;mexeu=false;inicioX=e.clientX;inicioScroll=car.scrollLeft;
  });
  addEventListener('pointermove',e=>{
    if(!arrastando)return;
    const dx=e.clientX-inicioX;
    if(Math.abs(dx)>4){mexeu=true;car.classList.add('arrastando')}
    if(mexeu)car.scrollLeft=inicioScroll-dx;
  });
  addEventListener('pointerup',()=>{
    if(!arrastando)return;arrastando=false;
    if(mexeu){car.classList.remove('arrastando');ir(atual());
      const bloquear=ev=>{ev.preventDefault();ev.stopPropagation()};
      car.addEventListener('click',bloquear,{capture:true,once:true});
      setTimeout(()=>car.removeEventListener('click',bloquear,{capture:true}),50)}
  });
  const hint=()=>{w.classList.toggle('at-end',car.scrollLeft+car.clientWidth>=car.scrollWidth-6);w.classList.toggle('can-left',car.scrollLeft>6)};
  let hintPendente=false;const hintRaf=()=>{if(hintPendente)return;hintPendente=true;requestAnimationFrame(()=>{hintPendente=false;hint()})};
  car.addEventListener('scroll',hintRaf,{passive:true});addEventListener('resize',hintRaf);
  new MutationObserver(hint).observe(car,{childList:true});hint();
});

/* Logo/nome do site: volta ao topo da tela com rolagem suave */
document.getElementById('logoTopo')?.addEventListener('click',()=>{
  const suave=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  scrollTo({top:0,behavior:suave?'smooth':'auto'});
});

/* Botão Compartilhar em cada jogo: só ícone ao lado do botão de tela
   cheia (dentro e fora dela); abre a folha do aparelho com o desafio
   (nome, descrição, recorde geral) + link https (clicável no iPhone);
   texto copiado antes e fallback copiar sem compartilhamento nativo. */
document.querySelectorAll('[data-panel]').forEach(painel=>{
  const chave=painel.dataset.panel;
  const bib=document.querySelector('[data-open="'+chave+'"]')?.closest('article');
  const nome=bib?.querySelector('h3')?.textContent.trim()||painel.querySelector('h2')?.textContent.trim()||chave;
  const desc=bib?.querySelector('p.muted')?.textContent.trim()||'';
  const botao=document.createElement('button');
  botao.type='button';botao.className='compartilhar-jogo';
  botao.setAttribute('aria-label','Compartilhar o jogo '+nome);botao.title='Compartilhar';
  botao.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="6" cy="12" r="2.6" fill="currentColor" stroke="none"/><circle cx="17.5" cy="5" r="2.6" fill="currentColor" stroke="none"/><circle cx="17.5" cy="19" r="2.6" fill="currentColor" stroke="none"/><path d="M8.3 10.8l6.9-4.4M8.3 13.2l6.9 4.4"/></svg><span>Compartilhar</span>';
  const fs=painel.querySelector('.fs-btn');
  if(fs)fs.before(botao);else painel.appendChild(botao);
  botao.addEventListener('click',async()=>{
    const recorde=parseInt((bib?.querySelector('[data-recorde]')?.textContent||'0').replace(/\D/g,''),10)||0;
    /* Texto curto (≤200, limite do story/status do Telegram sem Premium) */
    const fim=(recorde>0?' Recorde: '+recorde.toLocaleString('pt-BR')+'. Bate?':' Você consegue?')
      +' https://guildadejogos.vercel.app/?'+slugJogo(nome);
    let inicio='⚔️ '+nome.toUpperCase()+' na Guilda! '+desc.split('. ')[0]+'.';
    if((inicio+fim).length>200)inicio=inicio.slice(0,200-fim.length-1).replace(/\s+\S*$/,'')+'…';
    const texto=inicio+fim;
    const rotulo=botao.querySelector('span');
    try{await navigator.clipboard.writeText(texto)}catch(e){}
    if(navigator.share){
      try{await navigator.share({title:'Guilda de Jogos — '+nome,text:texto});return}
      catch(e){if(e&&e.name==='AbortError')return}
    }
    rotulo.textContent='Texto copiado!';botao.classList.add('copiado');
    setTimeout(()=>{rotulo.textContent='Compartilhar';botao.classList.remove('copiado')},2200);
  });
});
