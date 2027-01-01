/* Agradecimentos — seção depois do Apoie, lista FECHADA nos 20
   primeiros (AGRADECIMENTOS em js/mencoes.js, ordem do Leonardo):
   ninguém mais entra, mesmo pontuando depois. Todo nome é clicável
   e abre o perfil normal já com a menção aberta, todos os nomes
   dourados. Quem apoiou com dinheiro ganha o selo de apoiador ao
   lado do nome. O /api/placar só confirma o avatar salvo de cada
   um dos 20; não acrescenta nome nenhum. */
(function(){
  const GM=window.GuildaMencoes||{APOIADORES:{},MENCOES:{},AGRADECIMENTOS:[],tagApoiador:()=>''};
  const FIXOS=GM.AGRADECIMENTOS||[];
  const lista=$('agradNomes');
  if(!lista)return;
  let nomesAtuais=[];
  function avatar(nome){
    if(typeof Avatares==='undefined')return '';
    const id=(typeof avatarDoJogador==='function'&&Avatares.obter(avatarDoJogador(nome)))
      ?avatarDoJogador(nome):Avatares.padrao;
    return '<span class="agrad-avatar" aria-hidden="true">'
      +Avatares.svg(id,document.body.classList.contains('dia'))+'</span>';
  }
  function render(nomes){
    nomesAtuais=[...new Set(nomes.filter(n=>FIXOS.includes(n)))]
      .sort((a,b)=>a.localeCompare(b,'pt-BR',{sensitivity:'base'}));
    lista.innerHTML=nomesAtuais.map(nome=>'<li>'
      +'<button type="button" class="agrad-nome" data-mencao-nome="'+esc(nome)
      +'" aria-label="Menção de '+esc(nome)+'">'+avatar(nome)
      +'<span>'+esc(nome)+'</span></button>'+GM.tagApoiador(nome)+'</li>').join('');
  }
  /* avatares mudam com o tema dia/noite */
  window.atualizarAgradecimentos=()=>render(nomesAtuais);
  render(FIXOS);
  (window.placarLinhas||fetch('/api/placar').then(r=>r.ok?r.json():null)).then(rows=>{
    if(!Array.isArray(rows))return;
    rows.forEach(x=>{
      if(x.avatar&&window.registrarAvatarJogador)registrarAvatarJogador(x.player,x.avatar)});
    render(FIXOS);
  }).catch(()=>{});
  lista.addEventListener('click',e=>{
    const b=e.target.closest('[data-mencao-nome]');
    if(b&&window.abrirPerfil)abrirPerfil(b.dataset.mencaoNome,true);
  });
})();
