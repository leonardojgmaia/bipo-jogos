/* Dado — role os dados da guilda e monte a melhor mao */
let dadoPts=0,dadoRodada=1,dadoRolos=3,dadoOn=false,dadoPaused=false,dadoRolando=false;
let dados=[1,1,1],dadosTravados=[false,false,false];
const DADO_RODADAS=8;
const PIPS={1:[[50,50]],2:[[28,28],[72,72]],3:[[26,26],[50,50],[74,74]],
  4:[[28,28],[72,28],[28,72],[72,72]],5:[[26,26],[74,26],[50,50],[26,74],[74,74]],
  6:[[28,24],[72,24],[28,50],[72,50],[28,76],[72,76]]};
function dadoSvg(v){
  return '<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="4" y="4" width="92" height="92" rx="18" fill="#fff6dd" stroke="#b8860b" stroke-width="5"/>'+
    PIPS[v].map(p=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="10" fill="#3a2a6e"/>').join('')+'</svg>';
}
function dadoRender(){
  const box=$('dadoBox');
  box.innerHTML=dados.map((v,i)=>
    '<button type="button" class="dado-dado'+(dadosTravados[i]?' travado':'')+'" data-dado="'+i+'" aria-label="Dado '+(i+1)+': '+v+(dadosTravados[i]?', travado':'')+'">'+
    dadoSvg(v)+(dadosTravados[i]?'<span class="dado-cadeado"><svg class="ic" aria-hidden="true"><use href="#i-cadeado"/></svg></span>':'')+'</button>').join('');
  box.querySelectorAll('[data-dado]').forEach(b=>b.addEventListener('click',()=>{
    if(!dadoOn||dadoPaused||dadoRolando||dadoRolos>=3)return;
    const i=+b.dataset.dado;dadosTravados[i]=!dadosTravados[i];som.fx('clique');dadoRender();
  }));
  $('dadoPoints').textContent=dadoPts;
  $('dadoRound').textContent=dadoRodada+'/'+DADO_RODADAS;
  const todosTravados=dadosTravados.every(Boolean);
  const confirmar=dadoOn&&dadoRolos<3&&dadoRolos>0&&todosTravados;
  $('dadoBtn').disabled=!dadoOn||dadoPaused||dadoRolando||(dadoRolos<=0&&!confirmar);
  $('dadoBtn').textContent=confirmar?'Confirmar':dadoRolos>0?'Rolar ('+dadoRolos+')':'Sem rolagens';
}
function dadoMao(){
  const s=[...dados].sort((a,b)=>a-b),soma=dados.reduce((a,b)=>a+b,0);
  if(s[0]===s[2])return{nome:'Trinca!',pts:soma+50};
  if(s[1]===s[0]+1&&s[2]===s[1]+1)return{nome:'Sequência!',pts:soma+30};
  if(s[0]===s[1]||s[1]===s[2])return{nome:'Par!',pts:soma+15};
  return{nome:'Soma',pts:soma};
}
function dadoMsg(txt){$('dadoMsg').textContent=txt}
function dadoFim(){
  dadoOn=false;dadoRender();
  const r=store.saveScore('dado',dadoPts);
  showEnd('Mesa encerrada!',dadoPts,r,()=>$('dadoStart').click(),
    'Os dados da guilda descansam até a próxima partida.','dado');
}
function dadoPontuar(){
  const mao=dadoMao();
  dadoPts+=mao.pts;
  som.fx(mao.pts>=50?'perfeito':'par');
  dadoMsg(mao.nome+' +'+mao.pts+' pontos');
  dadoRender();
  setTimeout(()=>{
    if(!dadoOn)return;
    if(dadoRodada>=DADO_RODADAS){dadoFim();return}
    dadoRodada++;dadoRolos=3;dadosTravados=[false,false,false];
    dadoMsg('Rodada '+dadoRodada+': role os dados!');
    dadoRender();
  },1400);
}
function rolar(){
  if(dadoPaused||dadoRolando||dadoRolos<=0)return;
  /* 3 dados fixados: Confirmar pula as re-rolagens e fecha a rodada */
  if(dadoOn&&dadoRolos<3&&dadosTravados.every(Boolean)){dadoRolos=0;dadoPontuar();return}
  dadoRolando=true;dadoRolos--;som.fx('virar');
  let voltas=0;
  const iv=setInterval(()=>{
    dados=dados.map((v,i)=>dadosTravados[i]?v:1+Math.floor(Math.random()*6));
    dadoRender();
    if(++voltas>=8){
      clearInterval(iv);dadoRolando=false;som.fx('pedra');
      if(dadoRolos<=0)dadoPontuar();
      else{dadoMsg('Toque num dado para travar, ou role de novo.');dadoRender()}
    }
  },90);
}
function startDado(){
  dadoPts=0;dadoRodada=1;dadoRolos=3;dadoOn=true;dadoPaused=false;dadoRolando=false;
  dados=[1,1,1];dadosTravados=[false,false,false];
  $('dadoOverlay').classList.add('hide');
  dadoMsg('Rodada 1: role os dados!');
  dadoRender();
}
dadoRender();
$('dadoStart').addEventListener('click',startDado);

$('dadoBtn').addEventListener('click',rolar);
