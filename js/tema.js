/* Dia e noite: tema salvo, muda hub, jogos e sons */
window.temaDia=localStorage.getItem('bipo-tema')==='dia';
function aplicarTema(){
  document.body.classList.toggle('dia',window.temaDia);
  $('temaUse').setAttribute('href',window.temaDia?'#i-lua':'#i-sol');
  $('temaTxt').textContent=window.temaDia?'Noite':'Dia';
  document.querySelectorAll('use[href^="#sc-"]').forEach(u=>{const base=u.getAttribute('href').replace(/-dia$/,'');if(base!=='#sc-guilda')u.setAttribute('href',base+(window.temaDia?'-dia':''))});
}
$('temaBtn').onclick=()=>{window.temaDia=!window.temaDia;localStorage.setItem('bipo-tema',window.temaDia?'dia':'noite');aplicarTema();som.fx('clique')};
aplicarTema();
