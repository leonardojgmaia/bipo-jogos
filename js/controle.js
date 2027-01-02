/* Controle da Guilda — lógica (extraída de controle.html) */
const $=id=>document.getElementById(id);
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let token=sessionStorage.getItem('guilda-controle-token')||'';
function aplicarTemaControle(dia){document.body.classList.toggle('dia',dia);if(window.renderizarAvataresModal)renderizarAvataresModal();if(window.atualizarIconesAvatar)atualizarIconesAvatar();$('temaTexto').textContent=dia?'Noite':'Dia';$('iconeSol').style.display=dia?'none':'';$('iconeLua').style.display=dia?'':'none';localStorage.setItem('guilda-controle-tema',dia?'dia':'noite')}
$('temaBtn').addEventListener('click',()=>aplicarTemaControle(!document.body.classList.contains('dia')));
aplicarTemaControle(localStorage.getItem('guilda-controle-tema')==='dia');
/* carrossel de avatar das modais Adicionar/Editar usuário (js/avatares.js):
   Adicionar começa no Humano homem; Editar abre no avatar salvo do usuário.
   O id escolhido (dataset.avatarId) vai no criar/editar e salva no banco. */
function renderizarAvataresModal(){
  document.querySelectorAll('[data-avatar-carrossel]').forEach(c=>{
    const id=c.dataset.avatarId||Avatares.padrao;
    c.dataset.avatarId=id;
    c.querySelector('[data-avatar-img]').innerHTML=Avatares.svg(id,document.body.classList.contains('dia'));
    const rotulo=c.parentElement.querySelector('[data-avatar-rotulo]');
    if(rotulo){rotulo.textContent='';rotulo.style.display='none'}
  });
}
window.renderizarAvataresModal=renderizarAvataresModal;
function reiniciarAvatarModal(dialogId,avatarId){
  const c=$(dialogId).querySelector('[data-avatar-carrossel]');
  if(c){c.dataset.avatarId=Avatares.obter(avatarId)?avatarId:Avatares.padrao;renderizarAvataresModal()}
}
function avatarModal(dialogId){
  const c=$(dialogId).querySelector('[data-avatar-carrossel]');
  const id=c&&c.dataset.avatarId;
  return Avatares.obter(id)?id:Avatares.padrao;
}
/* ícone do avatar salvo, no tema atual; sem avatar válido, padrão */
function icAvatar(avatarId){
  const id=Avatares.obter(avatarId)?avatarId:Avatares.padrao;
  return '<span class="ic-avatar-salvo" aria-hidden="true">'+Avatares.svg(id,document.body.classList.contains('dia'))+'</span>';
}
document.querySelectorAll('[data-avatar-carrossel]').forEach(c=>{
  c.querySelectorAll('[data-avatar-dir]').forEach(b=>b.addEventListener('click',()=>{
    const id=c.dataset.avatarId||Avatares.padrao;
    c.dataset.avatarId=Number(b.dataset.avatarDir)>0?Avatares.proximo(id):Avatares.anterior(id);
    renderizarAvataresModal();
  }));
});
renderizarAvataresModal();
const abasEl=document.querySelector('.abas'),abasWrap=document.querySelector('.abas-wrap');
function atualizarSetas(){abasWrap.classList.toggle('can-left',abasEl.scrollLeft>4);abasWrap.classList.toggle('at-end',abasEl.scrollLeft+abasEl.clientWidth>=abasEl.scrollWidth-4)}
abasEl.addEventListener('scroll',atualizarSetas);window.addEventListener('resize',atualizarSetas);atualizarSetas();
let mensagens=[],ranking=[],usuarios=[],editandoId=null,removendoId=null;
const NOMES={'cobrinha-neon':'Draquinho','memoria-cosmica':'Runas','acerte-o-alvo':'Arqueira','pega-a-estrela':'Estrela','mangueira':'Mangueira','torres':'Torres','masmorra':'Masmorra','barco':'Barco','mago':'Mago','forja':'Forja','pipa':'Pipa','dado':'Dado','boliche':'Boliche','pesca':'Pesca','tirolesa':'Tirolesa','balao':'Balão','foguete':'Foguete','farol':'Farol','circo':'Circo','ponte':'Ponte','moinho':'Moinho','natal':'Natal','vulcao':'Vulcão','tesouro':'Tesouro','colmeia':'Colmeia','geleira':'Geleira','cometa':'Cometa','deserto':'Deserto','sino':'Sino','fogos':'Fogos','trem':'Trem','jardim':'Jardim'};
/* ícones ao lado dos nomes: jogo usa os mesmos ICONES do perfil
   (símbolos em controle.html); usuário/jogador usa o avatar, com
   fundo roxo escuro à noite e azul clarinho de dia (via CSS) */
const ICONES={'cobrinha-neon':'i-dragon','memoria-cosmica':'i-rune','acerte-o-alvo':'i-target','pega-a-estrela':'i-star','mangueira':'i-hose','torres':'i-torre','masmorra':'i-masmorra','barco':'i-barco','mago':'i-mago','forja':'i-forja','pipa':'i-pipa','dado':'i-dado','boliche':'i-boliche','pesca':'i-pesca','tirolesa':'i-tirolesa','balao':'i-balao','foguete':'i-foguete','farol':'i-farol','circo':'i-circo','ponte':'i-ponte','moinho':'i-moinho','natal':'i-natal','vulcao':'i-vulcao','tesouro':'i-tesouro','colmeia':'i-colmeia','geleira':'i-geleira','cometa':'i-cometa','deserto':'i-deserto','sino':'i-sino','fogos':'i-fogos','trem':'i-trem','jardim':'i-jardim'};
const icJogo=g=>ICONES[g]?'<svg class="ic-jogo" aria-hidden="true"><use href="#'+ICONES[g]+'"/></svg>':'';
const nomeJogo=g=>'<span class="nome-ic">'+icJogo(g)+'<span>'+esc(NOMES[g]||g)+'</span></span>';
const nomePessoa=(n,avatarId)=>{
  let av=avatarId;
  if(!av){const u=usuarios.find(x=>x.nome===n);av=u&&u.avatar}
  return '<span class="nome-ic">'+icAvatar(av)+'<span>'+esc(n)+'</span></span>';
};
const fmtData=v=>v?new Date(v).toLocaleString('pt-BR'):'—';
const dataLocal=v=>v?new Date(v).toLocaleDateString('en-CA'):'';
/* Sessão expirada/inválida (401 com token): limpa tudo e volta pra tela
   de login com aviso claro — nunca fica meio-logado no painel (relato do
   Leonardo em 2026-12-30: só Sair + logar de novo resolvia). Login com
   senha errada também é 401, mas sem token: aí é só o erro do formulário. */
