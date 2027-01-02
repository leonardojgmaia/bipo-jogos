const $=id=>document.getElementById(id);
/* Sessão do jogador (nome/e-mail/avatar, sem senha): sem login, Visitante */
function sessaoJogador(){try{const s=JSON.parse(localStorage.getItem('guilda-jogador-sessao')||'null');
  return s&&s.nome?{nome:String(s.nome).slice(0,10),email:String(s.email||''),avatar:String(s.avatar||'')}:null}catch(e){return null}}
const store={
  get player(){return localStorage.getItem('bipo-hub-player')||''},
  set player(v){localStorage.setItem('bipo-hub-player',v)},
  scores(){try{return JSON.parse(localStorage.getItem('bipo-hub-scores')||'{}')}catch{return{}}},
  best(game){const a=this.scores(),p=this.player||'Visitante';return (a[p]&&a[p][game])||0},
  saveScore(game,points){
    const all=this.scores(),p=this.player||'Visitante';
    all[p]=all[p]||{};
    const prevLocal=all[p][game]||0;
    let prev=prevLocal;
    [all,placarGlobal||{}].forEach(src=>Object.values(src).forEach(g=>{prev=Math.max(prev,g[game]||0)}));
    all[p][game]=Math.max(prevLocal,points);
    localStorage.setItem('bipo-hub-scores',JSON.stringify(all));renderScores();
    enviarPlacar(p,game,all[p][game]);
    return {prev,best:Math.max(prev,points),isRecord:points>prev};
  }
};
store.player=(sessaoJogador()||{}).nome||'Visitante';
/* Placar global: passa pelo porteiro /api/placar (a chave secreta fica na Vercel) */
let placarGlobal=null;
let resolverLinhasPlacar;
window.placarLinhas=new Promise(r=>{resolverLinhasPlacar=r});
/* avatar salvo de cada jogador (vem do porteiro /api/placar junto das
   linhas; sem cadastro ou sem a coluna, padrão humano-homem) */
