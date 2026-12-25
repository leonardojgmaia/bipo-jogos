/* História do jogo (olhinho): fora da tela cheia abre em linha; em tela
   cheia vira modal sobre o jogo — fundo travado (nada embaixo recebe
   toque/clique/tecla) e botão Fechar (title nativo) dentro da caixa. */
const historiaFundo=document.createElement('div');
historiaFundo.className='historia-fundo';historiaFundo.hidden=true;
document.body.appendChild(historiaFundo);
let historiaModal=false;
function sincronizarHistoriaModal(){
  const aberta=document.body.classList.contains('pseudo-fs')
    &&!!document.querySelector('.panel.active .desc:not(.oculta)');
  document.body.classList.toggle('historia-modal',aberta);
  historiaFundo.hidden=!aberta;
  document.querySelectorAll('.panel .desc').forEach(d=>{
    const modal=aberta&&d.closest('.panel').classList.contains('active')&&!d.classList.contains('oculta');
    if(modal){d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label','História do jogo')}
    else{d.removeAttribute('role');d.removeAttribute('aria-modal');d.removeAttribute('aria-label')}
  });
  if(aberta&&!historiaModal){
    const fechar=document.querySelector('.panel.active .desc .desc-fechar');
    if(fechar)fechar.focus({preventScroll:true});
  }
  historiaModal=aberta;
}
document.querySelectorAll('.panel[data-panel]').forEach(panel=>{
  const btn=panel.querySelector('.eye'),desc=panel.querySelector('.desc');
  if(!btn||!desc)return;
  const key='bipo-desc-'+panel.dataset.panel;
  const apply=show=>{desc.classList.toggle('oculta',!show);btn.setAttribute('aria-pressed',show);
    btn.title=show?'Ocultar história':'Exibir história';
    btn.querySelector('use').setAttribute('href',show?'#i-eye':'#i-eyeoff');
    sincronizarHistoriaModal()};
  const fechar=document.createElement('button');
  fechar.type='button';fechar.className='desc-fechar';
  fechar.title='Fechar';fechar.setAttribute('aria-label','Fechar');
  fechar.innerHTML='<svg class="ic" aria-hidden="true"><use href="#i-fechar"/></svg>';
  fechar.addEventListener('click',()=>{localStorage.setItem(key,'0');apply(false);btn.focus({preventScroll:true})});
  desc.prepend(fechar);
  apply(localStorage.getItem(key)==='1');
  btn.addEventListener('click',()=>{const show=desc.classList.contains('oculta');
    localStorage.setItem(key,show?'1':'0');apply(show)});
});
/* Entrar/sair da tela cheia ou trocar de jogo com a história aberta
   também liga/desliga o modal */
new MutationObserver(sincronizarHistoriaModal).observe(document.body,{attributes:true,attributeFilter:['class']});
document.querySelectorAll('.panel[data-panel]').forEach(p=>
  new MutationObserver(sincronizarHistoriaModal).observe(p,{attributes:true,attributeFilter:['class']}));
document.addEventListener('fullscreenchange',sincronizarHistoriaModal);
/* Com o modal aberto, o teclado não joga embaixo; Esc fecha a história */
addEventListener('keydown',e=>{
  if(!historiaModal)return;
  if(e.key==='Escape'){
    const fechar=document.querySelector('.panel.active .desc .desc-fechar');
    if(fechar){e.preventDefault();e.stopPropagation();fechar.click()}
    return;
  }
  if(e.key==='Tab'){
    e.preventDefault();e.stopPropagation();
    document.querySelector('.panel.active .desc .desc-fechar')?.focus({preventScroll:true});
    return;
  }
  if((e.key==='Enter'||e.key===' ')&&e.target.closest?.('.desc-fechar'))return;
  e.preventDefault();e.stopPropagation();
},true);
addEventListener('keyup',e=>{
  if(historiaModal&&e.key!=='Tab'&&!(e.key===' '&&e.target.closest?.('.desc-fechar'))){e.preventDefault();e.stopPropagation()}
},true);
renderScores();
carregarPlacarGlobal().then(()=>{
  const p=store.player;if(!p)return;
  const mine=store.scores()[p]||{};
  Object.entries(mine).forEach(([g,v])=>{if(v>0)enviarPlacar(p,g,v)});
});