function encerrarSessaoExpirada(){
  const email=sessionStorage.getItem('guilda-controle-email')||'';
  token='';
  ['guilda-controle-token','guilda-controle-nome','guilda-controle-email','guilda-controle-avatar']
    .forEach(k=>sessionStorage.removeItem(k));
  document.querySelectorAll('dialog[open]').forEach(d=>d.close());
  document.body.style.overflow='';
  document.body.classList.remove('logado');
  $('painel').classList.add('oculto');
  $('loginCard').classList.remove('oculto');
  $('logoTopo').setAttribute('aria-label','Controle Guilda — voltar ao topo');
  $('nomeUsuarioTexto').textContent='';
  if(email&&!$('email').value)$('email').value=email;
  $('senha').value='';$('senha').type='password';const olhoLogin=document.querySelector('[data-olho="senha"]');if(olhoLogin){olhoLogin.classList.remove('exibindo');olhoLogin.setAttribute('aria-pressed','false');olhoLogin.setAttribute('aria-label','Mostrar senha')}
  $('loginErro').textContent='Sua sessão expirou. Entre de novo para continuar.';
  ($('email').value?$('senha'):$('email')).focus();
}
async function api(caminho,opcoes={}){
  const tinhaToken=!!token;
  const r=await fetch(caminho,{...opcoes,headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{}),...(opcoes.headers||{})}});
  const dados=await r.json().catch(()=>({}));
  if(r.status===401&&tinhaToken){encerrarSessaoExpirada();
    throw Object.assign(new Error('Sua sessão expirou. Entre de novo para continuar.'),{dados,status:r.status});}
  if(!r.ok)throw Object.assign(new Error(dados.erro||'erro'),{dados,status:r.status});
  return dados;
}
function definirNome(nome,avatarId){$('nomeUsuarioTexto').textContent=nome||'';
  $('nomeUsuario').setAttribute('aria-label',nome?'Alterar meu usuário ('+nome+')':'Alterar meu usuário');
  const av=Avatares.obter(avatarId)?avatarId:(sessionStorage.getItem('guilda-controle-avatar')||Avatares.padrao);
  sessionStorage.setItem('guilda-controle-avatar',av);
  $('nomeUsuarioAvatar').innerHTML=Avatares.svg(av,document.body.classList.contains('dia'))}
/* trocar dia/noite redesenha os avatares salvos já na tela (topo + listas) */
function atualizarIconesAvatar(){
  if(!window.__controlePronto)return;
  const eu=typeof usuarios!=='undefined'?meuUsuario():null;
  definirNome($('nomeUsuarioTexto').textContent,eu&&eu.avatar);
  if(usuarios.length){renderUsuarios();renderRanking();renderJogos();renderJogadores();renderMensagens();renderDashboard()}
}
window.atualizarIconesAvatar=atualizarIconesAvatar;
function emailSessao(){
  const salvo=sessionStorage.getItem('guilda-controle-email');
  if(salvo)return salvo;
  try{return JSON.parse(atob(token.split('.')[0].replace(/-/g,'+').replace(/_/g,'/'))).email||''}catch(e){return ''}
}
function meuUsuario(){const em=emailSessao().toLowerCase();
  return usuarios.find(u=>String(u.email).toLowerCase()===em)||null}
