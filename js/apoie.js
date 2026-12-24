/* Apoie a Guilda — seção #apoie depois do Sobre o criador (o botão
   coração do topo rola até ela); aqui fica só o copiar da chave Pix. */
(function(){
  const copiar=$('apoieCopiar');
  if(!copiar)return;
  const chave=$('apoieChave').textContent.trim();
  copiar.addEventListener('click',async ()=>{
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
