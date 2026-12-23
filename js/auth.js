/* Cadastro e login do jogador: ao entrar, preenche o aventureiro e
   aciona o mesmo fluxo do botão Salvar (nome salvo + rankings). */
(function(){
  const cadastro=$('cadastroModal'),entrar=$('entrarModal');
  function abrir(modal){
    document.body.classList.add('modal-aberto');
    modal.showModal();
    const primeiro=modal.querySelector('input');if(primeiro)primeiro.focus();
  }
  function fechar(modal){modal.close()}
  [cadastro,entrar].forEach(modal=>{
    modal.addEventListener('close',()=>document.body.classList.remove('modal-aberto'));
    /* só o X fecha: Esc não fecha */
    modal.addEventListener('cancel',e=>e.preventDefault());
    modal.querySelector('[data-auth-fechar]').addEventListener('click',()=>fechar(modal));
  });
  $('cadastroBtn').addEventListener('click',()=>abrir(cadastro));
  $('entrarBtn').addEventListener('click',()=>abrir(entrar));
  function reconhecer(nome){
    $('player').value=String(nome||'').trim().slice(0,10);
    $('savePlayer').click();
  }
  async function enviar(acao,dados,erroEl,botao){
    erroEl.textContent='';botao.disabled=true;
    try{
      const r=await fetch('/api/jogador',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({acao,...dados})});
      const j=await r.json().catch(()=>({}));
      if(!r.ok||!j.ok){erroEl.textContent=j.erro||'Não consegui agora, tente de novo.';return null}
      return j;
    }catch(e){erroEl.textContent='Sem conexão com a guilda, tente de novo.';return null}
    finally{botao.disabled=false}
  }
  const emailOk=v=>/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v);
  $('cadastroForm').addEventListener('submit',async e=>{
    e.preventDefault();
    const nome=$('cadastroNome').value.trim(),email=$('cadastroEmail').value.trim(),
      senha=$('cadastroSenha').value,senha2=$('cadastroSenha2').value,erro=$('cadastroErro');
    if(!nome){erro.textContent='Informe seu nome de aventureiro.';return}
    if(!emailOk(email)){erro.textContent='Informe um e-mail válido.';return}
    if(senha.length<8){erro.textContent='A senha precisa de 8 ou mais caracteres.';return}
    if(senha!==senha2){erro.textContent='As senhas não conferem.';return}
    const j=await enviar('cadastrar',{nome,email,senha},erro,e.target.querySelector('.auth-enviar'));
    if(j){fechar(cadastro);reconhecer(j.nome)}
  });
  $('entrarForm').addEventListener('submit',async e=>{
    e.preventDefault();
    const email=$('entrarEmail').value.trim(),senha=$('entrarSenha').value,erro=$('entrarErro');
    if(!emailOk(email)){erro.textContent='Informe um e-mail válido.';return}
    if(!senha){erro.textContent='Informe sua senha.';return}
    const j=await enviar('entrar',{email,senha},erro,e.target.querySelector('.auth-enviar'));
    if(j){fechar(entrar);reconhecer(j.nome)}
  });
})();
