  // Formulário de contato: registra a mensagem no banco (Supabase, tabela mensagens)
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
      const r=await fetch(SB_URL+'/rest/v1/mensagens',{
        method:'POST',signal:ctrl.signal,
        headers:{apikey:SB_KEY,'Content-Type':'application/json',Prefer:'return=minimal'},
        body:JSON.stringify({nome,assunto,mensagem})
      });
      if(!r.ok)throw new Error('falha '+r.status);
      status.textContent='Mensagem registrada! Obrigado pelo contato.';
      contatoForm.reset();
    }catch(err){
      status.innerHTML='Não consegui registrar agora. Você pode escrever direto para <a href="mailto:leonardojgmaia@gmail.com">leonardojgmaia@gmail.com</a>.';
    }
  });
