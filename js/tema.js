/* Dia e noite: tema salvo, muda hub, jogos e sons */
window.temaDia=localStorage.getItem('bipo-tema')==='dia';
function redesenharJogos(){try{drawSnake()}catch(e){}try{drawArch()}catch(e){}try{drawTower(performance.now())}catch(e){}try{drawHose(performance.now())}catch(e){}try{drawDungeon()}catch(e){}try{drawBoat(performance.now())}catch(e){}try{drawForge(performance.now())}catch(e){}try{drawKite(performance.now())}catch(e){}try{drawBol(performance.now())}catch(e){}try{drawPes(performance.now())}catch(e){}try{drawTir(performance.now())}catch(e){}try{drawBal(performance.now())}catch(e){}try{drawFog(performance.now())}catch(e){}try{drawFar(performance.now())}catch(e){}try{drawCir(performance.now())}catch(e){}try{drawPon(performance.now())}catch(e){}try{drawMoi(performance.now())}catch(e){}try{drawNat(performance.now())}catch(e){}try{drawVul(performance.now())}catch(e){}try{drawTes(performance.now())}catch(e){}try{drawCol(performance.now())}catch(e){}try{drawGel(performance.now())}catch(e){}try{drawCmt(performance.now())}catch(e){}try{drawDes(performance.now())}catch(e){}try{drawSin(performance.now())}catch(e){}try{drawFgs(performance.now())}catch(e){}try{drawTrm(performance.now())}catch(e){}}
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
