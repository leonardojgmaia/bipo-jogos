/* Moinho — empurre as pás para girar e mantenha a velocidade na
   faixa verde para moer sacos de trigo em 60 segundos; o vento ajuda e atrapalha. */
const moiCv=$('moiCanvas'),moiCtx=moiCv.getContext('2d');
const MOI_CX=160,MOI_CY=148,MOI_TEMPO=60;
let moiPts=0,moiSacos=0,moiTempo=MOI_TEMPO,moiOn=false,moiPaused=false,moiGen=0,moiLast=0;
let moiAng=0.4,moiVel=0,moiProgresso=0,moiVento=0,moiVentoT=0,moiFx=[],moiMsg='',moiMsgT=0;
let moiArrastando=false,moiUltAng=null,moiUltT=0,moiGraos=[];
/* faixa verde do medidor: começa 2.2-4.4 e se move a cada saco moído,
   deslizando suave até a nova posição (alvo) */
let moiFaixaMin=2.2,moiFaixaMax=4.4,moiAlvoMin=2.2,moiAlvoMax=4.4,moiFaixaDir=1;
function moiMoverFaixa(){
  const largura=Math.max(1.4,2.2-moiSacos*0.08);
  moiFaixaDir*=-1;
  let centro=(moiAlvoMin+moiAlvoMax)/2+moiFaixaDir*(0.5+Math.random()*0.4);
  centro=Math.max(1.0+largura/2,Math.min(7.0-largura/2,centro));
  /* se bateu no limite e quase não andou, inverte o sentido */
  if(Math.abs(centro-(moiAlvoMin+moiAlvoMax)/2)<0.35){
    moiFaixaDir*=-1;
    centro=(moiAlvoMin+moiAlvoMax)/2+moiFaixaDir*(0.5+Math.random()*0.4);
    centro=Math.max(1.0+largura/2,Math.min(7.0-largura/2,centro));
  }
  moiAlvoMin=centro-largura/2;moiAlvoMax=centro+largura/2;
}
function moiHud(){$('moiPoints').textContent=moiPts;$('moiSacos').textContent=moiSacos;
  $('moiTempo').textContent=Math.max(0,Math.ceil(moiTempo))}
