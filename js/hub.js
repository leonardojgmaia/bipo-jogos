$('savePlayer').onclick=()=>{store.player=$('player').value.trim().slice(0,10);renderScores()};
function alternarTelaCheia(){
  const sair=()=>{document.body.classList.remove('pseudo-fs');
    if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})};
  if(document.body.classList.contains('pseudo-fs')||document.fullscreenElement){sair();return}
  document.body.classList.add('pseudo-fs');
  const el=document.documentElement;
  if(el.requestFullscreen)el.requestFullscreen().catch(()=>{});
}
document.querySelectorAll('.fs-btn').forEach(b=>b.addEventListener('click',alternarTelaCheia));
document.addEventListener('fullscreenchange',()=>{
  if(!document.fullscreenElement)document.body.classList.remove('pseudo-fs')});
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
  document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===key));
}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{
  openGame(b.dataset.tab);
  b.scrollIntoView({behavior:'smooth',block:'nearest',inline:'center'});
  document.querySelector('[data-panel="'+b.dataset.tab+'"]').scrollIntoView({behavior:'smooth',block:'start'});
});
const tabsEl=document.querySelector('.tabs'),tabsWrap=document.querySelector('.tabs-wrap');
function tabsHint(){tabsWrap.classList.toggle('at-end',tabsEl.scrollLeft+tabsEl.clientWidth>=tabsEl.scrollWidth-6);tabsWrap.classList.toggle('can-left',tabsEl.scrollLeft>6)}
tabsEl.addEventListener('scroll',tabsHint,{passive:true});addEventListener('resize',tabsHint);tabsHint();
document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>{
  openGame(b.dataset.open);
  document.querySelector('[data-panel="'+b.dataset.open+'"]').scrollIntoView({behavior:'smooth',block:'start'});
  document.querySelector('[data-tab="'+b.dataset.open+'"]').scrollIntoView({behavior:'smooth',block:'nearest',inline:'center'});
});

document.querySelectorAll('.car-wrap').forEach(w=>{
  const car=w.querySelector('.carrossel');
  const passo=()=>Math.max(200,car.clientWidth*0.86);
  w.querySelector('.car-prev').addEventListener('click',()=>car.scrollBy({left:-passo(),behavior:'smooth'}));
  w.querySelector('.car-next').addEventListener('click',()=>car.scrollBy({left:passo(),behavior:'smooth'}));
  const hint=()=>{w.classList.toggle('at-end',car.scrollLeft+car.clientWidth>=car.scrollWidth-6);w.classList.toggle('can-left',car.scrollLeft>6)};
  car.addEventListener('scroll',hint,{passive:true});addEventListener('resize',hint);
  new MutationObserver(hint).observe(car,{childList:true});hint();
});
