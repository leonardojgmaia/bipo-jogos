  // Formulário de contato: envia e-mail para o criador via FormSubmit (grátis, sem servidor)
  const contatoForm=document.getElementById('contatoForm');
  if(contatoForm)contatoForm.addEventListener('submit',async e=>{
    e.preventDefault();
    const status=document.getElementById('contatoStatus');
    const nome=document.getElementById('contatoNome').value.trim();
    const assunto=document.getElementById('contatoAssunto').value.trim();
    const mensagem=document.getElementById('contatoMensagem').value.trim();
    if(!nome||!assunto||!mensagem)return;
    status.textContent='Enviando...';
    const ctrl=new AbortController();setTimeout(()=>ctrl.abort(),15000);
    try{
      const r=await fetch('https://formsubmit.co/ajax/leonardojgmaia@gmail.com',{
        method:'POST',signal:ctrl.signal,headers:{'Content-Type':'application/json',Accept:'application/json'},
        body:JSON.stringify({name:nome,_subject:'Guilda de Jogos: '+assunto,message:mensagem})
      });
      if(!r.ok)throw new Error('falha');
      status.textContent='Mensagem enviada! Obrigado pelo contato.';
      contatoForm.reset();
    }catch(err){
      status.innerHTML='Não consegui enviar agora. Você pode escrever direto para <a href="mailto:leonardojgmaia@gmail.com">leonardojgmaia@gmail.com</a>.';
    }
  });
