/* Agradecimentos — seção depois do Apoie com o nome de todos os
   jogadores do placar (fonte do porteiro /api/placar, sem o
   Visitante; jogador novo entra sozinho). Nome dourado tem menção
   especial: clicar abre o modal com avatar e o texto dela. Quem
   apoiou com dinheiro ganha a tag de apoiador (moeda com coração)
   ao lado do nome — pra incluir alguém, basta entrar em APOIADORES
   (e em MENCOES, se também tiver menção especial). */
(function(){
  const APOIADORES={'Fabi Maia':'Apoiadora'};
  const MENCOES={
    'Fabi Maia':'Menção especial: esposa do criador e apoiadora da Guilda, pelo apoio de sempre — dentro e fora do jogo. Obrigado por acreditar nas missões!',
    'Gianluca':'Menção especial: os recordes dele quebravam o ranking e inspiraram os novos limites dos jogos. Obrigado por jogar tão bem que a Guilda precisou se reinventar!'
  };
  const lista=$('agradNomes'),modal=$('mencaoModal');
  if(!lista||!modal)return;
  let mencaoAtual='';
  const tagApoiador=nome=>APOIADORES[nome]
    ?'<span class="tag-apoiador"><svg aria-hidden="true"><use href="#i-apoiador"/></svg><span class="tag-apoiador-txt">'+esc(APOIADORES[nome])+'</span></span>':'';
  function render(nomes){
    const ordenados=[...new Set(nomes.filter(n=>n&&n!=='Visitante'))]
      .sort((a,b)=>a.localeCompare(b,'pt-BR',{sensitivity:'base'}));
    lista.innerHTML=ordenados.map(nome=>MENCOES[nome]
      ?'<li class="agrad-mencao-li"><button type="button" class="agrad-mencao" data-mencao-nome="'+esc(nome)+'" aria-label="Menção especial de '+esc(nome)+'">'+esc(nome)+'</button>'+tagApoiador(nome)+'</li>'
      :'<li>'+esc(nome)+tagApoiador(nome)+'</li>').join('');
  }
  /* primeira pintura com o que já houver (placar global/local);
     depois a fonte do porteiro confirma e traz jogador novo */
  const iniciais=new Set(Object.keys(MENCOES));
  [store.scores(),placarGlobal||{}].forEach(src=>Object.keys(src).forEach(n=>iniciais.add(n)));
  render([...iniciais]);
  fetch('/api/placar').then(r=>r.ok?r.json():null).then(rows=>{
    if(!Array.isArray(rows))return;
    const nomes=new Set(Object.keys(MENCOES));
    rows.forEach(x=>{nomes.add(x.player);
      if(x.avatar&&window.registrarAvatarJogador)registrarAvatarJogador(x.player,x.avatar)});
    render([...nomes]);
  }).catch(()=>{});
  function renderizarAvatarMencao(){
    const el=$('mencaoAvatar');if(!el||typeof Avatares==='undefined')return;
    const av=(typeof avatarDoJogador==='function')?avatarDoJogador(mencaoAtual):Avatares.padrao;
    el.innerHTML=Avatares.svg(Avatares.obter(av)?av:Avatares.padrao,document.body.classList.contains('dia'));
  }
  window.atualizarAvatarMencao=renderizarAvatarMencao;
  function abrirMencao(nome){
    if(!MENCOES[nome])return;
    mencaoAtual=nome;renderizarAvatarMencao();
    $('mencaoNome').textContent=nome;
    $('mencaoTag').innerHTML=tagApoiador(nome);
    $('mencaoTexto').textContent=MENCOES[nome];
    document.body.classList.add('modal-aberto');
    if(!modal.open)modal.showModal();
  }
  lista.addEventListener('click',e=>{
    const b=e.target.closest('[data-mencao-nome]');
    if(b)abrirMencao(b.dataset.mencaoNome);
  });
  $('mencaoFechar').addEventListener('click',()=>modal.close());
  $('mencaoFechar').addEventListener('pointerdown',e=>{e.stopPropagation()});
  modal.addEventListener('cancel',e=>e.preventDefault());
  modal.addEventListener('close',()=>{if(!document.querySelector('dialog[open]'))document.body.classList.remove('modal-aberto')});
})();
