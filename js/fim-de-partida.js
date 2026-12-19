/* Painel de fim de partida: resultado x recorde + tentar novamente */
function showEnd(title,points,result,retryFn,extra,stageKey){
  som.pararTema();som.fx(result&&result.isRecord?'recorde':'fim');
  const stage=document.querySelector('[data-stage="'+stageKey+'"]');
  let ov=stage.querySelector('.end-overlay');
  if(!ov){
    ov=$('endTemplate').content.firstElementChild.cloneNode(true);
    stage.appendChild(ov);
  }
  ov.querySelector('.end-title').textContent=title;
  ov.querySelector('.end-score').textContent=points+' pts';
  let msg;
  if(result.isRecord&&result.prev>0)msg='Novo recorde! Você superou os '+result.prev+' pts anteriores.';
  else if(result.isRecord)msg='Primeiro recorde registrado na guilda!';
  else if(points===result.best)msg='Você igualou seu recorde de '+result.best+' pts!';
  else msg='Seu recorde é '+result.best+' pts — faltaram '+(result.best-points)+' pts pra bater.';
  ov.querySelector('.end-compare').textContent=(extra?extra+' ':'')+msg;
  ov.querySelector('.end-retry').onclick=()=>{ov.classList.remove('show');retryFn()};
  ov.classList.add('show');
  if(typeof iconePausa==='function')iconePausa(stageKey,true);
}

