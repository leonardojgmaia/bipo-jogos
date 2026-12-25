document.querySelectorAll('.panel[data-panel]').forEach(panel=>{
  const btn=panel.querySelector('.eye'),desc=panel.querySelector('.desc');
  if(!btn||!desc)return;
  const key='bipo-desc-'+panel.dataset.panel;
  const apply=show=>{desc.classList.toggle('oculta',!show);btn.setAttribute('aria-pressed',show);
    btn.dataset.tip=show?'Ocultar história':'Exibir história';
    btn.querySelector('use').setAttribute('href',show?'#i-eye':'#i-eyeoff')};
  apply(localStorage.getItem(key)==='1');
  btn.addEventListener('click',()=>{const show=desc.classList.contains('oculta');
    localStorage.setItem(key,show?'1':'0');apply(show)});
});
renderScores();
carregarPlacarGlobal().then(()=>{
  const p=store.player;if(!p)return;
  const mine=store.scores()[p]||{};
  Object.entries(mine).forEach(([g,v])=>{if(v>0)enviarPlacar(p,g,v)});
});
