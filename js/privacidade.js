/* Política de Privacidade: dia/noite no mesmo padrão do hub
   (mesma chave salva 'bipo-tema'), sem depender dos jogos. */
(function(){
  var dia=localStorage.getItem('bipo-tema')==='dia';
  function aplicar(){
    document.body.classList.toggle('dia',dia);
    document.getElementById('temaUse').setAttribute('href',dia?'#i-lua':'#i-sol');
    document.getElementById('temaTxt').textContent=dia?'Noite':'Dia';
  }
  document.getElementById('temaBtn').onclick=function(){
    dia=!dia;
    localStorage.setItem('bipo-tema',dia?'dia':'noite');
    aplicar();
  };
  aplicar();
})();
