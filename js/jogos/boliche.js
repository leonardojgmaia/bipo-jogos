/* Boliche — mire e derrube os pinos da guilda */
const bolCv=$('bolCanvas'),bolCx=bolCv.getContext('2d');
let bolPts=0,bolJogada=1,bolOn=false,bolPaused=false,bolGen=0,bolLast=0,bolFase='mira',bolMira=0,bolDir=1;
let bolaX=160,bolaY=350,bolaVX=0,bolPinos=[],bolMsg='',bolMsgT=0;
function bolResetPinos(){bolPinos=[];const rows=[[160,54],[141,76],[179,76],[122,98],[160,98],[198,98],[103,120],[141,120],[179,120],[217,120]];
  rows.forEach(p=>bolPinos.push({x:p[0],y:p[1],dePe:true,queda:0}))}
function bolHud(){$('bolPoints').textContent=bolPts;$('bolRound').textContent=bolJogada+'/5'}
function drawBol(t){
  const dia=window.temaDia,c=bolCx;
  c.fillStyle=dia?'#8a5a2b':'#4a2c14';c.fillRect(0,0,320,403);
  c.fillStyle=dia?'#d9a45c':'#9a6a34';
  c.beginPath();c.moveTo(48,403);c.lineTo(72,0);c.lineTo(248,0);c.lineTo(272,403);c.closePath();c.fill();
  c.strokeStyle='rgba(90,50,10,.35)';c.lineWidth=3;
  for(let i=0;i<5;i++){c.beginPath();c.moveTo(72+i*44,0);c.lineTo(48+i*56,403);c.stroke()}
  bolPinos.forEach(p=>{if(!p.dePe&&p.queda>1)return;
    c.save();c.translate(p.x,p.y);if(!p.dePe){c.translate((p.deslizeX||0)*p.queda,(p.deslizeY||0)*p.queda);c.rotate((p.dir||1)*p.queda*(p.giro||1.5))}
    c.fillStyle='rgba(0,0,0,.18)';c.beginPath();c.ellipse(0,15,10,3.5,0,0,7);c.fill();
    c.fillStyle='#fff6dd';c.strokeStyle='#c9a86a';c.lineWidth=1.5;
    c.beginPath();c.moveTo(-8,15);c.quadraticCurveTo(-11,2,-5,-4);c.quadraticCurveTo(-3,-8,-3,-12);
    c.quadraticCurveTo(-3,-17,0,-17);c.quadraticCurveTo(3,-17,3,-12);c.quadraticCurveTo(3,-8,5,-4);
    c.quadraticCurveTo(11,2,8,15);c.closePath();c.fill();c.stroke();
    c.fillStyle='#e2543e';c.fillRect(-4.5,-9,9,3);c.fillRect(-5,-4.5,10,3);
    c.fillStyle='rgba(255,255,255,.65)';c.beginPath();c.ellipse(-3.5,5,2.5,7,-.2,0,7);c.fill();
    c.restore()});
  if(bolFase==='mira'&&bolOn){
    c.strokeStyle='#ffd94d';c.lineWidth=3;c.setLineDash([8,8]);
    c.beginPath();c.moveTo(bolaX,340);c.lineTo(bolaX+bolMira*150,60);c.stroke();c.setLineDash([]);
  }
  c.fillStyle='#3a2a6e';c.beginPath();c.arc(bolaX,bolaY,17,0,7);c.fill();
  c.fillStyle='#7b2ff7';c.beginPath();c.arc(bolaX-5,bolaY-5,6,0,7);c.fill();
  c.fillStyle='#1d1140';[[4,-3],[10,3],[2,7]].forEach(h=>{c.beginPath();c.arc(bolaX+h[0],bolaY+h[1],3,0,7);c.fill()});
  if(bolMsg&&performance.now()<bolMsgT){
    c.fillStyle='rgba(29,17,64,.85)';c.beginPath();c.roundRect(60,170,200,44,14);c.fill();
    c.fillStyle='#ffd94d';c.font='bold 22px Georgia';c.textAlign='center';c.fillText(bolMsg,160,199);
  }
}
function bolLoop(t,gen){
  if(gen!==bolGen||!bolOn||bolPaused)return;
  const dt=Math.min(.05,(t-bolLast)/1000||0);bolLast=t;
  if(bolFase==='mira'){bolMira+=bolDir*dt*(1.6+bolJogada*.35);if(bolMira>1){bolMira=1;bolDir=-1}if(bolMira<-1){bolMira=-1;bolDir=1}}
  if(bolFase==='rolando'){
    bolaY-=dt*330;bolaX+=bolaVX*dt;
    bolPinos.forEach(p=>{if(p.dePe&&Math.hypot(p.x-bolaX,p.y-bolaY)<26)bolDerrubar(p,bolaVX>=0?1:-1)});
    if(bolaY<36&&bolFase==='rolando'){bolFase='fim';setTimeout(()=>{if(bolOn)bolPontuar()},900)}
  }
  bolPinos.forEach(p=>{if(!p.dePe&&p.queda<1)p.queda=Math.min(1,p.queda+dt*3)});
  drawBol(t);
  requestAnimationFrame(tt=>bolLoop(tt,gen));
}
function bolDerrubar(p,dir){
  if(!p.dePe)return;p.dePe=false;p.queda=0;p.dir=dir*(Math.random()<.25?-1:1);p.giro=1.1+Math.random()*1.6;p.deslizeX=(Math.random()-.5)*56;p.deslizeY=(Math.random()-.3)*30;som.fx('pedra');
  setTimeout(()=>{if(!bolOn)return;
    bolPinos.forEach(q=>{if(q.dePe&&q.y<=p.y+4&&Math.hypot(q.x-p.x,q.y-p.y)<46&&Math.random()<.55)
      bolDerrubar(q,q.x>=p.x?1:-1)});
  },120+Math.random()*160);
}
function bolPontuar(){
  const caidos=bolPinos.filter(p=>!p.dePe).length;
  let pts=caidos*10;if(caidos===10)pts+=50;
  bolPts+=pts;bolHud();
  bolMsg=caidos===10?'STRIKE! +'+pts:caidos+' pinos! +'+pts;bolMsgT=performance.now()+1500;
  som.fx(caidos===10?'perfeito':'par');
  setTimeout(()=>{if(!bolOn)return;
    if(bolJogada>=5){bolOn=false;const r=store.saveScore('boliche',bolPts);
      showEnd('Pista encerrada!',bolPts,r,()=>$('bolStart').click(),
      'Os pinos da guilda descansam até a próxima partida.','boliche');return}
    bolJogada++;bolResetPinos();bolaX=160;bolaY=350;bolFase='mira';bolMira=(Math.random()*2-1)*0.9;bolDir=Math.random()<.5?-1:1;bolHud();
  },1600);
}
function startBoliche(){
  bolPts=0;bolJogada=1;bolOn=true;bolPaused=false;bolFase='mira';bolMira=(Math.random()*2-1)*0.9;bolDir=Math.random()<.5?-1:1;
  bolaX=160;bolaY=350;bolResetPinos();bolHud();
  $('bolOverlay').classList.add('hide');
  bolGen++;bolLast=performance.now();const gen=bolGen;
  requestAnimationFrame(t=>bolLoop(t,gen));
}
bolResetPinos();drawBol(0);
$('bolStart').addEventListener('click',startBoliche);
bolCv.addEventListener('pointerdown',()=>{
  if(!bolOn||bolPaused||bolFase!=='mira')return;
  bolFase='rolando';bolaVX=bolMira*145;som.fx('virar');
});
