const $=id=>document.getElementById(id);
const store={
  get player(){return localStorage.getItem('bipo-hub-player')||''},
  set player(v){localStorage.setItem('bipo-hub-player',v)},
  scores(){try{return JSON.parse(localStorage.getItem('bipo-hub-scores')||'{}')}catch{return{}}},
  best(game){const a=this.scores(),p=this.player||'Visitante';return (a[p]&&a[p][game])||0},
  saveScore(game,points){
    const all=this.scores(),p=this.player||'Visitante';
    all[p]=all[p]||{};
    const prev=all[p][game]||0;
    all[p][game]=Math.max(prev,points);
    localStorage.setItem('bipo-hub-scores',JSON.stringify(all));renderScores();
    enviarPlacar(p,game,all[p][game]);
    return {prev,best:all[p][game],isRecord:points>prev};
  }
};
/* Placar global (Supabase): todos veem o mesmo placar */
const SB_URL='https://aclivxisvrnjhvbhofrz.supabase.co';
const SB_KEY='sb_publishable_hW3LCUdKkMlmVG-2QM9mLQ_HUOgfcOv';
let placarGlobal=null;
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function carregarPlacarGlobal(){
  try{
    const r=await fetch(SB_URL+'/rest/v1/scores?select=player,game,points',{headers:{apikey:SB_KEY}});
    if(!r.ok)return;
    const rows=await r.json(),all={};
    rows.forEach(x=>{all[x.player]=all[x.player]||{};all[x.player][x.game]=Math.max(all[x.player][x.game]||0,x.points)});
    placarGlobal=all;renderScores();
  }catch(e){}
}
async function enviarPlacar(player,game,points){
  try{
    await fetch(SB_URL+'/rest/v1/scores?on_conflict=player,game',{method:'POST',
      headers:{apikey:SB_KEY,'Content-Type':'application/json',Prefer:'resolution=merge-duplicates'},
      body:JSON.stringify({player,game,points,updated_at:new Date().toISOString()})});
    carregarPlacarGlobal();
  }catch(e){}
}
function renderScores(){
  const local=store.scores(),all={};
  [local,placarGlobal||{}].forEach(src=>Object.entries(src).forEach(([n,g])=>{
    all[n]=all[n]||{};Object.entries(g).forEach(([k,v])=>all[n][k]=Math.max(all[n][k]||0,v));
  }));
  $('snakeBest').textContent=store.best('cobrinha-neon');
  $('memBest').textContent=store.best('memoria-cosmica');
  $('archBest').textContent=store.best('acerte-o-alvo');
  $('starBest').textContent=store.best('pega-a-estrela');
  $('hoseBest').textContent=store.best('mangueira');
  $('towerBest').textContent=store.best('torres');
  const names={'cobrinha-neon':'Draquinho','memoria-cosmica':'Runas','acerte-o-alvo':'Arqueira','pega-a-estrela':'Estrela','mangueira':'Mangueira','torres':'Torres'};
  const players=Object.entries(all);
  if(!players.length){$('scores').innerHTML='<p class="muted">Nenhuma pontuação ainda. Bora jogar!</p>';return}
  const tbl=(head,rows)=>'<table class="placar"><thead><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+
    '</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
  const geral=players.map(([n,g])=>[n,Object.values(g).reduce((a,b)=>a+b,0)])
    .sort((a,b)=>b[1]-a[1]).slice(0,10).map(r=>[esc(r[0]),r[1]+' pts']);
  let html='<div class="placar-item"><h3>Placar geral</h3>'+tbl(['Aventureiro','Total'],geral)+'</div>';
  Object.keys(names).forEach(k=>{
    const rows=players.filter(([,g])=>g[k]!=null).map(([n,g])=>[n,g[k]])
      .sort((a,b)=>b[1]-a[1]).slice(0,10).map(r=>[esc(r[0]),r[1]+' pts']);
    if(rows.length)html+='<div class="placar-item"><h3>'+names[k]+'</h3>'+tbl(['Aventureiro','Recorde'],rows)+'</div>';
  });
  $('scores').innerHTML=html;
}
$('player').value=store.player;
