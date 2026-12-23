/* Filtros da Biblioteca (jogo) e do Placar (jogo ou jogador) */
function normalizarFiltro(t){
  return String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
}
function correspondeFiltro(texto,termo){
  const q=normalizarFiltro(termo);
  return !q||normalizarFiltro(texto).includes(q);
}
function reiniciarCarrosselFiltro(secao){
  const car=secao&&secao.querySelector('.carrossel');
  if(!car)return;
  car.scrollLeft=0;
  /* avisa o hub para recalcular as setas (can-left/at-end) com os itens visíveis */
  try{car.dispatchEvent(new Event('scroll'))}catch(e){}
}
function mostrarResultadoFiltro(secao,msg,visiveis,termo){
  const wrap=secao&&secao.querySelector('.car-wrap');
  const semResultado=!!normalizarFiltro(termo)&&visiveis===0;
  if(wrap)wrap.hidden=semResultado;
  if(msg)msg.hidden=!semResultado;
  reiniciarCarrosselFiltro(secao);
}
function aplicarFiltroBiblioteca(){
  const input=$('filtroBiblioteca'),secao=$('biblioteca');
  if(!input||!secao)return 0;
  let visiveis=0;
  secao.querySelectorAll('.game-card').forEach(card=>{
    const titulo=card.querySelector('h3');
    const mostra=correspondeFiltro(titulo?titulo.textContent:'',input.value);
    card.hidden=!mostra;
    if(mostra)visiveis++;
  });
  mostrarResultadoFiltro(secao,$('filtroBibliotecaVazio'),visiveis,input.value);
  return visiveis;
}
function aplicarFiltroPlacar(){
  const input=$('filtroPlacar'),secao=$('placar'),scores=$('scores');
  if(!input||!secao||!scores)return 0;
  const termo=input.value;
  let visiveis=0;
  scores.querySelectorAll('.placar-item').forEach(item=>{
    const titulo=item.querySelector('h3');
    const jogoCasa=correspondeFiltro(titulo?titulo.textContent:'',termo);
    let linhasVisiveis=0;
    item.querySelectorAll('tbody tr').forEach(tr=>{
      const nome=tr.querySelector('[data-perfil-nome]');
      const jogador=nome?(nome.dataset.perfilNome||nome.textContent):tr.textContent;
      /* jogo casou: tabela inteira; senão, só as linhas do jogador
         (medalhas e posições originais ficam, a linha só some) */
      const mostra=jogoCasa||correspondeFiltro(jogador,termo);
      tr.hidden=!mostra;
      if(mostra)linhasVisiveis++;
    });
    item.hidden=linhasVisiveis===0;
    if(!item.hidden)visiveis++;
  });
  mostrarResultadoFiltro(secao,$('filtroPlacarVazio'),visiveis,termo);
  return visiveis;
}
function ligarFiltro(id,aplicar){
  const input=$(id);
  if(!input)return;
  const limpar=document.querySelector('[data-limpar-filtro="'+id+'"]');
  const atualizar=()=>{
    if(limpar)limpar.hidden=!input.value;
    aplicar();
  };
  input.addEventListener('input',atualizar);
  if(limpar)limpar.addEventListener('click',()=>{
    input.value='';
    atualizar();
    input.focus();
  });
  atualizar();
}
ligarFiltro('filtroBiblioteca',aplicarFiltroBiblioteca);
ligarFiltro('filtroPlacar',aplicarFiltroPlacar);
/* o placar é re-renderizado (renderScores): reaplica o filtro nas tabelas novas */
if($('scores')&&typeof MutationObserver!=='undefined'){
  new MutationObserver(()=>aplicarFiltroPlacar())
    .observe($('scores'),{childList:true});
}
