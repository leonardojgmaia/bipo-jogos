/* Menções especiais e selo de apoiador — dados compartilhados entre
   o perfil (js/perfil.js) e os Agradecimentos (js/agradecimentos.js),
   sem duplicar. Quem apoiou com dinheiro entra em APOIADORES com o
   rótulo do selo (Apoiador/Apoiadora); quem tem menção especial
   entra em MENCOES com o texto dela. */
(function(){
  const APOIADORES={'Fabi Maia':'Apoiadora'};
  const MENCOES={
    'Fabi Maia':'Esposa do criador e apoiadora da Guilda, pelo apoio de sempre — dentro e fora do jogo. Obrigado por acreditar nas missões!',
    'Gianluca':'Os recordes dele quebravam o ranking e inspiraram os novos limites dos jogos. Obrigado por jogar tão bem que a Guilda precisou se reinventar!'
  };
  const tagRotulo=rotulo=>'<span class="tag-apoiador"><svg aria-hidden="true"><use href="#i-apoiador"/></svg><span class="tag-apoiador-txt">'+esc(rotulo)+'</span></span>';
  const tagApoiador=nome=>APOIADORES[nome]?tagRotulo(APOIADORES[nome]):'';
  window.GuildaMencoes={APOIADORES,MENCOES,tagApoiador,tagRotulo};
})();