function mostrarPainel(){document.body.classList.add('logado');
  $('loginCard').classList.add('oculto');
  $('painel').classList.remove('oculto');
  $('logoTopo').setAttribute('aria-label','Controle Guilda — voltar ao topo e abrir o Painel');
}
async function carregar(){
  const seguro=async(tipo,chave)=>{try{return await api('/api/controle?tipo='+tipo)}
    catch(e){if(e.status!==401){const el=$(chave+'Total');if(el)el.textContent='Erro ao carregar: '+e.message}return{}}};
  const [m,r,u]=await Promise.all([seguro('mensagens','msg'),seguro('ranking','rank'),seguro('usuarios','usr')]);
  mensagens=m.mensagens||[];ranking=r.ranking||[];usuarios=u.usuarios||[];
  const jogos=[...new Set(ranking.map(x=>x.game))].sort((a,b)=>(NOMES[a]||a).localeCompare(NOMES[b]||b));
  $('rankJogo').innerHTML='<option value="">Todos os jogos</option>'+jogos.map(j=>'<option value="'+esc(j)+'">'+esc(NOMES[j]||j)+'</option>').join('');
  if(m.mensagens)renderMensagens();if(r.ranking){renderRanking();renderJogos();renderJogadores()}renderDashboard();if(u.usuarios)renderUsuarios();
}
function renderMensagens(){
  const q=$('msgBusca').value.trim().toLowerCase(),data=$('msgData').value,ordem=$('msgOrdem').value,visto=$('msgVisto').value;
  let lista=mensagens.filter(m=>(!q||(m.nome+' '+m.assunto+' '+m.mensagem).toLowerCase().includes(q))
    &&(!data||dataLocal(m.criado_em)===data)&&(!visto||(visto==='sim')===!!m.visto));
  lista.sort((a,b)=>ordem==='antigas'?String(a.criado_em).localeCompare(String(b.criado_em))
    :ordem==='nome'?a.nome.localeCompare(b.nome)
    :ordem==='nome-desc'?b.nome.localeCompare(a.nome)
    :String(b.criado_em).localeCompare(String(a.criado_em)));
  $('msgTotal').textContent=lista.length+' mensagem(ns)';
  $('msgCorpo').innerHTML=lista.map(m=>'<tr><td data-rotulo="Data">'+esc(fmtData(m.criado_em))+'</td><td data-rotulo="Nome">'+nomePessoa(m.nome)+'</td><td data-rotulo="Assunto">'+esc(m.assunto)+'</td><td data-rotulo="Mensagem">'+esc(m.mensagem)+'</td><td data-rotulo="Ações"><button type="button" class="ghost btn-pequeno" data-visto="'+m.id+'" data-estado="'+(m.visto?'marcar_nao_visto':'marcar_visto')+'" aria-label="'+(m.visto?'Marcar como não vista':'Marcar como vista')+'">'+(!m.visto?'<svg class="btn-ic" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 12s3.5 6 9 6c2 0 3.7-.7 5.2-1.8M21 12s-1.2 2.2-3.2 3.9M9.9 5.2A9.4 9.4 0 0 1 12 5c6.5 0 10 7 10 7M6.6 7.1C3.9 8.9 2 12 2 12M4 4l16 16"/></svg>':'<svg class="btn-ic" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>')+'<span class="btn-txt">'+(m.visto?'Visto':'Não visto')+'</span></button></td></tr>').join('')
    ||'<tr><td colspan="6">Nenhuma mensagem encontrada.</td></tr>';
  document.querySelectorAll('[data-visto]').forEach(b=>b.addEventListener('click',async()=>{
    await api('/api/controle',{method:'POST',body:JSON.stringify({acao:b.dataset.estado,id:Number(b.dataset.visto)})});
    await carregar();
  }));
}
function renderRanking(){
  const q=$('rankBusca').value.trim().toLowerCase(),jogo=$('rankJogo').value,ordem=$('rankOrdem').value,data=$('rankData').value;
  let lista=ranking.filter(x=>(!q||x.player.toLowerCase().includes(q))&&(!jogo||x.game===jogo)&&(!data||dataLocal(x.updated_at)===data));
  lista.sort((a,b)=>ordem==='recentes'?String(b.updated_at).localeCompare(String(a.updated_at))
    :ordem==='antigas'?String(a.updated_at).localeCompare(String(b.updated_at))
    :ordem==='jogador'?a.player.localeCompare(b.player)||b.points-a.points
    :ordem==='jogador-desc'?b.player.localeCompare(a.player)||b.points-a.points
    :ordem==='pontos-asc'?a.points-b.points
    :b.points-a.points);
  $('rankTotal').textContent=lista.length+' registro(s)';
  const medalhas={};
  [...ranking].sort((a,b)=>b.points-a.points).forEach(x=>{const arr=medalhas[x.game]=medalhas[x.game]||[];if(arr.length<3&&!arr.includes(x.player))arr.push(x.player)});
  const medalhaControle=x=>{const i=(medalhas[x.game]||[]).indexOf(x.player);if(i<0)return '';
    const cores=['#f5c542','#c0c6ce','#cd7f32'];
    return '<svg width="18" height="18" viewBox="0 0 24 24" style="vertical-align:-3px;margin-left:5px" aria-label="'+['Ouro','Prata','Bronze'][i]+'"><path d="M8 3l4 6 4-6" fill="none" stroke="#7b2ff7" stroke-width="2.4"/><circle cx="12" cy="15" r="6" fill="'+cores[i]+'"/></svg>'};
  $('rankCorpo').innerHTML=lista.map(x=>'<tr><td data-rotulo="Jogador">'+nomePessoa(x.player)+medalhaControle(x)+'</td><td data-rotulo="Jogo">'+nomeJogo(x.game)+'</td><td data-rotulo="Recorde">'+esc(x.points)+'</td><td data-rotulo="Atualizado">'+esc(fmtData(x.updated_at))+'</td></tr>').join('')
    ||'<tr><td colspan="4">Nenhum registro encontrado.</td></tr>';
}
const CORES=['#f5c542','#7ee8c7','#ff7aa8','#7cc7ff','#b388ff','#ffb26b','#8fce62','#e2543e'];
function barras(el,itens){
  if(!itens.length){el.innerHTML='<p>Nenhum dado ainda.</p>';return}
  const max=Math.max(1,...itens.map(i=>i.valor));
  el.innerHTML='<div class="grafico">'+itens.map(i=>'<div class="barra-linha"><span class="nome-ic">'+(i.icone||'')+'<span>'+esc(i.nome)+'</span></span><span class="barra"><i style="width:'+Math.round(i.valor/max*100)+'%"></i></span><strong>'+i.valor+'</strong></div>').join('')+'</div>';
}
function pizza(el,itens){
  const total=itens.reduce((a,i)=>a+i.valor,0)||1;let ang=0;
  const fatias=itens.map((i,idx)=>{const a0=ang;ang+=i.valor/total*360;
    return {i,idx,a0,a1:ang}});
  const ponto=a=>[90+80*Math.cos((a-90)*Math.PI/180),90+80*Math.sin((a-90)*Math.PI/180)];
  const paths=fatias.map(f=>{const [x0,y0]=ponto(f.a0),[x1,y1]=ponto(f.a1);
    const grande=(f.a1-f.a0)>180?1:0;
    return itens.length===1?'<circle cx="90" cy="90" r="80" fill="'+CORES[0]+'"/>'
      :'<path d="M90 90 L'+x0.toFixed(1)+' '+y0.toFixed(1)+' A80 80 0 '+grande+' 1 '+x1.toFixed(1)+' '+y1.toFixed(1)+' Z" fill="'+CORES[f.idx%CORES.length]+'"/>'}).join('');
  el.innerHTML='<div class="pizza"><svg width="180" height="180" viewBox="0 0 180 180" role="img">'+paths+'</svg><ul class="legenda">'
    +itens.map((i,idx)=>'<li><i style="background:'+CORES[idx%CORES.length]+'"></i><span class="nome-ic">'+(i.icone||'')+'<span>'+esc(i.nome)+'</span></span> — '+i.valor+' ('+Math.round(i.valor/total*100)+'%)</li>').join('')+'</ul></div>';
}
function crescimento(primeiros){
  const porDia={};Object.values(primeiros).forEach(d=>porDia[d]=(porDia[d]||0)+1);
  let acum=0;return Object.keys(porDia).sort().map(d=>({nome:d.split('-').reverse().join('/'),valor:acum+=porDia[d]}));
}
function renderDashboard(){
  const jogadoresUnicos=new Set(ranking.map(x=>x.player)).size;
  const jogosUnicos=new Set(ranking.map(x=>x.game)).size;
  const naoVistas=mensagens.filter(m=>!m.visto).length;
  /* ícones = os mesmos das abas correspondentes */
  const icTotal={
    'Jogadores':'<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.3 2.7-5 6-5s6 1.7 6 5M16 5a3.5 3.5 0 0 1 0 6.6M18.5 15.4c1.6.7 2.5 2.2 2.5 4.6"/>',
    'Jogos':'<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.4" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.4" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1.4" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1.4" fill="currentColor"/>',
    'Rankings':'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a2 2 0 0 0 2 4h1M17 6h3a2 2 0 0 1-2 4h-1"/>',
    'Mensagens':'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    'Não vistas':'<path d="M3 12s3.5 6 9 6c2 0 3.7-.7 5.2-1.8M21 12s-1.2 2.2-3.2 3.9M9.9 5.2A9.4 9.4 0 0 1 12 5c6.5 0 10 7 10 7M6.6 7.1C3.9 8.9 2 12 2 12M4 4l16 16"/>',
    'Usuários':'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/>'
  };
  /* clicar no totalizador leva à aba correspondente */
  $('dashResumo').innerHTML=[['Jogadores',jogadoresUnicos,'jogadores'],['Jogos',jogosUnicos,'jogos'],
    ['Rankings',ranking.length,'ranking'],['Mensagens',mensagens.length,'mensagens'],
    ['Não vistas',naoVistas,'mensagens-nao-vistas'],['Usuários',usuarios.length,'usuarios']]
    .map(([n,v,destino])=>'<button type="button" class="card totalizador" data-aba="'+destino+'" aria-label="'+n+': '+v+'. Ir para a aba correspondente"><svg class="total-ic" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">'+icTotal[n]+'</svg><strong>'+v+'</strong><span>'+n+'</span></button>').join('');
  document.querySelectorAll('#dashResumo [data-aba]').forEach(b=>b.addEventListener('click',()=>{
    const destino=b.dataset.aba;
    if(destino==='mensagens'||destino==='mensagens-nao-vistas'){
      $('msgVisto').value=destino==='mensagens-nao-vistas'?'nao':'';
      renderMensagens();aba('mensagens');
    }else aba(destino);
  }));
  const porJogo={};ranking.forEach(x=>porJogo[x.game]=(porJogo[x.game]||0)+1);
  const preferencias=Object.entries(porJogo).map(([g,v])=>({nome:NOMES[g]||g,valor:v,icone:icJogo(g)})).sort((a,b)=>b.valor-a.valor);
  const preferenciaItens=preferencias.slice(0,7);
  if(preferencias.length>7)preferenciaItens.push({nome:'Outros',valor:preferencias.slice(7).reduce((a,i)=>a+i.valor,0)});
  pizza($('dashJogos'),preferenciaItens);
  const porJogador={};ranking.forEach(x=>porJogador[x.player]=(porJogador[x.player]||0)+1);
  const top=Object.entries(porJogador).map(([n,v])=>({nome:n,valor:v,icone:icAvatar((usuarios.find(u=>u.nome===n)||{}).avatar)})).sort((a,b)=>b.valor-a.valor);
  const pizzaItens=top.slice(0,7);
  if(top.length>7)pizzaItens.push({nome:'Outros',valor:top.slice(7).reduce((a,i)=>a+i.valor,0)});
  pizza($('dashJogadores'),pizzaItens);
  /* recorde por jogo: maior recorde atual de cada jogo, top 7 + Outros */
  const recordeJogo={};ranking.forEach(x=>{if(x.points>(recordeJogo[x.game]||0))recordeJogo[x.game]=x.points});
  const recordes=Object.entries(recordeJogo).map(([g,v])=>({nome:NOMES[g]||g,valor:v,icone:icJogo(g)})).sort((a,b)=>b.valor-a.valor);
  const recordeItens=recordes.slice(0,7);
  if(recordes.length>7)recordeItens.push({nome:'Outros',valor:recordes.slice(7).reduce((a,i)=>a+i.valor,0)});
  pizza($('dashRecordeJogo'),recordeItens);
  /* crescimento de registros de recorde: quantidade de registros vigentes
     acumulada por dia da última atualização (updated_at), não pontos */
  const registroDia={};
  ranking.forEach((x,i)=>{const d=dataLocal(x.updated_at);if(d)registroDia[i]=d});
  barras($('dashCrescRegistros'),crescimento(registroDia));
  const primeiroJogador={},primeiroJogo={};
  ranking.forEach(x=>{const d=dataLocal(x.updated_at);
    if(!primeiroJogador[x.player]||d<primeiroJogador[x.player])primeiroJogador[x.player]=d;
    if(!primeiroJogo[x.game]||d<primeiroJogo[x.game])primeiroJogo[x.game]=d});
  barras($('dashCrescJogadores'),crescimento(primeiroJogador));
  barras($('dashCrescJogos'),crescimento(primeiroJogo));
  const cadastroUsuario={};
  usuarios.forEach((u,i)=>{const d=dataLocal(u.criado_em);if(d)cadastroUsuario[i]=d});
  barras($('dashCrescUsuarios'),crescimento(cadastroUsuario));
  const cadastroMensagem={};
  mensagens.forEach((m,i)=>{const d=dataLocal(m.criado_em);if(d)cadastroMensagem[i]=d});
  barras($('dashMensagens'),crescimento(cadastroMensagem));
}
function renderJogos(){
  const q=$('jogosBusca').value.trim().toLowerCase(),ordem=$('jogosOrdem').value;
  const porJogo={};
  ranking.forEach(x=>{const j=porJogo[x.game]=porJogo[x.game]||{game:x.game,nome:NOMES[x.game]||x.game,registros:0,recorde:0,jogador:'',ultimo:'',primeiro:'',primeiroJogador:'',ultimoJogador:''};
    j.registros++;if(x.points>j.recorde){j.recorde=x.points;j.jogador=x.player}
    if(!j.primeiro||String(x.updated_at)<j.primeiro){j.primeiro=String(x.updated_at);j.primeiroJogador=x.player}
    if(String(x.updated_at)>j.ultimo){j.ultimo=String(x.updated_at);j.ultimoJogador=x.player}});
  let lista=Object.values(porJogo).filter(j=>!q||j.nome.toLowerCase().includes(q));
  lista.sort((a,b)=>ordem==='menos'?a.registros-b.registros||b.recorde-a.recorde
    :ordem==='recentes'?b.ultimo.localeCompare(a.ultimo)
    :ordem==='antigas'?a.ultimo.localeCompare(b.ultimo)
    :ordem==='nome'?a.nome.localeCompare(b.nome)
    :ordem==='nome-desc'?b.nome.localeCompare(a.nome)
    :b.registros-a.registros||b.recorde-a.recorde);
  $('jogosTotal').textContent=lista.length+' jogo(s)';
  $('jogosCorpo').innerHTML=lista.map(j=>'<tr><td data-rotulo="Jogo">'+nomeJogo(j.game)+'</td><td data-rotulo="Registros">'+j.registros+'</td><td data-rotulo="Recorde">'+j.recorde+'</td><td data-rotulo="Jogador recorde">'+nomePessoa(j.jogador)+'</td><td data-rotulo="Primeiro registro">'+esc(fmtData(j.primeiro))+'</td><td data-rotulo="Último registro">'+esc(fmtData(j.ultimo))+'</td><td data-rotulo="Primeiro jogador">'+nomePessoa(j.primeiroJogador)+'</td><td data-rotulo="Último jogador">'+nomePessoa(j.ultimoJogador)+'</td></tr>').join('')
    ||'<tr><td colspan="8">Nenhum jogo encontrado.</td></tr>';
}
function renderJogadores(){
  const q=$('jogadoresBusca').value.trim().toLowerCase(),ordem=$('jogadoresOrdem').value;
  const porJogador={};
  ranking.forEach(x=>{const j=porJogador[x.player]=porJogador[x.player]||{nome:x.player,jogos:0,pontos:0,ultimo:'',primeiro:'',primeiroJogo:'',ultimoJogo:'',primeiroJogoChave:'',ultimoJogoChave:''};
    j.jogos++;j.pontos+=x.points;
    if(!j.primeiro||String(x.updated_at)<j.primeiro){j.primeiro=String(x.updated_at);j.primeiroJogo=NOMES[x.game]||x.game;j.primeiroJogoChave=x.game}
    if(String(x.updated_at)>j.ultimo){j.ultimo=String(x.updated_at);j.ultimoJogo=NOMES[x.game]||x.game;j.ultimoJogoChave=x.game}});
  let lista=Object.values(porJogador).filter(j=>!q||j.nome.toLowerCase().includes(q));
  lista.sort((a,b)=>ordem==='menos'?a.jogos-b.jogos||b.pontos-a.pontos
    :ordem==='recentes'?b.ultimo.localeCompare(a.ultimo)
    :ordem==='antigas'?a.ultimo.localeCompare(b.ultimo)
    :ordem==='nome'?a.nome.localeCompare(b.nome)
    :ordem==='nome-desc'?b.nome.localeCompare(a.nome)
    :b.jogos-a.jogos||b.pontos-a.pontos);
  $('jogadoresTotal').textContent=lista.length+' jogador(es)';
  $('jogadoresCorpo').innerHTML=lista.map(j=>'<tr><td data-rotulo="Jogador">'+nomePessoa(j.nome)+'</td><td data-rotulo="Jogos jogados">'+j.jogos+'</td><td data-rotulo="Pontos">'+j.pontos+'</td><td data-rotulo="Primeiro jogo">'+nomeJogo(j.primeiroJogoChave)+'</td><td data-rotulo="Último jogo">'+nomeJogo(j.ultimoJogoChave)+'</td><td data-rotulo="Primeiro registro">'+esc(fmtData(j.primeiro))+'</td><td data-rotulo="Último registro">'+esc(fmtData(j.ultimo))+'</td></tr>').join('')
    ||'<tr><td colspan="7">Nenhum jogador encontrado.</td></tr>';
}
['jogosBusca','jogosOrdem'].forEach(id=>$(id).addEventListener('input',renderJogos));
['jogadoresBusca','jogadoresOrdem'].forEach(id=>$(id).addEventListener('input',renderJogadores));
function atualizarNome(){
  const eu=meuUsuario();
  if(eu){definirNome(eu.nome,eu.avatar);sessionStorage.setItem('guilda-controle-nome',eu.nome)}
}
function renderUsuarios(){
  atualizarNome();
  const q=$('usrBusca').value.trim().toLowerCase(),perfil=$('usrPerfil').value,status=$('usrStatus').value,ordem=$('usrOrdem').value;
  const lista=usuarios.filter(u=>(!q||(u.nome+' '+u.email).toLowerCase().includes(q))
    &&(!perfil||u.perfil===perfil)
    &&(!status||(status==='ativo')===!!u.ativo));
  lista.sort((a,b)=>ordem==='nome'?a.nome.localeCompare(b.nome)
    :ordem==='nome-desc'?b.nome.localeCompare(a.nome)
    :ordem==='antigas'?String(a.criado_em).localeCompare(String(b.criado_em))
    :ordem==='perfil'?a.perfil.localeCompare(b.perfil)||a.nome.localeCompare(b.nome)
    :ordem==='status'?(b.ativo-a.ativo)||a.nome.localeCompare(b.nome)
    :String(b.criado_em).localeCompare(String(a.criado_em)));
  $('usrTotal').textContent=lista.length+' usuário(s)';
  $('usrCorpo').innerHTML=lista.map(u=>'<tr><td data-rotulo="Nome">'+nomePessoa(u.nome,u.avatar)+'</td><td data-rotulo="E-mail">'+esc(u.email)+'</td>'
    +'<td data-rotulo="Perfil"><select data-perfil="'+u.id+'" aria-label="Perfil de '+esc(u.nome)+'">'
    +['Administrador','Jogador'].map(pf=>'<option'+(pf===u.perfil?' selected':'')+'>'+pf+'</option>').join('')
    +'</select></td>'
    +'<td data-rotulo="Ações"><button type="button" class="ghost" data-editar="'+u.id+'" aria-label="Editar"><svg class="btn-ic" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M17 3a2.8 2.8 0 1 1 4 4L8 20l-5 1 1-5z"/></svg><span class="btn-txt">Editar</span></button> '
    +'<button type="button" class="ghost btn-status" data-acao="'+(u.ativo?'suspender':'ativar')+'" data-id="'+u.id+'" aria-label="'+(u.ativo?'Suspender':'Ativar')+'">'+(u.ativo?'<svg class="btn-ic" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 5v14M15 5v14"/></svg>':'<svg class="btn-ic" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>')+'<span class="btn-txt">'+(u.ativo?'Suspender':'Ativar')+'</span></button> '
    +'<button type="button" class="ghost" data-acao="remover" data-id="'+u.id+'" aria-label="Remover"><svg class="btn-ic" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg><span class="btn-txt">Remover</span></button></td></tr>').join('')
    ||'<tr><td colspan="4">Nenhum usuário encontrado.</td></tr>';
  document.querySelectorAll('[data-acao]').forEach(b=>b.addEventListener('click',async()=>{
    if(b.dataset.acao==='remover'){
      const u=usuarios.find(x=>x.id===Number(b.dataset.id));
      removendoId=Number(b.dataset.id);
      $('removerNome').textContent=u?u.nome:'este usuário';
      $('removerAvatar').innerHTML=Avatares.svg(u&&Avatares.obter(u.avatar)?u.avatar:Avatares.padrao,document.body.classList.contains('dia'));
      $('removerErro').textContent='';
      document.body.style.overflow='hidden';
      $('modalRemoverUsr').showModal();
      $('removerNao').focus();
      return;
    }
    await api('/api/controle',{method:'POST',body:JSON.stringify({acao:b.dataset.acao,id:Number(b.dataset.id)})});
    await carregar();
  }));
  document.querySelectorAll('[data-editar]').forEach(b=>b.addEventListener('click',()=>{
    const u=usuarios.find(x=>x.id===Number(b.dataset.editar));if(u)abrirEditarUsuario(u);
  }));
  document.querySelectorAll('[data-perfil]').forEach(sel=>sel.addEventListener('change',async()=>{
    await api('/api/controle',{method:'POST',body:JSON.stringify({acao:'trocar_perfil',id:Number(sel.dataset.perfil),perfil:sel.value})});
    await carregar();
  }));
}
function abrirEditarUsuario(u){
  editandoId=u?u.id:null;$('editarErro').textContent='';
  $('editarTitulo').textContent=u?'Editar usuário':'Alterar meu usuário';
  $('editarNome').value=u?u.nome:($('nomeUsuarioTexto').textContent||'');
  $('editarEmail').value=u?u.email:emailSessao();
  $('editarPerfil').value=u?u.perfil:'Administrador';
  $('editarStatus').value=!u||u.ativo?'ativo':'suspenso';
  ['editarSenha','editarSenha2'].forEach(id=>{const i=$(id);i.value='';i.type='password';
    const olho=document.querySelector('[data-olho="'+id+'"]');
    olho.classList.remove('exibindo');olho.setAttribute('aria-pressed','false');olho.setAttribute('aria-label','Mostrar senha')});
  /* administrador principal (variáveis da Vercel) sem cadastro na tabela:
     modal abre só com a explicação, sem campos editáveis nem Salvar */
  ['editarNome','editarEmail','editarSenha','editarSenha2','editarPerfil','editarStatus']
    .forEach(id=>$(id).disabled=!u);
  $('editarSalvar').classList.toggle('oculto',!u);
  if(!u)$('editarErro').textContent='Sua conta é a do administrador principal e não tem um cadastro editável por aqui. Para alterar nome, e-mail ou senha, use as variáveis de ambiente do projeto na Vercel.';
  reiniciarAvatarModal('modalEditarUsr',u&&u.avatar);document.body.style.overflow='hidden';$('modalEditarUsr').showModal();
}
/* botão com o nome no topo (igual ao modo de jogo): altera o próprio usuário */
$('nomeUsuario').addEventListener('click',async()=>{
  let eu=meuUsuario();
  if(!eu&&!usuarios.length){try{await carregar()}catch(e){}eu=meuUsuario()}
  abrirEditarUsuario(eu);
});
$('usrForm').addEventListener('submit',async e=>{
  e.preventDefault();$('usrErro').textContent='';
  if($('usrSenha').value!==$('usrSenha2').value){$('usrErro').textContent='As senhas não conferem. Confira e tente de novo.';$('usrSenha2').focus();return}
  try{
    await api('/api/controle',{method:'POST',body:JSON.stringify({acao:'criar_usuario',
      nome:$('usrNome').value,email:$('usrEmail').value,senha:$('usrSenha').value,perfil:$('usrNovoPerfil').value,avatar:avatarModal('modalUsr')})});
    e.target.reset();$('modalUsr').close();document.body.style.overflow='';await carregar();
  }catch(err){$('usrErro').textContent=err.message}
});
['usrBusca','usrPerfil','usrStatus','usrOrdem'].forEach(id=>$(id).addEventListener('input',renderUsuarios));
$('abrirModalUsr').addEventListener('click',()=>{['usrSenha','usrSenha2'].forEach(id=>{$(id).type='password';const o=document.querySelector('[data-olho="'+id+'"]');o.classList.remove('exibindo');o.setAttribute('aria-pressed','false');o.setAttribute('aria-label','Mostrar senha')});reiniciarAvatarModal('modalUsr');document.body.style.overflow='hidden';$('modalUsr').showModal()});
$('fecharModalUsr').addEventListener('click',()=>$('modalUsr').close());
$('modalUsr').addEventListener('close',()=>document.body.style.overflow='');
$('editarUsrForm').addEventListener('submit',async e=>{
  e.preventDefault();$('editarErro').textContent='';
  const senha=$('editarSenha').value;
  if(senha&&senha.length<8){$('editarErro').textContent='A nova senha precisa de 8 ou mais caracteres.';$('editarSenha').focus();return}
  if(senha!==$('editarSenha2').value){$('editarErro').textContent='As senhas não conferem. Confira e tente de novo.';$('editarSenha2').focus();return}
  try{
    const eu=meuUsuario(),editouSiMesmo=!!eu&&eu.id===editandoId;
    const novoNome=$('editarNome').value.trim(),novoEmail=$('editarEmail').value.trim().toLowerCase();
    await api('/api/controle',{method:'POST',body:JSON.stringify({acao:'editar_usuario',id:editandoId,
      nome:$('editarNome').value,email:$('editarEmail').value,perfil:$('editarPerfil').value,
      ativo:$('editarStatus').value==='ativo',avatar:avatarModal('modalEditarUsr'),...(senha?{senha}:{})})});
    if(editouSiMesmo){definirNome(novoNome,avatarModal('modalEditarUsr'));
      sessionStorage.setItem('guilda-controle-nome',novoNome);
      sessionStorage.setItem('guilda-controle-email',novoEmail)}
    e.target.reset();$('modalEditarUsr').close();document.body.style.overflow='';await carregar();
  }catch(err){$('editarErro').textContent=err.message}
});
$('fecharModalEditarUsr').addEventListener('click',()=>$('modalEditarUsr').close());
$('modalEditarUsr').addEventListener('close',()=>document.body.style.overflow='');
/* remover usuário: confirmação em modal do projeto (Sim/Não), sem alert */
$('removerNao').addEventListener('click',()=>$('modalRemoverUsr').close());
$('removerSim').addEventListener('click',async()=>{
  if(removendoId==null)return;
  $('removerErro').textContent='';
  $('removerSim').disabled=true;$('removerNao').disabled=true;
  try{
    await api('/api/controle',{method:'POST',body:JSON.stringify({acao:'remover',id:removendoId})});
    $('modalRemoverUsr').close();
    await carregar();
  }catch(err){$('removerErro').textContent=err.message}
  finally{$('removerSim').disabled=false;$('removerNao').disabled=false}
});
$('modalRemoverUsr').addEventListener('close',()=>{
  removendoId=null;document.body.style.overflow='';
});
/* olhinhos de mostrar/ocultar senha (login + adicionar/editar usuário) */
document.querySelectorAll('[data-olho]').forEach(btn=>btn.addEventListener('click',()=>{
  const i=$(btn.dataset.olho);i.type=i.type==='password'?'text':'password';
  btn.classList.toggle('exibindo',i.type==='text');btn.setAttribute('aria-pressed',i.type==='text');
  btn.setAttribute('aria-label',i.type==='password'?'Mostrar senha':'Ocultar senha');
}));
$('loginForm').addEventListener('submit',async e=>{
  e.preventDefault();$('loginErro').textContent='';
  try{
    const d=await api('/api/controle',{method:'POST',body:JSON.stringify({email:$('email').value,senha:$('senha').value})});
    token=d.token;sessionStorage.setItem('guilda-controle-token',token);sessionStorage.setItem('guilda-controle-nome',d.nome||'');sessionStorage.setItem('guilda-controle-email',$('email').value.trim().toLowerCase());definirNome(d.nome||'',d.avatar);
    mostrarPainel();await carregar();
  }catch(err){
    $('loginErro').textContent=err.message;
  }
});
function aba(qual){
  [['abaDashboard','vistaDashboard','dashboard'],['abaMensagens','vistaMensagens','mensagens'],['abaRanking','vistaRanking','ranking'],['abaJogos','vistaJogos','jogos'],['abaJogadores','vistaJogadores','jogadores'],['abaUsuarios','vistaUsuarios','usuarios'],['abaPublicidade','vistaPublicidade','publicidade'],['abaGrafica','vistaGrafica','grafica'],['abaAtualizacoes','vistaAtualizacoes','atualizacoes'],['abaEstado','vistaEstado','estado']]
  .forEach(([a,v,n])=>{$(a).setAttribute('aria-selected',qual===n);$(v).classList.toggle('oculto',qual!==n)});
}
$('abaDashboard').addEventListener('click',()=>aba('dashboard'));
$('abaMensagens').addEventListener('click',()=>aba('mensagens'));
$('abaRanking').addEventListener('click',()=>aba('ranking'));
$('abaJogos').addEventListener('click',()=>aba('jogos'));
$('abaJogadores').addEventListener('click',()=>aba('jogadores'));
$('abaUsuarios').addEventListener('click',()=>aba('usuarios'));
$('abaPublicidade').addEventListener('click',()=>aba('publicidade'));
$('abaGrafica').addEventListener('click',()=>aba('grafica'));
$('abaAtualizacoes').addEventListener('click',()=>aba('atualizacoes'));
$('abaEstado').addEventListener('click',()=>aba('estado'));
['msgBusca','msgData','msgOrdem','msgVisto'].forEach(id=>$(id).addEventListener('input',renderMensagens));
['rankBusca','rankJogo','rankOrdem','rankData'].forEach(id=>$(id).addEventListener('input',renderRanking));
$('sair').addEventListener('click',()=>{token='';sessionStorage.removeItem('guilda-controle-token');sessionStorage.removeItem('guilda-controle-nome');sessionStorage.removeItem('guilda-controle-email');sessionStorage.removeItem('guilda-controle-avatar');location.reload()});
if(token){definirNome(sessionStorage.getItem('guilda-controle-nome')||'');mostrarPainel();carregar().catch(()=>{})}

