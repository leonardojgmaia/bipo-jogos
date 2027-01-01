/* App instalável (PWA): registra o service worker e mostra o convite
   de instalar — faixa no mobile (Android com botão, iPhone com dica),
   botão "Instalar" na linha dos botões amarelos do desktop, entre Sair e Administrador. "Agora não" esconde a faixa só até
   o dia seguinte (24h) e, nesse meio-tempo, o link "Instalar a Guilda"
   continua acessível no rodapé. Some quando já está instalado/aberto
   como app e em tela cheia. */
(function(){
  if('serviceWorker' in navigator){
    var tinhaControle=!!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange',function(){
      if(!tinhaControle)return;
      try{if(sessionStorage.getItem('guilda-sw-recarregou'))return;
        sessionStorage.setItem('guilda-sw-recarregou','1')}catch(e){}
      location.reload();
    });
    navigator.serviceWorker.register('/sw.js').then(function(r){r.update()}).catch(function(){});
  }
  var instalado=window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  if(instalado)return;
  var CHAVE='guilda-pwa-dispensado';
  var dispensado=false;
  try{var t=+localStorage.getItem(CHAVE)||0;dispensado=Date.now()-t<24*3600*1000}catch(e){}
  /* iOS em qualquer navegador (Safari, Chrome/CriOS, Firefox/FxiOS — todos WebKit, Compartilhar funciona) e iPad com UA de Mac (toque). */
  var ehIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(/macintosh/i.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
  var prompt=null;
  function dispensar(el){try{localStorage.setItem(CHAVE,String(Date.now()))}catch(e){} dispensado=true;if(el)el.remove();botaoRodape()}
  function instalar(el){if(!prompt)return;prompt.prompt();prompt.userChoice.then(function(){prompt=null;if(el)el.remove();var f=document.querySelector('.pwa-faixa');if(f)f.remove();var r=document.querySelector('.pwa-rodape');if(r)r.remove()})}
  function faixa(ios){
    if(document.querySelector('.pwa-faixa'))return;
    var d=document.createElement('div');d.className='pwa-faixa'+(ios?' pwa-ios':'');
    d.innerHTML='<img src="favicon.svg" alt="" aria-hidden="true"><div class="pwa-txt"><strong>Instalar a Guilda</strong><span>'+(ios?'1. Toque em Compartilhar &rarr; 2. Adicionar à Tela de Início':'Jogue como app, direto da tela inicial')+'</span></div>'+(ios?'':'<button type="button" class="pwa-instalar">Instalar</button>')+'<button type="button" class="pwa-agora">Agora não</button>';
    var header=document.querySelector('header');
    if(header&&header.parentNode)header.parentNode.insertBefore(d,header.nextSibling);else document.body.insertBefore(d,document.body.firstChild);
    d.querySelector('.pwa-agora').addEventListener('click',function(){dispensar(d)});
    var b=d.querySelector('.pwa-instalar');
    if(b)b.addEventListener('click',function(){instalar(d)});
  }
  function botaoDesktop(){
    var admin=document.getElementById('adminBtn');if(!admin||!admin.parentNode||document.querySelector('.pwa-btn'))return;
    var b=document.createElement('button');b.type='button';b.className='pwa-btn';b.innerHTML='<svg class="ic" aria-hidden="true"><use href="#i-instalar"/></svg> <span class="btn-txt">Instalar</span>';
    b.addEventListener('click',function(){instalar(b)});
    admin.parentNode.insertBefore(b,admin);
  }
  /* Depois do "Agora não", instalar continua a um toque no rodapé. */
  function botaoRodape(){
    var rodape=document.querySelector('footer.rodape');
    if(!rodape||document.querySelector('.pwa-rodape'))return;
    if(!prompt&&!ehIOS)return;
    var b=document.createElement('button');b.type='button';b.className='pwa-rodape';b.textContent='Instalar a Guilda';
    b.addEventListener('click',function(){if(prompt)instalar(b);else faixa(true)});
    rodape.appendChild(b);
  }
  window.addEventListener('beforeinstallprompt',function(e){
    e.preventDefault();prompt=e;
    if(window.matchMedia('(max-width:640px)').matches){if(dispensado)botaoRodape();else faixa(false)}
    else botaoDesktop();
  });
  window.addEventListener('appinstalled',function(){var f=document.querySelector('.pwa-faixa');if(f)f.remove();var b=document.querySelector('.pwa-btn');if(b)b.remove();var r=document.querySelector('.pwa-rodape');if(r)r.remove()});
  if(ehIOS){if(dispensado)botaoRodape();else faixa(true)}
})();
