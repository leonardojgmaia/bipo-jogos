/* Dia e noite: tema salvo, muda hub, jogos e sons */
window.temaDia=localStorage.getItem('bipo-tema')==='dia';
function aplicarTema(){
  document.body.classList.toggle('dia',window.temaDia);
  $('temaUse').setAttribute('href',window.temaDia?'#i-lua':'#i-sol');
  $('temaTxt').textContent=window.temaDia?'Noite':'Dia';
}
$('temaBtn').onclick=()=>{window.temaDia=!window.temaDia;localStorage.setItem('bipo-tema',window.temaDia?'dia':'noite');aplicarTema();som.fx('clique')};
aplicarTema();