function moiNaFaixa(){return moiVel>=moiFaixaMin&&moiVel<=moiFaixaMax}
function drawMoi(t){
  const dia=window.temaDia,now=t||0,c=moiCtx;
  const g=c.createLinearGradient(0,0,0,403);
  if(dia){g.addColorStop(0,'#ffe9b8');g.addColorStop(.6,'#fdf3d0');g.addColorStop(1,'#f7e3b0')}
  else{g.addColorStop(0,'#3d2a5e');g.addColorStop(.65,'#4a3566');g.addColorStop(1,'#2b1d3a')}
  c.fillStyle=g;c.fillRect(0,0,320,403);
  if(dia){c.fillStyle='#ffe066';c.beginPath();c.arc(46,44,22,0,7);c.fill();
    c.strokeStyle='#f5c542';c.lineWidth=4;c.lineCap='round';
    for(let i=0;i<8;i++){const a=i*Math.PI/4+now/4000;
      c.beginPath();c.moveTo(46+Math.cos(a)*30,44+Math.sin(a)*30);
      c.lineTo(46+Math.cos(a)*40,44+Math.sin(a)*40);c.stroke()}
  }else{c.fillStyle='#fff3c4';
    for(let i=0;i<26;i++){c.beginPath();c.arc((i*67)%320,(i*37)%150,1.7,0,7);c.fill()}
    c.beginPath();c.arc(282,42,15,0,7);c.fill();
    c.fillStyle='#3d2a5e';c.beginPath();c.arc(290,37,12,0,7);c.fill()}
  /* rajadas de vento atravessando a cena, na força atual */
  c.strokeStyle=dia?'rgba(138,109,31,.55)':'rgba(255,243,196,.55)';
  c.lineWidth=3;c.lineCap='round';
  const ventoPx=moiVento*26;
  for(let i=0;i<4;i++){const y=52+i*44;
    const off=((now/9)*(1+Math.abs(moiVento))+(i*97))%420-50;
    const x=moiVento>=0?off:320-off;
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+26+ventoPx,y-8,x+52+ventoPx,y);c.stroke()}
  /* campo de trigo */
  c.fillStyle=dia?'#d9b84a':'#4a3566';
  c.beginPath();c.moveTo(0,318);c.quadraticCurveTo(90,292,180,308);
  c.quadraticCurveTo(260,320,320,306);c.lineTo(320,403);c.lineTo(0,403);c.closePath();c.fill();
  for(let i=0;i<26;i++){const x=8+i*12.4,alt=26+((i*13)%18);
    const bal=Math.sin(now/420+i)*3+moiVento*4;
    c.strokeStyle=dia?'#8a6d1f':'#f5c542';c.lineWidth=2.6;
    c.beginPath();c.moveTo(x,392);c.quadraticCurveTo(x+bal,392-alt*.6,x+bal*1.6,392-alt);c.stroke();
    c.fillStyle=dia?'#f5c542':'#ffe066';
    c.beginPath();c.ellipse(x+bal*1.6,388-alt,4,9,bal/22,0,7);c.fill()}
  /* torre do moinho */
  const tremor=moiVel>6.2?Math.sin(now/24)*1.6:0;
  c.save();c.translate(tremor,0);
  c.fillStyle=dia?'#fff6dd':'#e8dcc3';
  c.beginPath();c.moveTo(126,330);c.lineTo(140,168);c.lineTo(180,168);c.lineTo(194,330);c.closePath();c.fill();
  c.fillStyle=dia?'#e2543e':'#7b2ff7';
  c.beginPath();c.moveTo(136,196);c.lineTo(184,196);c.lineTo(188,222);c.lineTo(132,222);c.closePath();c.fill();
  c.fillStyle='#5a3a14';
  c.beginPath();c.moveTo(148,330);c.lineTo(148,292);c.quadraticCurveTo(160,278,172,292);
  c.lineTo(172,330);c.closePath();c.fill();
  c.fillStyle='#ffe066';c.beginPath();c.arc(166,310,3,0,7);c.fill();
  c.fillStyle=dia?'#8a5a2b':'#3a2a08';c.fillRect(150,238,20,24);
  c.fillStyle='#ffe9a8';c.fillRect(154,242,12,16);
  /* pás girando */
  for(let i=0;i<4;i++){const a=moiAng+i*Math.PI/2;
    c.save();c.translate(MOI_CX,MOI_CY);c.rotate(a);
    c.fillStyle='#8a5a2b';c.fillRect(-4,-118,8,118);
    c.fillStyle=dia?'#ffffff':'#fff6dd';
    c.beginPath();c.moveTo(4,-116);c.lineTo(40,-104);c.lineTo(38,-52);c.lineTo(4,-58);c.closePath();c.fill();
    c.strokeStyle=dia?'#d9b84a':'#c9a86a';c.lineWidth=2;
    c.beginPath();c.moveTo(4,-96);c.lineTo(39,-88);c.moveTo(4,-76);c.lineTo(38,-70);c.stroke();
    c.restore()}
  c.fillStyle='#f5c542';c.beginPath();c.arc(MOI_CX,MOI_CY,13,0,7);c.fill();
  c.fillStyle=dia?'#8a6d1f':'#5a3a14';c.beginPath();c.arc(MOI_CX,MOI_CY,5.5,0,7);c.fill();
  c.restore();
  /* grãozinhos de farinha saindo quando está moendo */
  moiGraos.forEach(p=>{c.fillStyle=dia?'rgba(255,255,255,.95)':'rgba(255,243,196,.95)';
    c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.fill()});
  /* saco enchendo ao lado da porta */
  const dourado=(moiSacos+1)%5===0;
  c.fillStyle=dourado?'#f5c542':(dia?'#c9a86a':'#8a6d4a');
  c.beginPath();c.moveTo(216,344);c.quadraticCurveTo(206,306,228,298);
  c.quadraticCurveTo(252,306,244,344);c.closePath();c.fill();
  c.strokeStyle=dia?'#8a6d1f':'#5a3a14';c.lineWidth=3;
  c.beginPath();c.moveTo(218,306);c.quadraticCurveTo(230,314,242,306);c.stroke();
  c.fillStyle='rgba(255,255,255,.9)';
  const nivel=moiProgresso*26;
  if(nivel>1){c.beginPath();c.ellipse(230,340-nivel/2,15,nivel/2+3,0,0,7);c.fill()}
  if(dourado){c.fillStyle=dia?'#8a5a00':'#ffe066';c.font='900 13px Cinzel,Georgia,serif';
    c.textAlign='center';c.fillText('DOURADO',230,366)}
  /* medidor de velocidade com a faixa verde */
  const gx=44,gw=232,gy=376;
  c.fillStyle=dia?'rgba(58,42,8,.28)':'rgba(255,243,196,.28)';
  c.beginPath();c.roundRect(gx,gy,gw,13,6);c.fill();
  c.fillStyle='#57a64b';
  c.beginPath();c.roundRect(gx+gw*moiFaixaMin/8,gy,gw*(moiFaixaMax-moiFaixaMin)/8,13,6);c.fill();
  const vx=gx+gw*Math.max(0,Math.min(8,moiVel))/8;
  c.fillStyle=moiNaFaixa()?'#2e7d46':(dia?'#3a2a08':'#fff3c4');
  c.beginPath();c.arc(vx,gy+6.5,10,0,7);c.fill();
  c.strokeStyle=dia?'#fff6dd':'#3a2a08';c.lineWidth=2.5;c.stroke();
  moiFx.forEach(f=>{const age=(performance.now()-f.at)/900;
    if(age<1){c.fillStyle=f.cor||(dia?'#8a5a00':'#ffe066');
      c.font='900 19px Cinzel,Georgia,serif';c.textAlign='center';
      c.fillText(f.txt,f.x,f.y-age*36)}});
  moiFx=moiFx.filter(f=>performance.now()-f.at<900);
  if(moiOn&&moiMsgT>0&&moiMsg){c.fillStyle=dia?'#3a2a08':'#fff3c4';
    c.font='900 16px Cinzel,Georgia,serif';c.textAlign='center';c.fillText(moiMsg,160,26)}
}
function moiFim(){
  moiOn=false;moiArrastando=false;
  const r=store.saveScore('moinho',moiPts);
  showEnd('Trigo moído!',moiPts,r,()=>$('moiStart').click(),
    'Você moeu '+moiSacos+(moiSacos===1?' saco':' sacos')+' de trigo!','moinho');
  drawMoi(performance.now());
}
function moiLoop(t,gen){
  if(!moiOn||moiPaused||gen!==moiGen)return;
  const dt=Math.min(0.05,(t-moiLast)/1000||0.016);moiLast=t;
  if(moiMsgT>0)moiMsgT-=dt;
  moiTempo-=dt;
  if(moiTempo<=0){moiTempo=0;moiHud();moiFim();return}
  /* vento muda de força e direção de tempos em tempos */
  moiVentoT-=dt;
  if(moiVentoT<=0){moiVentoT=3.4+Math.random()*2.2;
    moiVento=(Math.random()*2-0.72);
    if(moiVento>0.55){moiMsg='Rajada a favor!';moiMsgT=1.3}
    else if(moiVento<-0.28){moiMsg='Vento contrário!';moiMsgT=1.3}}
  /* física: vento empurra, atrito segura */
  moiVel+=moiVento*dt*0.85;
  moiVel-=moiVel*dt*0.34;
  moiVel=Math.max(-1.6,Math.min(8.4,moiVel));
  moiAng+=moiVel*dt;
  /* faixa desliza suave até a nova posição */
  const desl=Math.min(1,dt*2.4);
  moiFaixaMin+=(moiAlvoMin-moiFaixaMin)*desl;
  moiFaixaMax+=(moiAlvoMax-moiFaixaMax)*desl;
  if(moiNaFaixa()){
    moiProgresso+=dt/3.4;
    if(Math.random()<dt*22)moiGraos.push({x:196+Math.random()*16,y:300+Math.random()*10,
      vx:14+Math.random()*22,vy:8+Math.random()*16,r:1.6+Math.random()*2.2});
    if(moiProgresso>=1){
      moiProgresso=0;moiSacos++;
      const dourado=moiSacos%5===0,ganho=dourado?100:50;
      moiPts+=ganho;
      som.fx(dourado?'perfeito':'gema');
      moiFx.push({at:performance.now(),txt:(dourado?'Dourado +100':'+50'),x:230,y:286});
      moiMoverFaixa();moiMsg='A faixa mudou!';moiMsgT=1.4;
      moiHud();
    }
  }else if(moiVel>6.2&&moiMsgT<=0){moiMsg='Rápido demais!';moiMsgT=0.9}
  moiGraos.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=26*dt});
  moiGraos=moiGraos.filter(p=>p.y<352);
  moiHud();
  drawMoi(t);
  requestAnimationFrame(tt=>moiLoop(tt,gen));
}
function startMoi(){
  moiPts=0;moiSacos=0;moiTempo=MOI_TEMPO;moiOn=true;moiPaused=false;
  moiAng=0.4;moiVel=0;moiProgresso=0;moiVento=0.3;moiVentoT=2.6;
  moiFx=[];moiGraos=[];moiArrastando=false;moiUltAng=null;
  moiFaixaMin=moiAlvoMin=2.2;moiFaixaMax=moiAlvoMax=4.4;moiFaixaDir=1;
  moiMsg='Empurre as pás!';moiMsgT=2.2;
  $('moiOverlay').classList.add('hide');
  moiHud();moiLast=performance.now();
  const gen=++moiGen;
  requestAnimationFrame(t=>moiLoop(t,gen));
}
moiHud();drawMoi(0);
$('moiStart').addEventListener('click',startMoi);
/* empurrar as pás ao redor do eixo gira o moinho (sentido horário moe) */
function moiAnguloDoToque(e){
  const r=moiCv.getBoundingClientRect();
  const x=(e.clientX-r.left)*320/r.width,y=(e.clientY-r.top)*403/r.height;
  if(Math.hypot(x-MOI_CX,y-MOI_CY)<34)return null; /* perto do eixo o ângulo pula */
  return Math.atan2(y-MOI_CY,x-MOI_CX);
}
moiCv.addEventListener('pointerdown',e=>{e.preventDefault();
  if(!moiOn||moiPaused)return;
  moiArrastando=true;moiUltAng=moiAnguloDoToque(e);moiUltT=performance.now();
  try{moiCv.setPointerCapture(e.pointerId)}catch(err){}});
