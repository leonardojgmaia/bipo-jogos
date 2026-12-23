/* Cadastro e login do jogador.
   Deslogado: aventureiro "Visitante" (ranking registrado nesse nome),
   com Cadastre-se/Entrar abaixo e o alerta. Logado: nome do usuário como
   texto, com o botão Sair ao lado do nome. Sessão em localStorage (nome/e-mail, sem senha). */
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
  /* olho de mostrar/ocultar senha (mesmo padrão do /controle) */
  document.querySelectorAll('[data-olho]').forEach(btn=>{
    btn.addEventListener('click',()=>{
      const i=$(btn.dataset.olho);
      i.type=i.type==='password'?'text':'password';
      btn.classList.toggle('exibindo',i.type==='text');
      btn.setAttribute('aria-pressed',i.type==='text');
      btn.setAttribute('aria-label',i.type==='password'?'Mostrar senha':'Ocultar senha');
    });
  });
  function aplicarEstado(){
    const s=sessaoJogador(),logado=!!s;
    const nome=logado?s.nome:'Visitante';
    $('playerNome').textContent=nome;
    $('cadastroBtn').hidden=logado;
    $('entrarBtn').hidden=logado;
    $('playerAcoes').hidden=logado;
    $('sairBtn').hidden=!logado;
    $('perfilBtn').hidden=!logado;
    $('perfilBtn').dataset.perfilNome=logado?nome:'';
    $('visitanteAviso').hidden=logado;
    /* reconhecimento nos rankings: o aventureiro atual passa a ser esse nome */
    store.player=nome;
    renderScores();
  }
  function reconhecer(nome,email){
    const limpo=String(nome||'').trim().slice(0,10);
    if(!limpo)return;
    localStorage.setItem('guilda-jogador-sessao',JSON.stringify({nome:limpo,email:String(email||'')}));
    aplicarEstado();
    /* recordes locais desse nome sobem para o placar global */
    const mine=store.scores()[limpo]||{};
    Object.entries(mine).forEach(([g,v])=>{if(v>0)enviarPlacar(limpo,g,v)});
  }
  $('sairBtn').addEventListener('click',()=>{
    localStorage.removeItem('guilda-jogador-sessao');
    aplicarEstado();
  });
  aplicarEstado();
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
    if(nome.toLowerCase()==='visitante'){erro.textContent='"Visitante" é o nome de quem não está logado, escolha outro nome.';return}
    if(!emailOk(email)){erro.textContent='Informe um e-mail válido.';return}
    if(senha.length<8){erro.textContent='A senha precisa de 8 ou mais caracteres.';return}
    if(senha!==senha2){erro.textContent='As senhas não conferem.';return}
    const j=await enviar('cadastrar',{nome,email,senha},erro,e.target.querySelector('.auth-enviar'));
    if(j){fechar(cadastro);reconhecer(j.nome,email)}
  });
  $('entrarForm').addEventListener('submit',async e=>{
    e.preventDefault();
    const email=$('entrarEmail').value.trim(),senha=$('entrarSenha').value,erro=$('entrarErro');
    if(!emailOk(email)){erro.textContent='Informe um e-mail válido.';return}
    if(!senha){erro.textContent='Informe sua senha.';return}
    const j=await enviar('entrar',{email,senha},erro,e.target.querySelector('.auth-enviar'));
    if(j){fechar(entrar);reconhecer(j.nome,email)}
  });
})();
