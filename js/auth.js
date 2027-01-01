/* Cadastro e login do jogador.
   Deslogado: aventureiro "Visitante" (ranking registrado nesse nome),
   com Cadastre-se/Entrar abaixo e o alerta. Logado: nome do usuário como
   texto; Perfil e Sair só logado — o botão Perfil mostra o nome do
   jogador (sem nome separado): no desktop no topo, no mobile ao lado
   do Sair. Sessão em localStorage
   (nome/e-mail, sem senha). */
(function(){
  /* Desktop: nome do aventureiro + Cadastre-se/Entrar sobem para o topo,
     antes dos botões superiores, e Perfil/Sair ficam no topo.
     Mobile: nome e Cadastre-se/Entrar continuam abaixo, e Perfil/Sair
     vão para o lado do nome. Os mesmos elementos são movidos (sem duplicar). */
  const playerRow=document.querySelector('.player-row');
  const playerLinha=document.querySelector('.player-linha');
  const hero=document.querySelector('.hero');
  const topo=document.querySelector('header .top-actions');
  const nav=document.querySelector('header nav');
  const perfilBtn=$('perfilBtn'),sairBtn=$('sairBtn'),adminBtn=$('adminBtn');
  /* Sobre/Apoie/Agradecimentos: no desktop moram na nav, ao lado do
     Em breve e no mesmo estilo dele; no mobile continuam botões
     redondos amarelos no topo, como sempre. */
  const botoesNav=[$('infoBtn'),$('apoieBtn'),$('agradBtn')];
  const desktop=window.matchMedia('(min-width:641px)');
  function posicionarAventureiro(){
    if(desktop.matches){
      if(playerRow.parentElement!==topo.parentElement)topo.parentElement.insertBefore(playerRow,topo);
      if(perfilBtn.parentElement!==topo){
        topo.insertBefore(perfilBtn,adminBtn);
        topo.insertBefore(sairBtn,adminBtn);
      }
      botoesNav.forEach(b=>{if(b.parentElement!==nav)nav.appendChild(b)});
    }else{
      if(playerRow.parentElement!==hero)hero.insertBefore(playerRow,$('visitanteAviso'));
      if(perfilBtn.parentElement!==playerLinha){
        playerLinha.appendChild(perfilBtn);
        playerLinha.appendChild(sairBtn);
      }
      botoesNav.forEach(b=>{if(b.parentElement!==topo)topo.insertBefore(b,adminBtn)});
    }
  }
  posicionarAventureiro();
  if(desktop.addEventListener)desktop.addEventListener('change',posicionarAventureiro);
  else if(desktop.addListener)desktop.addListener(posicionarAventureiro);
  const cadastro=$('cadastroModal'),entrar=$('entrarModal'),editar=$('editarModal');
  /* carrossel de avatar igual ao /controle (js/avatares.js): setas
     alternam classe/sexo, sem título embaixo, recorte circular.
     Editar começa no avatar salvo da sessão; Cadastre-se, no padrão. */
  function renderizarAvataresJogo(){
    document.querySelectorAll('[data-avatar-carrossel-jogo]').forEach(c=>{
      const id=Avatares.obter(c.dataset.avatarId)?c.dataset.avatarId:Avatares.padrao;
      c.dataset.avatarId=id;
      c.querySelector('[data-avatar-img]').innerHTML=Avatares.svg(id,document.body.classList.contains('dia'));
    });
  }
  window.renderizarAvataresJogo=renderizarAvataresJogo;
  function reiniciarAvatarJogo(modal,avatarId){
    const c=modal.querySelector('[data-avatar-carrossel-jogo]');
    if(c){c.dataset.avatarId=Avatares.obter(avatarId)?avatarId:Avatares.padrao;renderizarAvataresJogo()}
  }
  function avatarEscolhido(modal){
    const c=modal.querySelector('[data-avatar-carrossel-jogo]');
    const id=c&&c.dataset.avatarId;
    return Avatares.obter(id)?id:Avatares.padrao;
  }
  document.querySelectorAll('[data-avatar-carrossel-jogo]').forEach(c=>{
    c.querySelectorAll('[data-avatar-dir]').forEach(b=>b.addEventListener('click',()=>{
      const id=c.dataset.avatarId||Avatares.padrao;
      c.dataset.avatarId=Number(b.dataset.avatarDir)>0?Avatares.proximo(id):Avatares.anterior(id);
      renderizarAvataresJogo();
    }));
  });
  renderizarAvataresJogo();
  /* botão nome no topo (logado) mostra o avatar salvo, dia/noite */
  function atualizarAvatarTopo(){
    const el=$('perfilBtnAvatar');if(!el)return;
    const s=sessaoJogador();
    const av=s&&typeof avatarDoJogador==='function'?avatarDoJogador(s.nome):(s&&s.avatar);
    const id=Avatares.obter(av)?av:Avatares.padrao;
    el.innerHTML=Avatares.svg(id,document.body.classList.contains('dia'));
  }
  window.atualizarAvatarTopo=atualizarAvatarTopo;
  function abrir(modal){
    modal.querySelectorAll('input[type="text"][id$="Senha"],input[type="text"][id$="Senha2"],input[type="text"][id$="SenhaAtual"]').forEach(i=>{i.type='password'});
    modal.querySelectorAll('[data-olho]').forEach(o=>{o.classList.remove('exibindo');o.setAttribute('aria-pressed','false');o.setAttribute('aria-label','Mostrar senha')});
    document.body.classList.add('modal-aberto');
    modal.showModal();
    const primeiro=modal.querySelector('input');if(primeiro)primeiro.focus();
  }
  function fechar(modal){modal.close()}
  [cadastro,entrar,editar].forEach(modal=>{
    modal.addEventListener('close',()=>{if(!document.querySelector('dialog[open]'))document.body.classList.remove('modal-aberto')});
    /* só o X fecha: Esc não fecha */
    modal.addEventListener('cancel',e=>e.preventDefault());
    modal.querySelector('[data-auth-fechar]').addEventListener('click',()=>fechar(modal));
  });
  /* busca o avatar salvo no banco e atualiza a sessão (sessão antiga
     sem avatar, ou avatar trocado no /controle depois do login) */
  async function recuperarAvatarBanco(){
    const s=sessaoJogador();if(!s||!s.email)return;
    try{
      const r=await fetch('/api/jogador',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({acao:'avatar',email:s.email})});
      const j=await r.json().catch(()=>({}));
      if(r.ok&&j.ok&&Avatares.obter(j.avatar)){
        if(window.registrarAvatarJogador)registrarAvatarJogador(s.nome,j.avatar);
        if(j.avatar!==s.avatar){
          localStorage.setItem('guilda-jogador-sessao',JSON.stringify({nome:s.nome,email:s.email,avatar:j.avatar}));
          aplicarEstado();
        }else atualizarAvatarTopo();
      }
    }catch(e){}
  }
  window.recuperarAvatarBanco=recuperarAvatarBanco;
  $('perfilEditarBtn').addEventListener('click',async ()=>{
    await recuperarAvatarBanco();
    const s=sessaoJogador();if(!s)return;
    $('editarNome').value=s.nome;$('editarEmail').value=s.email||'';
    $('editarErro').textContent='';
    ['editarSenhaAtual','editarSenha','editarSenha2'].forEach(id=>{
      const i=$(id);i.value='';i.type='password';
      const olho=document.querySelector('[data-olho="'+id+'"]');
      if(olho){olho.classList.remove('exibindo');olho.setAttribute('aria-pressed','false');olho.setAttribute('aria-label','Mostrar senha')}
    });
    reiniciarAvatarJogo(editar,s.avatar);
    abrir(editar);
  });
  $('cadastroBtn').addEventListener('click',()=>{reiniciarAvatarJogo(cadastro,Avatares.padrao);abrir(cadastro)});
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
    /* o botão Perfil mostra o nome real da sessão, mobile e desktop
       (atualiza ao logar e ao editar o nome, pois ambos passam por
       aplicarEstado) */
    $('perfilBtn').querySelector('.btn-nome').textContent=logado?nome:'';
    $('perfilBtn').setAttribute('aria-label',logado?'Perfil de '+nome:'Meu perfil');
    $('visitanteAviso').hidden=logado;
    atualizarAvatarTopo();
    /* reconhecimento nos rankings: o aventureiro atual passa a ser esse nome */
    store.player=nome;
    renderScores();
  }
  function reconhecer(nome,email,avatar){
    const limpo=String(nome||'').trim().slice(0,10);
    if(!limpo)return;
    /* avatar salvo no banco vem na resposta; sem ele, mantém o da sessão */
    const atual=sessaoJogador();
    const av=typeof avatar==='string'&&avatar?avatar:(atual&&atual.avatar)||'humano-homem';
    localStorage.setItem('guilda-jogador-sessao',JSON.stringify({nome:limpo,email:String(email||''),avatar:av}));
    if(window.registrarAvatarJogador)registrarAvatarJogador(limpo,av);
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
  recuperarAvatarBanco();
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
    const j=await enviar('cadastrar',{nome,email,senha,avatar:avatarEscolhido(cadastro)},erro,e.target.querySelector('.auth-enviar'));
    if(j){fechar(cadastro);reconhecer(j.nome,email,j.avatar)}
  });
  $('entrarForm').addEventListener('submit',async e=>{
    e.preventDefault();
    const email=$('entrarEmail').value.trim(),senha=$('entrarSenha').value,erro=$('entrarErro');
    if(!emailOk(email)){erro.textContent='Informe um e-mail válido.';return}
    if(!senha){erro.textContent='Informe sua senha.';return}
    const j=await enviar('entrar',{email,senha},erro,e.target.querySelector('.auth-enviar'));
    if(j){fechar(entrar);reconhecer(j.nome,email,j.avatar)}
  });
  $('editarForm').addEventListener('submit',async e=>{
    e.preventDefault();
    const s=sessaoJogador(),erro=$('editarErro');
    if(!s){erro.textContent='Entre na sua conta para editar.';return}
    const nome=$('editarNome').value.trim(),email=$('editarEmail').value.trim(),
      senhaAtual=$('editarSenhaAtual').value,senha=$('editarSenha').value,senha2=$('editarSenha2').value;
    if(!nome){erro.textContent='Informe seu nome de aventureiro.';return}
    if(nome.toLowerCase()==='visitante'){erro.textContent='"Visitante" é o nome de quem não está logado, escolha outro nome.';return}
    if(!emailOk(email)){erro.textContent='Informe um e-mail válido.';return}
    if(!senhaAtual){erro.textContent='Informe sua senha atual para salvar.';$('editarSenhaAtual').focus();return}
    if(senha&&senha.length<8){erro.textContent='A nova senha precisa de 8 ou mais caracteres.';return}
    if(senha!==senha2){erro.textContent='As senhas não conferem.';$('editarSenha2').focus();return}
    const j=await enviar('editar',{emailAtual:s.email,nome,email,senhaAtual,avatar:avatarEscolhido(editar),...(senha?{senha,senha2}:{})},
      erro,e.target.querySelector('.auth-enviar'));
    if(j){
      fechar(editar);
      reconhecer(j.nome,j.email||email,j.avatar);
      /* perfil (ainda aberto atrás) atualiza já com o nome novo */
      if($('perfilModal').open&&window.abrirPerfil)abrirPerfil(j.nome);
    }
  });
})();