/* Logo/nome do site: volta ao topo — página no mobile e, no desktop,
   também o topo das áreas internas que rolam (registros e gráficos).
   Logado, também abre a aba Painel; deslogado, só volta ao topo. */
$('logoTopo').addEventListener('click',()=>{
  const suave=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  const comportamento=suave?'smooth':'auto';
  if(document.body.classList.contains('logado')){
    aba('dashboard');
    abasEl.scrollTo({left:0,behavior:comportamento});
  }
  scrollTo({top:0,behavior:comportamento});
  document.querySelectorAll('.rolagem,.dash-grade,.pub-grade,.graf-grade,.atu-tempo,.atu-estado,#loginCard').forEach(el=>el.scrollTo({top:0,behavior:comportamento}));
});


/* Publicidade: cards com vídeo e texto do status de cada jogo
   (lista em js/publicidade.js, mais recente primeiro). */
/* Vídeos/posters ficam em base64 (.b64) no repositório — o push do
   GitHub só aceita texto. Poster decodifica ao renderizar; vídeo só
   ao clicar em play ou baixar. */
const pubBlobs={},pubBytes={},pubArquivos={};
async function pubDecodificar(caminho){
  if(pubBytes[caminho])return pubBytes[caminho];
  const txt=await (await fetch(caminho)).text();
  const bin=atob(txt.replace(/\s/g,''));
  const bytes=new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
  return pubBytes[caminho]=bytes;
}
async function pubBlobUrl(caminho,tipo){
  if(pubBlobs[caminho])return pubBlobs[caminho];
  return pubBlobs[caminho]=URL.createObjectURL(new Blob([await pubDecodificar(caminho)],{type:tipo}));
}
/* Arquivo pronto para compartilhar, guardado por card: preparar no
   primeiro toque/hover evita perder o gesto do usuário ao abrir a
   folha de compartilhamento do aparelho. */
