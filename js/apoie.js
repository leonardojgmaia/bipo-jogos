/* Apoie a Guilda — botão coração no topo abre o modal com QR Code e
   chave Pix pra copiar. Modal no padrão dos demais: só o X fecha,
   fundo travado (body.modal-aberto), dia/noite pelo .auth-modal. */
(function(){
  const btn=$('apoieBtn'),modal=$('apoieModal');
  if(!btn||!modal)return;
  const chave=$('apoieChave').textContent.trim();
  btn.addEventListener('click',()=>{
    $('apoieOk').textContent='';
    document.body.classList.add('modal-aberto');
    modal.showModal();
  });
  modal.addEventListener('close',()=>{
    if(!document.querySelector('dialog[open]'))document.body.classList.remove('modal-aberto');
  });
  modal.addEventListener('cancel',e=>e.preventDefault());
  $('apoieFechar').addEventListener('click',()=>modal.close());
  $('apoieCopiar').addEventListener('click',async ()=>{
    let copiou=false;
    try{await navigator.clipboard.writeText(chave);copiou=true}catch(e){}
    if(!copiou){
      /* reserva pra navegador sem Clipboard API (http, iPhone antigo) */
      const ta=document.createElement('textarea');
      ta.value=chave;ta.style.position='fixed';ta.style.opacity='0';
      document.body.appendChild(ta);ta.select();
      try{copiou=document.execCommand('copy')}catch(e){}
      ta.remove();
    }
    $('apoieOk').textContent=copiou?'Chave copiada!':'Não consegui copiar: toque e segure na chave pra copiar.';
  });
})();