let avataresJogadores={};
function avatarDoJogador(nome){
  /* o avatar do banco (porteiro) vence o da sessão: sessão antiga pode
     não ter avatar ou ter um trocado depois no /controle */
  const doBanco=avataresJogadores[nome]||avataresJogadores[String(nome).toLowerCase()];
  if(doBanco)return doBanco;
  const s=(typeof sessaoJogador==='function')?sessaoJogador():null;
  if(s&&s.nome===nome&&s.avatar)return s.avatar;
  return 'humano-homem';
}
function registrarAvatarJogador(nome,avatar){
  if(nome&&avatar){avataresJogadores[nome]=avatar;avataresJogadores[String(nome).toLowerCase()]=avatar}
}
window.registrarAvatarJogador=registrarAvatarJogador;
function icAvatarJogador(nome){
  if(typeof Avatares==='undefined')return '';
  const id=Avatares.obter(avatarDoJogador(nome))?avatarDoJogador(nome):Avatares.padrao;
  return '<span class="ic-avatar-jogo" aria-hidden="true">'+Avatares.svg(id,document.body.classList.contains('dia'))+'</span>';
}
window.avatarDoJogador=avatarDoJogador;
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function carregarPlacarGlobal(){
  try{
    const r=await fetch('/api/placar');
    if(!r.ok)return;
    const rows=await r.json(),all={};
    rows.forEach(x=>{all[x.player]=all[x.player]||{};all[x.player][x.game]=Math.max(all[x.player][x.game]||0,x.points);
      if(x.avatar)registrarAvatarJogador(x.player,x.avatar)});
    placarGlobal=all;resolverLinhasPlacar(rows);
    const s=typeof sessaoJogador==='function'?sessaoJogador():null;
    if(s){const av=avatarDoJogador(s.nome);
      if(av&&av!==s.avatar){try{localStorage.setItem('guilda-jogador-sessao',JSON.stringify({nome:s.nome,email:s.email,avatar:av}))}catch(e){}
        if(window.atualizarAvatarTopo)atualizarAvatarTopo();}}
    renderScores();
    const locais=store.scores();
    Object.entries(locais).forEach(([n,g])=>Object.entries(g).forEach(([k,v])=>{
      if(v>((all[n]||{})[k]||0))enviarPlacar(n,k,v)}));
  }catch(e){}
}
async function enviarPlacar(player,game,points){
  try{
    await fetch('/api/placar',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({player,game,points})});
    carregarPlacarGlobal();
  }catch(e){}
}
function renderScores(){
  const local=store.scores(),all={};
  [local,placarGlobal||{}].forEach(src=>Object.entries(src).forEach(([n,g])=>{
    all[n]=all[n]||{};Object.entries(g).forEach(([k,v])=>all[n][k]=Math.max(all[n][k]||0,v));
  }));
  const meu=all[store.player||'Visitante']||{};
  const rec=(id,game)=>{const el=$(id);if(el)el.textContent=Math.max(0,...Object.values(all).map(g=>g[game]||0))};
  rec('snakeBest','cobrinha-neon');rec('memBest','memoria-cosmica');
  rec('archBest','acerte-o-alvo');rec('starBest','pega-a-estrela');
  rec('hoseBest','mangueira');rec('towerBest','torres');
  rec('dunBest','masmorra');rec('boatBest','barco');rec('magoBest','mago');rec('forjaBest','forja');rec('pipaBest','pipa');rec('dadoBest','dado');rec('bolBest','boliche');rec('pesBest','pesca');rec('tirBest','tirolesa');rec('balBest','balao');rec('fogBest','foguete');rec('farBest','farol');rec('cirBest','circo');rec('ponBest','ponte');rec('moiBest','moinho');rec('natBest','natal');rec('vulBest','vulcao');rec('tesBest','tesouro');rec('colBest','colmeia');rec('gelBest','geleira');rec('cmtBest','cometa');rec('desBest','deserto');rec('sinBest','sino');rec('fgsBest','fogos');rec('trmBest','trem');rec('jarBest','jardim');
  document.querySelectorAll('[data-recorde]').forEach(el=>{
    let lider='',maior=0;
    Object.entries(all).forEach(([n,g])=>{const v=g[el.dataset.recorde]||0;
      if(v>maior){maior=v;lider=n}});
    el.innerHTML=maior?('<button type="button" class="perfil-link bib-lider" data-perfil-nome="'+esc(lider)+'">'+icAvatarJogador(lider)+esc(lider)+'</button> · '+maior):'0'});
  const names={'cobrinha-neon':'Draquinho','memoria-cosmica':'Runas','acerte-o-alvo':'Arqueira','pega-a-estrela':'Estrela','mangueira':'Mangueira','torres':'Torres','masmorra':'Masmorra','barco':'Barco','mago':'Mago','forja':'Forja','pipa':'Pipa','dado':'Dado','boliche':'Boliche','pesca':'Pesca','tirolesa':'Tirolesa','balao':'Balão','foguete':'Foguete','farol':'Farol','circo':'Circo','ponte':'Ponte','moinho':'Moinho','natal':'Natal','vulcao':'Vulcão','tesouro':'Tesouro','colmeia':'Colmeia','geleira':'Geleira','cometa':'Cometa','deserto':'Deserto','sino':'Sino','fogos':'Fogos','trem':'Trem','jardim':'Jardim'};
  /* título do ranking: ícone do jogo + nome clicáveis, abre o jogo
     (mesmos ICONES/ABRIR do perfil; jogo novo entra nos três mapas) */
  const ICONES={'cobrinha-neon':'i-dragon','memoria-cosmica':'i-rune','acerte-o-alvo':'i-target','pega-a-estrela':'i-star','mangueira':'i-hose','torres':'i-torre','masmorra':'i-masmorra','barco':'i-barco','mago':'i-mago','forja':'i-forja','pipa':'i-pipa','dado':'i-dado','boliche':'i-boliche','pesca':'i-pesca','tirolesa':'i-tirolesa','balao':'i-balao','foguete':'i-foguete','farol':'i-farol','circo':'i-circo','ponte':'i-ponte','moinho':'i-moinho','natal':'i-natal','vulcao':'i-vulcao','tesouro':'i-tesouro','colmeia':'i-colmeia','geleira':'i-geleira','cometa':'i-cometa','deserto':'i-deserto','sino':'i-sino','fogos':'i-fogos','trem':'i-trem','jardim':'i-jardim'};
  const ABRIR={'cobrinha-neon':'cobrinha','memoria-cosmica':'memoria','acerte-o-alvo':'alvo','pega-a-estrela':'estrela'};
  const players=Object.entries(all);
  if(!players.length){$('scores').innerHTML='<p class="muted">Nenhuma pontuação ainda. Bora jogar!</p>';return}
  const tbl=(head,rows)=>'<table class="placar"><thead><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+
    '</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
  const medalha=i=>i<3?'<svg class="medalha medalha-'+['ouro','prata','bronze'][i]+'" aria-label="'+['Ouro','Prata','Bronze'][i]+'"><use href="#i-medalha"/></svg>':'';
  const geral=players.map(([n,g])=>[n,Object.values(g).reduce((a,b)=>a+b,0)])
    .sort((a,b)=>b[1]-a[1]).slice(0,10).map((r,i)=>['<button type="button" class="perfil-link" data-perfil-nome="'+esc(r[0])+'">'+icAvatarJogador(r[0])+esc(r[0])+'</button>'+medalha(i),r[1]]);
  let html='<div class="placar-item"><h3>Placar geral</h3>'+tbl(['Aventureiro','Total'],geral)+'</div>';
  Object.keys(names).sort((a,b)=>names[a].localeCompare(names[b])).forEach(k=>{
    const rows=players.filter(([,g])=>g[k]!=null).map(([n,g])=>[n,g[k]])
      .sort((a,b)=>b[1]-a[1]).slice(0,10).map((r,i)=>['<button type="button" class="perfil-link" data-perfil-nome="'+esc(r[0])+'">'+icAvatarJogador(r[0])+esc(r[0])+'</button>'+medalha(i),r[1]]);
    if(rows.length)html+='<div class="placar-item"><h3><button type="button" class="placar-titulo-jogo" data-placar-jogo="'+(ABRIR[k]||k)+'" aria-label="Jogar '+names[k]+'"><svg class="placar-icone-jogo" aria-hidden="true"><use href="#'+ICONES[k]+'"/></svg><span>'+names[k]+'</span></button></h3>'+tbl(['Aventureiro','Recorde'],rows)+'</div>';
  });
  $('scores').innerHTML=html;
}
/* clique no título/ícone do jogo no ranking abre o jogo, igual ao
   Jogar da biblioteca; o arrastar do carrossel já bloqueia o clique
   ao soltar (captura em js/hub.js), então não dispara sem querer */
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-placar-jogo]');
  if(!b)return;
  const alvo=document.querySelector('[data-open="'+b.dataset.placarJogo+'"]');
  if(alvo)alvo.click();
});