async function pubArquivo(caminho,nome){
  if(pubArquivos[caminho])return pubArquivos[caminho];
  return pubArquivos[caminho]=new File([await pubDecodificar(caminho)],nome,{type:'video/mp4'});
}
async function pubCopiarTexto(texto){
  try{await navigator.clipboard.writeText(texto)}
  catch(e){const t=document.createElement('textarea');t.value=texto;document.body.appendChild(t);t.select();document.execCommand('copy');t.remove()}
}
function renderPublicidade(){
  const termo=($('pubBusca').value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  $('pubLimpar').classList.toggle('oculto',!termo);
  const ordem=$('pubOrdem').value;
  const lista=(window.PUBLICIDADE||[]).filter(p=>!termo||p.nome.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().includes(termo))
    .slice().sort((a,b)=>ordem==='nome'?a.nome.localeCompare(b.nome,'pt-BR')
      :ordem==='nome-desc'?b.nome.localeCompare(a.nome,'pt-BR')
      :ordem==='antigas'?String(a.data||'').localeCompare(String(b.data||''))
      :String(b.data||'').localeCompare(String(a.data||'')));
  $('pubVazio').classList.toggle('oculto',lista.length>0);
  $('pubGrade').innerHTML=lista.map(p=>{
    const meta=[p.tamanho,p.duracao].filter(Boolean).join(' · ');
    const data=p.data?new Date(p.data+'T12:00:00').toLocaleDateString('pt-BR',{day:'numeric',month:'long',year:'numeric'}):'';
    return '<article class="pub-card"><div class="pub-cab"><span class="nome-ic"><svg class="ic-jogo" aria-hidden="true"><use href="#'+esc(p.icone)+'"/></svg><span>'+esc(p.nome)+'</span></span>'+(meta?'<small>'+esc(meta)+'</small>':'')+'</div>'
    +(data?'<small class="pub-data">'+esc(data)+'</small>':'')
    +'<div class="pub-midia"><img class="pub-poster" data-poster="'+esc(p.poster)+'" alt="Capa do vídeo de '+esc(p.nome)+'">'
    +'<button type="button" class="pub-play" data-video="'+esc(p.arquivo)+'" aria-label="Assistir vídeo de '+esc(p.nome)+'"><svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg></button></div>'
    +'<p class="pub-texto">'+esc(p.texto)+'</p>'
    +'<button type="button" class="pub-compartilhar" data-video="'+esc(p.arquivo)+'" data-nome="'+esc(p.arquivo.split('/').pop().replace(/\.b64$/,''))+'" data-texto="'+esc(p.texto)+'"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="6" cy="12" r="2.6" fill="currentColor" stroke="none"/><circle cx="17.5" cy="5" r="2.6" fill="currentColor" stroke="none"/><circle cx="17.5" cy="19" r="2.6" fill="currentColor" stroke="none"/><path d="M8.3 10.8l6.9-4.4M8.3 13.2l6.9 4.4"/></svg><span>Compartilhar</span></button>'
    +'<div class="pub-acoes"><button type="button" class="pub-copiar" data-texto="'+esc(p.texto)+'">Copiar texto</button>'
    +'<button type="button" class="ghost pub-baixar" data-video="'+esc(p.arquivo)+'" data-nome="'+esc(p.arquivo.split('/').pop().replace(/\.b64$/,''))+'">Baixar</button></div>'
    +'</article>';
  }).join('');
  $('pubGrade').querySelectorAll('.pub-poster').forEach(img=>{
    pubBlobUrl(img.dataset.poster,'image/jpeg').then(u=>{img.src=u}).catch(()=>{});
  });
  $('pubGrade').querySelectorAll('.pub-play').forEach(b=>b.addEventListener('click',async()=>{
    b.disabled=true;
    try{
      const url=await pubBlobUrl(b.dataset.video,'video/mp4');
      const v=document.createElement('video');
      v.className='pub-video';v.controls=true;v.autoplay=true;v.playsInline=true;v.src=url;
      b.closest('.pub-midia').replaceWith(v);
    }catch(e){b.disabled=false}
  }));
  $('pubGrade').querySelectorAll('.pub-baixar').forEach(b=>b.addEventListener('click',async()=>{
    b.disabled=true;
    try{
      const url=await pubBlobUrl(b.dataset.video,'video/mp4');
      const a=document.createElement('a');a.href=url;a.download=b.dataset.nome;a.click();
    }catch(e){}
    b.disabled=false;
  }));
  $('pubGrade').querySelectorAll('.pub-copiar').forEach(b=>b.addEventListener('click',async()=>{
    await pubCopiarTexto(b.dataset.texto);
    b.textContent='Copiado!';setTimeout(()=>{b.textContent='Copiar texto'},1800);
  }));
  $('pubGrade').querySelectorAll('.pub-compartilhar').forEach(b=>{
    const preparar=()=>{pubArquivo(b.dataset.video,b.dataset.nome).catch(()=>{})};
    b.addEventListener('pointerenter',preparar);
    b.addEventListener('focus',preparar);
    b.addEventListener('touchstart',preparar,{passive:true});
    b.addEventListener('click',async()=>{
      const rotulo=b.querySelector('span');
      /* Texto copiado antes: se o WhatsApp descartar a legenda, é só colar. */
      await pubCopiarTexto(b.dataset.texto);
      b.disabled=true;
      try{
        if(!pubArquivos[b.dataset.video])rotulo.textContent='Preparando…';
        const arquivo=await pubArquivo(b.dataset.video,b.dataset.nome);
        if(navigator.canShare&&navigator.canShare({files:[arquivo]})){
          rotulo.textContent='Compartilhar';
          await navigator.share({files:[arquivo],text:b.dataset.texto});
        }else{
          /* Sem suporte a compartilhar arquivo (desktop): baixa + texto já copiado. */
          const url=await pubBlobUrl(b.dataset.video,'video/mp4');
          const a=document.createElement('a');a.href=url;a.download=b.dataset.nome;a.click();
          rotulo.textContent='Baixado e copiado!';
          setTimeout(()=>{rotulo.textContent='Compartilhar'},2200);
        }
      }catch(e){
        /* Cancelar a folha do aparelho não é erro. */
        rotulo.textContent='Compartilhar';
      }
      b.disabled=false;
    });
  });
}
$('pubBusca').addEventListener('input',renderPublicidade);
$('pubOrdem').addEventListener('change',renderPublicidade);
$('pubLimpar').addEventListener('click',()=>{$('pubBusca').value='';renderPublicidade();$('pubBusca').focus()});
renderPublicidade();

/* Gráfica: downloads da propaganda impressa e digital (lista em
   js/grafica.js, arquivos .b64 em grafica/). Reaproveita a
   decodificação base64 da Publicidade. */
function renderGrafica(){
  const termo=($('grafBusca').value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  $('grafLimpar').classList.toggle('oculto',!termo);
  const tipo=$('grafTipo').value;
  const lista=(window.GRAFICA||[]).filter(g=>(!tipo||g.tipo===tipo)&&(!termo||(g.nome+' '+g.meta).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().includes(termo)));
  $('grafTotal').textContent=lista.length+(lista.length===1?' arquivo':' arquivos');
  $('grafVazio').classList.toggle('oculto',lista.length>0);
  const icBaixar='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M6 10l6 6 6-6M4 21h16"/></svg>';
  $('grafGrade').innerHTML=lista.map(g=>'<article class="pub-card graf-card">'
    +(g.codigo
      ?'<div class="graf-midia graf-codigo" aria-hidden="true"><span>&lt;/&gt;</span><small>&lt;a href="…?utm_source=parceiro"&gt;<br>&lt;img src="banner.gif"&gt; &lt;/a&gt;</small></div>'
      :'<div class="graf-midia"><img class="graf-mini" data-mini="'+esc(g.miniatura)+'" data-mime="'+esc(g.mime==='image/gif'?'image/gif':'image/jpeg')+'" alt="Prévia de '+esc(g.nome)+'"></div>')
    +'<div class="graf-nome">'+esc(g.nome)+'</div>'
    +'<small class="graf-meta">'+esc(g.meta)+'</small>'
    +(g.codigo
      ?'<button type="button" class="graf-copiar">'+icBaixar+'<span>'+esc(g.botao)+'</span></button>'
      :'<button type="button" class="graf-baixar" data-arquivo="'+esc(g.arquivo)+'" data-mime="'+esc(g.mime)+'" data-nome="'+esc(g.arquivo.split('/').pop().replace(/\.b64$/,''))+'">'+icBaixar+'<span>'+esc(g.botao)+'</span></button>')
    +'</article>').join('');
  $('grafGrade').querySelectorAll('.graf-mini').forEach(img=>{
    pubBlobUrl(img.dataset.mini,img.dataset.mime).then(u=>{img.src=u}).catch(()=>{});
  });
  $('grafGrade').querySelectorAll('.graf-baixar').forEach(b=>b.addEventListener('click',async()=>{
    const rotulo=b.querySelector('span'),original=rotulo.textContent;
    b.disabled=true;rotulo.textContent='Preparando…';
    try{
      const url=await pubBlobUrl(b.dataset.arquivo,b.dataset.mime);
      const a=document.createElement('a');a.href=url;a.download=b.dataset.nome;a.click();
      rotulo.textContent=original;
    }catch(e){rotulo.textContent='Tentar de novo'}
    b.disabled=false;
  }));
  $('grafGrade').querySelectorAll('.graf-copiar').forEach(b=>b.addEventListener('click',async()=>{
    await pubCopiarTexto(window.GRAFICA_CODIGO||'');
    const rotulo=b.querySelector('span');rotulo.textContent='Código copiado!';
    setTimeout(()=>{rotulo.textContent='Copiar código'},1800);
  }));
}
$('grafBusca').addEventListener('input',renderGrafica);
$('grafTipo').addEventListener('change',renderGrafica);
$('grafLimpar').addEventListener('click',()=>{$('grafBusca').value='';renderGrafica();$('grafBusca').focus()});
renderGrafica();

window.__controlePronto=true;

/* Atualizações: histórico técnico completo dia a dia (dados em
   js/atualizacoes-controle.js), mesma versão da página pública. */
const atuNorm=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function renderAtualizacoes(){
  const d=window.ATUALIZACOES_CONTROLE;if(!d)return;
  $('atuVersao').textContent=d.versao;
  const sel=$('atuCategoria');
  if(sel.options.length<2)Object.entries(d.categorias).forEach(([k,v])=>{
    const o=document.createElement('option');o.value=k;o.textContent=v;sel.appendChild(o)});
  const termo=atuNorm($('atuBusca').value).trim(),cat=sel.value;
  $('atuLimpar').classList.toggle('oculto',!termo);
  let achou=0;
  $('atuTempo').innerHTML=d.dias.map(dia=>{
    const itens=dia.itens.filter(([c,t])=>(!cat||c===cat)&&(!termo||atuNorm(t+' '+d.categorias[c]+' '+dia.data+' '+dia.versao).includes(termo)));
    if(!itens.length)return '';
    achou+=itens.length;
    return '<article class="atu-dia"><div class="atu-cab"><h3>'+esc(dia.data)+'</h3>'
      +'<span class="atu-versao">'+esc(dia.versao)+(dia.atual?' · Atual':'')+'</span></div><ul>'
      +itens.map(([c,t])=>'<li><span class="atu-cat">'+esc(d.categorias[c])+'</span>'+esc(t)+'</li>').join('')
      +'</ul></article>';
  }).join('');
  $('atuVazio').classList.toggle('oculto',achou>0);
}
/* Estado: estado técnico atual completo (tetos, regras, validações,
   banco e estrutura), em aba própria a pedido do Leonardo. */
function renderEstado(){
  const d=window.ATUALIZACOES_CONTROLE;if(!d)return;
  /* Ordem alfabética (pt-BR, sem diferenciar acento/caixa) dos blocos
     e dos itens dentro de cada bloco, a pedido do Leonardo. */
  const alfa=(a,b)=>String(a).localeCompare(String(b),'pt-BR',{sensitivity:'base'});
  $('estChips').innerHTML=d.chips.map(c=>'<span class="atu-chip">'+esc(c)+'</span>').join('');
  $('atuEstado').innerHTML=[...d.estado].sort((a,b)=>alfa(a.titulo,b.titulo)).map(s=>'<div class="atu-bloco"><h4>'+esc(s.titulo)+'</h4>'
    +(s.pares?'<div class="atu-pares'+(s.compacto?' compacto':'')+'">'+[...s.pares].sort((a,b)=>alfa(a[0],b[0])).map(([k,v])=>'<div class="atu-par"><span class="atu-rotulo">'+esc(k)+'</span><span class="atu-valor">'+esc(v)+'</span></div>').join('')+'</div>'
             :[...(s.linhas||[])].sort(alfa).map(l=>'<p>'+esc(l)+'</p>').join(''))+'</div>').join('');
}
$('atuBusca').addEventListener('input',renderAtualizacoes);
$('atuCategoria').addEventListener('input',renderAtualizacoes);
$('atuLimpar').addEventListener('click',()=>{$('atuBusca').value='';renderAtualizacoes();$('atuBusca').focus()});
renderAtualizacoes();
renderEstado();
