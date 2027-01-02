/* Pausa ao sair do jogo: trocar de aba congela a partida e mostra Continuar/Recomecar */
const pausaDefs={
  cobrinha:{start:'snakeStart',tema:'cobrinha',rodando:()=>!!snakeTimer,
    pausar:()=>{clearInterval(snakeTimer);snakeTimer=null},
    continuar:()=>{snakeTimer=setInterval(stepSnake,160);
      (function fx(){drawSnake();if(snakeTimer)requestAnimationFrame(fx)})()}},
  memoria:{start:'memStart',tema:'memoria',rodando:()=>matched<icons.length,
    pausar:()=>{},continuar:()=>{}},
  alvo:{start:'archStart',tema:'alvo',rodando:()=>archPlaying,
    pausar:()=>{archGen++;cancelAnimationFrame(archAnim)},
    continuar:()=>{archLoop(++archGen)}},
  estrela:{start:'starStart',tema:'estrela',rodando:()=>!!starTimer,
    pausar:()=>{clearInterval(starTimer);starTimer=null},
    continuar:()=>{starTimer=setInterval(starTick,1000)}},
  mangueira:{start:'hoseStart',tema:'mangueira',rodando:()=>hoseOn&&!hosePaused,
    pausar:()=>{hosePaused=true},
    continuar:()=>{hosePaused=false;hoseLast=performance.now();
      const gen=hoseGen;requestAnimationFrame(t=>hoseLoop(t,gen))}},
  masmorra:{start:'dunStart',tema:'masmorra',rodando:()=>dunOn&&!dunPaused,
    pausar:()=>{dunPaused=true},
    continuar:()=>{dunPaused=false}},
  barco:{start:'boatStart',tema:'barco',rodando:()=>boatOn&&!boatPaused,
    pausar:()=>{boatPaused=true},
    continuar:()=>{boatPaused=false;boatLast=performance.now();
      const gen=boatGen;requestAnimationFrame(t=>boatLoop(t,gen))}},
  mago:{start:'magoStart',tema:'mago',rodando:()=>magoOn&&!magoPaused,
    pausar:()=>{magoPaused=true},
    continuar:()=>{magoPaused=false}},
  forja:{start:'forjaStart',tema:'forja',rodando:()=>forjaOn&&!forjaPaused,
    pausar:()=>{forjaPaused=true},
    continuar:()=>{forjaPaused=false;forjaLast=performance.now();
      const gen=forjaGen;requestAnimationFrame(t=>forjaLoop(t,gen))}},
  pipa:{start:'pipaStart',tema:'pipa',rodando:()=>pipaOn&&!pipaPaused,
    pausar:()=>{pipaPaused=true},
    continuar:()=>{pipaPaused=false;pipaLast=performance.now();
      const gen=pipaGen;requestAnimationFrame(t=>pipaLoop(t,gen))}},
  dado:{start:'dadoStart',tema:'dado',rodando:()=>dadoOn&&!dadoPaused,
    pausar:()=>{dadoPaused=true;dadoRender()},
    continuar:()=>{dadoPaused=false;dadoRender()}},
  boliche:{start:'bolStart',tema:'boliche',rodando:()=>bolOn&&!bolPaused,
    pausar:()=>{bolPaused=true},
    continuar:()=>{bolPaused=false;bolLast=performance.now();
      const gen=bolGen;requestAnimationFrame(t=>bolLoop(t,gen))}},
  pesca:{start:'pesStart',tema:'pesca',rodando:()=>pesOn&&!pesPaused,
    pausar:()=>{pesPaused=true},
    continuar:()=>{pesPaused=false;pesLast=performance.now();
      const gen=pesGen;requestAnimationFrame(t=>pesLoop(t,gen))}},
  tirolesa:{start:'tirStart',tema:'tirolesa',rodando:()=>tirOn&&!tirPaused,
    pausar:()=>{tirPaused=true;tirSegurando=false},
    continuar:()=>{tirPaused=false;tirLast=performance.now();
      const gen=tirGen;requestAnimationFrame(t=>tirLoop(t,gen))}},
  balao:{start:'balStart',tema:'balao',rodando:()=>balOn&&!balPaused,
    pausar:()=>{balPaused=true;balSegurando=false},
    continuar:()=>{balPaused=false;balLast=performance.now();
      const gen=balGen;requestAnimationFrame(t=>balLoop(t,gen))}},
  foguete:{start:'fogStart',tema:'foguete',rodando:()=>fogOn&&!fogPaused,
    pausar:()=>{fogPaused=true;fogAlvoX=null;fogAlvoY=null},
    continuar:()=>{fogPaused=false;fogLast=performance.now();
      const gen=fogGen;requestAnimationFrame(t=>fogLoop(t,gen))}},
  farol:{start:'farStart',tema:'farol',rodando:()=>farOn&&!farPaused,
    pausar:()=>{farPaused=true},
    continuar:()=>{farPaused=false;farLast=performance.now();
      const gen=farGen;requestAnimationFrame(t=>farLoop(t,gen))}},
  circo:{start:'cirStart',tema:'circo',rodando:()=>cirOn&&!cirPaused,
    pausar:()=>{cirPaused=true},
    continuar:()=>{cirPaused=false;cirLast=performance.now();
      const gen=cirGen;requestAnimationFrame(t=>cirLoop(t,gen))}},
  ponte:{start:'ponStart',tema:'ponte',rodando:()=>ponOn&&!ponPaused,
    pausar:()=>{ponPaused=true},
    continuar:()=>{ponPaused=false;ponLast=performance.now();
      const gen=ponGen;requestAnimationFrame(t=>ponLoop(t,gen))}},
  moinho:{start:'moiStart',tema:'moinho',rodando:()=>moiOn&&!moiPaused,
    pausar:()=>{moiPaused=true;moiArrastando=false},
    continuar:()=>{moiPaused=false;moiLast=performance.now();
      const gen=moiGen;requestAnimationFrame(t=>moiLoop(t,gen))}},
  natal:{start:'natStart',tema:'natal',rodando:()=>natOn&&!natPaused,
    pausar:()=>{natPaused=true},
    continuar:()=>{natPaused=false;natLast=performance.now();
      const gen=natGen;requestAnimationFrame(t=>natLoop(t,gen))}},
  vulcao:{start:'vulStart',tema:'vulcao',rodando:()=>vulOn&&!vulPaused,
    pausar:()=>{vulPaused=true},
    continuar:()=>{vulPaused=false;vulLast=performance.now();
      const gen=vulGen;requestAnimationFrame(t=>vulLoop(t,gen))}},
  tesouro:{start:'tesStart',tema:'tesouro',rodando:()=>tesOn&&!tesPaused,
    pausar:()=>{tesPaused=true},
    continuar:()=>{tesPaused=false;tesLast=performance.now();
      const gen=tesGen;requestAnimationFrame(t=>tesLoop(t,gen))}},
  colmeia:{start:'colStart',tema:'colmeia',rodando:()=>colOn&&!colPaused,
    pausar:()=>{colPaused=true;colMirando=false},
    continuar:()=>{colPaused=false;colLast=performance.now();
      const gen=colGen;requestAnimationFrame(t=>colLoop(t,gen))}},
  geleira:{start:'gelStart',tema:'geleira',rodando:()=>gelOn&&!gelPaused,
    pausar:()=>{gelPaused=true;gelToque=null},
    continuar:()=>{gelPaused=false;gelLast=performance.now();
      const gen=gelGen;requestAnimationFrame(t=>gelLoop(t,gen))}},
  cometa:{start:'cmtStart',tema:'cometa',rodando:()=>cmtOn&&!cmtPaused,
    pausar:()=>{cmtPaused=true;cmtToque=null},
    continuar:()=>{cmtPaused=false;cmtLast=performance.now();
      const gen=cmtGen;requestAnimationFrame(t=>cmtLoop(t,gen))}},
  deserto:{start:'desStart',tema:'deserto',rodando:()=>desOn&&!desPaused,
    pausar:()=>{desPaused=true;desSegurando=false},
    continuar:()=>{desPaused=false;desLast=performance.now();
      const gen=desGen;requestAnimationFrame(t=>desLoop(t,gen))}},
  sino:{start:'sinStart',tema:'sino',rodando:()=>sinOn&&!sinPaused,
    pausar:()=>{sinPaused=true},
    continuar:()=>{sinPaused=false;sinLast=performance.now();
      const gen=sinGen;requestAnimationFrame(t=>sinLoop(t,gen))}},
  fogos:{start:'fgsStart',tema:'fogos',rodando:()=>fgsOn&&!fgsPaused,
    pausar:()=>{fgsPaused=true},
    continuar:()=>{fgsPaused=false;fgsLast=performance.now();
      const gen=fgsGen;requestAnimationFrame(t=>fgsLoop(t,gen))}},
  trem:{start:'trmStart',tema:'trem',rodando:()=>trmOn&&!trmPaused,
    pausar:()=>{trmPaused=true},
    continuar:()=>{trmPaused=false;trmLast=performance.now();
      const gen=trmGen;requestAnimationFrame(t=>trmLoop(t,gen))}},
  jardim:{start:'jarStart',tema:'jardim',rodando:()=>jarOn&&!jarPaused,
    pausar:()=>{jarPaused=true},
    continuar:()=>{jarPaused=false;jarLast=performance.now();
      const gen=jarGen;requestAnimationFrame(t=>jarLoop(t,gen))}},
  torres:{start:'towerStart',tema:'torres',rodando:()=>towerOn&&!towerPaused,
    pausar:()=>{towerPaused=true},
    continuar:()=>{towerPaused=false;towerLast=performance.now();
      const gen=towerGen;requestAnimationFrame(t=>towerLoop(t,gen))}}
};
function overlayPausa(key){
  const stage=document.querySelector('[data-stage="'+key+'"]');
  let ov=stage.querySelector('.pause-overlay');
  if(!ov){
    ov=document.createElement('div');ov.className='pause-overlay';
    ov.innerHTML='<div class="pause-card"><h2>Pausado</h2>'+
      '<button type="button" class="pause-continuar"><svg class="ic" aria-hidden="true"><use href="#i-play-escuro"/></svg> Continuar</button>'+
      '<button type="button" class="ghost pause-recomecar"><svg class="ic" aria-hidden="true"><use href="#i-recomecar"/></svg> Recomeçar</button></div>';
    stage.appendChild(ov);
    ov.querySelector('.pause-continuar').onclick=()=>{
      ov.classList.remove('show');iconePausa(key,false);
      pausaDefs[key].continuar();som.tocarTema(pausaDefs[key].tema)};
    ov.querySelector('.pause-recomecar').onclick=()=>{
      ov.classList.remove('show');iconePausa(key,false);$(pausaDefs[key].start).click()};
  }
  return ov;
}
function iconePausa(key,pausado,rotulo){
  const btn=document.querySelector('[data-pause="'+key+'"]');
  const b=btn&&btn.querySelector('use');
  if(b)b.setAttribute('href',pausado?'#i-play':'#i-pause');
  if(btn){const txt=rotulo||(pausado?'Continuar':'Pausar');
    btn.title=txt;btn.setAttribute('aria-label',txt+' o jogo')}
}
document.querySelectorAll('[data-pause]').forEach(b=>{
  b.title='Começar';b.setAttribute('aria-label','Começar o jogo')});
