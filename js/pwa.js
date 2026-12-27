/* App instalável (PWA): registra o service worker e mostra o convite
   de instalar — faixa no mobile (Android com botão, iPhone com dica),
   botão na navegação no desktop. Dispensar guarda por 30 dias; some
   quando já está instalado/aberto como app e em tela cheia. */
(function(){
  if('serviceWorker' in navigator){navigator.serviceWorker.register('/sw.js').catch(function(){})}
  var instalado=window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  if(instalado)return;
  var CHAVE='guilda-pwa-dispensado';
  try{var t=+localStorage.getItem(CHAVE)||0;if(Date.now()-t<30*24*3600*1000)return}catch(e){}
  var ehIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)&&!/crios|fxios/i.test(navigator.userAgent);
  var prompt=null;
  function dispensar(el){try{localStorage.setItem(CHAVE,String(Date.now()))}catch(e){} if(el)el.remove()}
  function faixa(ios){
    if(document.querySelector('.pwa-faixa'))return;
    var d=document.createElement('div');d.className='pwa-faixa';
    d.innerHTML='<img src="favicon.svg" alt="" aria-hidden="true"><div class="pwa-txt"><strong>Instalar a Guilda</strong><span>'+(ios?'1. Toque em Compartilhar &rarr; 2. Adicionar à Tela de Início':'Jogue como app, direto da tela inicial')+'</span></div>'+(ios?'':'<button type="button" class="pwa-instalar">Instalar</button>')+'<button type="button" class="pwa-agora">Agora não</button>';
    var header=document.querySelector('header');
    if(header&&header.parentNode)header.parentNode.insertBefore(d,header.nextSibling);else document.body.insertBefore(d,document.body.firstChild);
    d.querySelector('.pwa-agora').addEventListener('click',function(){dispensar(d)});
    var b=d.querySelector('.pwa-instalar');
    if(b)b.addEventListener('click',function(){if(!prompt)return;prompt.prompt();prompt.userChoice.then(function(){prompt=null;d.remove()})});
  }
  function botaoDesktop(){
    var nav=document.querySelector('header nav');if(!nav||document.querySelector('.pwa-btn'))return;
    var b=document.createElement('button');b.type='button';b.className='pwa-btn';b.textContent='Instalar app';
    b.addEventListener('click',function(){if(!prompt)return;prompt.prompt();prompt.userChoice.then(function(){prompt=null;b.remove()})});
    nav.appendChild(b);
  }
  window.addEventListener('beforeinstallprompt',function(e){
    e.preventDefault();prompt=e;
    if(window.matchMedia('(max-width:640px)').matches)faixa(false);else botaoDesktop();
  });
  window.addEventListener('appinstalled',function(){var f=document.querySelector('.pwa-faixa');if(f)f.remove();var b=document.querySelector('.pwa-btn');if(b)b.remove()});
  if(ehIOS&&window.matchMedia('(max-width:640px)').matches)faixa(true);
})();
