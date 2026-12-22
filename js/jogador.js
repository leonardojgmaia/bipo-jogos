/* Login do jogador: modal, cadastro (perfil Jogador) e tela do jogador */
(function(){
  const TOKEN='guilda-jogador-token';
  const sessao=()=>{try{return JSON.parse(localStorage.getItem(TOKEN)||'null')}catch{return null}};
  const modal=$('loginModal');
  function atualizarBotao(){
    const s=sessao();
    $('contaDeslogado').classList.toggle('oculto',!!s);
    $('contaLogado').classList.toggle('oculto',!s);
    if(s)$('contaNomeTopo').textContent=s.nome;
  }
  function mostrar(qual){
    $('loginVistaEntrar').classList.toggle('oculto',qual!=='entrar');
    $('loginVistaCadastrar').classList.toggle('oculto',qual!=='cadastrar');
    $('loginVistaConta').classList.toggle('oculto',qual!=='conta');
    $('loginTitulo').textContent=qual==='cadastrar'?'Cadastrar aventureiro':qual==='conta'?'Minha conta':'Entrar na guilda';
    if(qual!=='conta')$('perfilVoltar').classList.add('oculto');
  }
  async function api(corpo,token){
    const r=await fetch('/api/jogador',{method:corpo?'POST':'GET',
      headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},
      body:corpo?JSON.stringify(corpo):undefined});
    const d=await r.json().catch(()=>({}));
    if(!r.ok)throw new Error(d.erro||'algo deu errado, tenta de novo');
    return d;
  }
  function entrarNaConta(d){
    localStorage.setItem(TOKEN,JSON.stringify({token:d.token,nome:d.nome,email:d.email}));
    store.player=d.nome;$('player').value=d.nome;renderScores();atualizarBotao();
  }
  function rankingDoJogador(nome){
    const local=store.scores(),all={};
    [local,placarGlobal||{}].forEach(src=>Object.entries(src).forEach(([n,g])=>{
      all[n]=all[n]||{};Object.entries(g).forEach(([k,v])=>all[n][k]=Math.max(all[n][k]||0,v));}));
    const nomes={'cobrinha-neon':'Draquinho','memoria-cosmica':'Runas','acerte-o-alvo':'Arqueira','pega-a-estrela':'Estrela','mangueira':'Mangueira','torres':'Torres','masmorra':'Masmorra','barco':'Barco','mago':'Mago','forja':'Forja','pipa':'Pipa','dado':'Dado','boliche':'Boliche','pesca':'Pesca','tirolesa':'Tirolesa','balao':'Balão','foguete':'Foguete','farol':'Farol'};
    const geral=Object.entries(all).map(([n,g])=>[n,Object.values(g).reduce((a,b)=>a+b,0)])
      .sort((a,b)=>b[1]-a[1]);
    const pos=geral.findIndex(([n])=>n===nome);
    const meu=all[nome]||{};
    const linhas=Object.keys(nomes).map(k=>{
      const rec=Math.max(0,...Object.values(all).map(g=>g[k]||0));
      const lider=Object.entries(all).find(([,g])=>(g[k]||0)===rec&&rec>0);
      const posJogo=Object.entries(all).filter(([,g])=>(g[k]||0)>(meu[k]||0)).length+1;
      return {jogo:nomes[k],meu:meu[k]||0,rec,lider:lider?lider[0]:'—',pos:posJogo};
    }).sort((a,b)=>b.meu-a.meu);
    return {posicao:pos>=0?pos+1:null,total:geral.length,
      pontos:pos>=0?geral[pos][1]:0,lider:geral[0]||null,linhas};
  }
  async function abrirConta(nomeAlvo){
    const s=sessao();
    const nome=nomeAlvo||(s&&s.nome);
    if(!nome){mostrar('entrar');return}
    const proprio=!!s&&s.nome===nome;
    mostrar('conta');
    $('loginTitulo').textContent=proprio?'Minha conta':'Perfil do aventureiro';
    $('perfilVoltar').classList.remove('oculto');
    $('contaSenha').classList.toggle('oculto',!proprio);
    $('contaSairLinha').classList.toggle('oculto',!proprio);
    $('contaColRecorde').textContent=proprio?'Seu recorde':'Recorde dele';
    $('contaColVoce').classList.toggle('oculto',proprio);
    $('contaNome').textContent=nome;
    $('contaEmail').textContent=proprio?s.email:'Jogador da Guilda';
    const nivel=r=>r>=8000?'Lenda da Guilda':r>=4000?'Mestre Aventureiro':r>=2000?'Cavaleiro':r>=800?'Escudeiro':'Aventureiro';
    const r=rankingDoJogador(nome);
    $('contaNivel').textContent=nivel(r.pontos);
    if(proprio){
      $('contaResumo').innerHTML=r.posicao
        ?'Você está em <strong>'+r.posicao+'º</strong> de '+r.total+' jogadores, com <strong>'+r.pontos+' pts</strong> no placar geral.'
          +(r.lider&&r.lider[0]!==nome?' O líder é <strong>'+esc(r.lider[0])+'</strong>, com '+r.lider[1]+' pts — faltam '+(r.lider[1]-r.pontos)+' pts.':' Você é o líder da guilda!')
        :'Ainda sem pontos no placar. Bora jogar, aventureiro!';
    }else{
      const meuNome=(s&&s.nome)||store.player;
      const eu=rankingDoJogador(meuNome);
      const dif=r.pontos-eu.pontos;
      $('contaResumo').innerHTML=(r.posicao?'<strong>'+esc(nome)+'</strong> está em <strong>'+r.posicao+'º</strong> de '+r.total+', com <strong>'+r.pontos+' pts</strong>. ':'')
        +'Você ('+esc(meuNome)+') tem <strong>'+eu.pontos+' pts</strong>'
        +(eu.posicao?', em '+eu.posicao+'º':'')
        +(dif>0?' — faltam <strong>'+dif+' pts</strong> para alcançar '+esc(nome)+'.':dif<0?' — você está <strong>'+(-dif)+' pts</strong> na frente!':' — vocês estão empatados!');
      const meus={};eu.linhas.forEach(l=>meus[l.jogo]=l.meu);
      r.linhas.forEach(l=>l.seu=meus[l.jogo]||0);
    }
    $('contaJogos').innerHTML=r.linhas.map(l=>
      proprio?'<tr><td>'+esc(l.jogo)+'</td><td>'+l.meu+' pts</td><td>'+l.pos+'º</td><td>'+esc(l.lider)+' · '+l.rec+' pts</td></tr>':'<tr><td>'+esc(l.jogo)+'</td><td>'+l.meu+' pts</td><td>'+(l.seu||0)+' pts</td><td>'+l.pos+'º</td><td>'+esc(l.lider)+' · '+l.rec+' pts</td></tr>').join('');
  }
  $('btnEntrar').addEventListener('click',()=>{modal.showModal();mostrar('entrar')});
  $('btnCadastrar').addEventListener('click',()=>{modal.showModal();mostrar('cadastrar')});
  $('btnPerfil').addEventListener('click',()=>{modal.showModal();abrirConta()});
  $('btnSairTopo').addEventListener('click',()=>{
    localStorage.removeItem(TOKEN);atualizarBotao();});
  $('loginFechar').addEventListener('click',()=>modal.close());
  $('perfilVoltar').addEventListener('click',()=>modal.close());
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-perfil-nome]');
    if(b){modal.showModal();abrirConta(b.dataset.perfilNome)}
  });
  $('irCadastrar').addEventListener('click',()=>mostrar('cadastrar'));
  $('irEntrar').addEventListener('click',()=>mostrar('entrar'));
  $('formEntrar').addEventListener('submit',async e=>{
    e.preventDefault();const st=$('entrarStatus');st.textContent='Entrando...';
    try{const d=await api({acao:'entrar',email:$('entrarEmail').value,senha:$('entrarSenha').value});
      entrarNaConta(d);st.textContent='';abrirConta();
    }catch(err){st.textContent=err.message}
  });
  $('formCadastrar').addEventListener('submit',async e=>{
    e.preventDefault();const st=$('cadastrarStatus');st.textContent='Cadastrando...';
    try{await api({acao:'cadastrar',nome:$('cadNome').value,email:$('cadEmail').value,senha:$('cadSenha').value});
      const d=await api({acao:'entrar',email:$('cadEmail').value,senha:$('cadSenha').value});
      entrarNaConta(d);st.textContent='';abrirConta();
    }catch(err){st.textContent=err.message}
  });
  $('formSenha').addEventListener('submit',async e=>{
    e.preventDefault();const st=$('senhaStatus');st.textContent='Trocando...';
    try{await api({acao:'trocar_senha',senhaAtual:$('senhaAtual').value,senhaNova:$('senhaNova').value},sessao().token);
      st.textContent='Senha trocada!';e.target.reset();
    }catch(err){st.textContent=err.message}
  });
  $('contaSair').addEventListener('click',()=>{
    localStorage.removeItem(TOKEN);atualizarBotao();mostrar('entrar');});
  atualizarBotao();
})();
