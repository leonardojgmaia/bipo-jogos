/* Dia e noite: tema salvo, muda hub, jogos e sons */
window.temaDia=localStorage.getItem('bipo-tema')==='dia';
/* Desempenho: redesenha só o canvas do jogo ativo (antes eram
   os 27 de uma vez a cada troca de tema e na abertura). Ao
   abrir outro jogo, openGame chama redesenharJogos de novo. */
const DESENHOS={cobrinha:()=>drawSnake(),alvo:()=>drawArch(),torres:()=>drawTower(performance.now()),mangueira:()=>drawHose(performance.now()),masmorra:()=>drawDungeon(),barco:()=>drawBoat(performance.now()),forja:()=>drawForge(performance.now()),pipa:()=>drawKite(performance.now()),boliche:()=>drawBol(performance.now()),pesca:()=>drawPes(performance.now()),tirolesa:()=>drawTir(performance.now()),balao:()=>drawBal(performance.now()),foguete:()=>drawFog(performance.now()),farol:()=>drawFar(performance.now()),circo:()=>drawCir(performance.now()),ponte:()=>drawPon(performance.now()),moinho:()=>drawMoi(performance.now()),natal:()=>drawNat(performance.now()),vulcao:()=>drawVul(performance.now()),tesouro:()=>drawTes(performance.now()),colmeia:()=>drawCol(performance.now()),geleira:()=>drawGel(performance.now()),cometa:()=>drawCmt(performance.now()),deserto:()=>drawDes(performance.now()),sino:()=>drawSin(performance.now()),fogos:()=>drawFgs(performance.now()),trem:()=>drawTrm(performance.now()),jardim:()=>drawJar(performance.now())};
function redesenharJogos(){const ativo=document.querySelector('.panel.active');const d=ativo&&DESENHOS[ativo.dataset.panel];if(d)try{d()}catch(e){}}
function aplicarTema(){
  document.body.classList.toggle('dia',window.temaDia);
  $('temaUse').setAttribute('href',window.temaDia?'#i-lua':'#i-sol');
  $('temaTxt').textContent=window.temaDia?'Noite':'Dia';
  document.querySelectorAll('use[href^="#sc-"]').forEach(u=>{const base=u.getAttribute('href').replace(/-dia$/,'');u.setAttribute('href',base+(window.temaDia?'-dia':''))});
  redesenharJogos();
  if(typeof renderScores==='function')renderScores();
  if(window.renderizarAvataresJogo)renderizarAvataresJogo();
  if(window.atualizarAvatarTopo)atualizarAvatarTopo();
  if(window.atualizarAvatarPerfil)atualizarAvatarPerfil();
  if(window.atualizarAgradecimentos)atualizarAgradecimentos();
}
$('temaBtn').onclick=()=>{window.temaDia=!window.temaDia;localStorage.setItem('bipo-tema',window.temaDia?'dia':'noite');aplicarTema();som.fx('clique')};
aplicarTema();