function pausarJogo(key){
  const def=pausaDefs[key];if(!def||!def.rodando())return;
  const stage=document.querySelector('[data-stage="'+key+'"]');
  if(stage.querySelector('.end-overlay.show'))return;
  if(stage.querySelector('.start-overlay:not(.hide)'))return;
  def.pausar();som.pararTema();iconePausa(key,true);
  overlayPausa(key).classList.add('show');
}
const openGameBase=openGame;
openGame=function(key){
  const atual=document.querySelector('.panel.active');
  if(atual&&atual.dataset.panel!==key)pausarJogo(atual.dataset.panel);
  openGameBase(key);
};
document.querySelectorAll('[data-pause]').forEach(b=>b.onclick=()=>{
  const key=b.dataset.pause;
  const stage=document.querySelector('[data-stage="'+key+'"]');
  const ov=stage.querySelector('.pause-overlay.show');
  if(ov){ov.querySelector('.pause-continuar').click();return}
  if(stage.querySelector('.start-overlay:not(.hide)')||stage.querySelector('.end-overlay.show')||!pausaDefs[key].rodando()){
    const fim=stage.querySelector('.end-overlay.show .end-retry');
    if(fim)fim.click();else $(pausaDefs[key].start).click();
    iconePausa(key,false);return;
  }
  pausarJogo(key);
});
/* comecar pelo botao grande tambem vira pause; fim de partida volta pra play */
Object.entries(pausaDefs).forEach(([key,def])=>{
  $(def.start).addEventListener('click',()=>iconePausa(key,false));
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    const atual=document.querySelector('.panel.active');
    if(atual)pausarJogo(atual.dataset.panel);
  }
});
/* ESC no teclado pausa o jogo que estiver rodando (desktop). Com
   modal aberto (história/perfil/cadastro) ou digitando num campo,
   o ESC é deles. Em tela cheia nativa o navegador reserva o ESC
   pra sair dela e não entrega a tecla à página — por isso a saída
   da tela cheia também pausa (abaixo), cobrindo esse caminho. */
addEventListener('keydown',e=>{
  if(e.key!=='Escape'||e.repeat)return;
  if(document.body.classList.contains('historia-modal'))return;
  if(document.querySelector('dialog[open]'))return;
  if(e.target.closest?.('input,textarea,select'))return;
  const atual=document.querySelector('.panel.active');
  if(atual)pausarJogo(atual.dataset.panel);
});
let estavaEmTelaCheia=false;
document.addEventListener('fullscreenchange',()=>{
  if(document.fullscreenElement){estavaEmTelaCheia=true;return}
  if(!estavaEmTelaCheia)return;
  estavaEmTelaCheia=false;
  const atual=document.querySelector('.panel.active');
  if(atual)pausarJogo(atual.dataset.panel);
});