moiCv.addEventListener('pointermove',e=>{
  if(!moiArrastando||!moiOn||moiPaused)return;
  const a=moiAnguloDoToque(e),agora=performance.now();
  if(a===null||moiUltAng===null){moiUltAng=a;moiUltT=agora;return}
  let d=a-moiUltAng;
  while(d>Math.PI)d-=Math.PI*2;
  while(d<-Math.PI)d+=Math.PI*2;
  moiUltAng=a;
  const dt=Math.max(16,agora-moiUltT)/1000;moiUltT=agora;
  if(Math.abs(d)>0.001){
    moiAng+=d;
    const velToque=Math.max(-2,Math.min(6.4,d/dt));
    moiVel=moiVel*0.72+velToque*0.28;
  }});
function moiSoltar(){moiArrastando=false;moiUltAng=null}
moiCv.addEventListener('pointerup',moiSoltar);
moiCv.addEventListener('pointercancel',moiSoltar);
addEventListener('keydown',e=>{
  if(!moiOn||moiPaused)return;
  if(e.code==='ArrowRight'||e.code==='Space'){e.preventDefault();moiVel=Math.min(8.4,moiVel+0.55)}
  if(e.code==='ArrowLeft'){e.preventDefault();moiVel=Math.max(-1.6,moiVel-0.55)}});
