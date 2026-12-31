/* Fogos — extra de Ano Novo da guilda: da barcaça na praia,
   um toque lança o foguete mirando para onde tocou e o segundo
   toque explode. O anel de estrelas sorteado marca onde a
   explosão vale mais, e o vento empurra o foguete na subida.
   São 16 foguetes; explodir bem no centro do anel vale 125,
   então o máximo é 16×125 = 2000. No fim, a contagem
   regressiva da virada fecha com uma salva final. Anel e vento
   sorteados a cada foguete (nunca repete a partida anterior). */
const fgsCv=$('fgsCanvas'),fgsCtx=fgsCv.getContext('2d');
const FGS_TOTAL=16,FGS_CENTRO=125;
let fgsPts=0,fgsOn=false,fgsPaused=false,fgsGen=0,fgsLast=0;
let fgsRestam=FGS_TOTAL,fgsAnel=null,fgsVento=0;
let fgsFoguete=null,fgsParticulas=[],fgsFlutua=[],fgsSalva=[];
let fgsMsg='',fgsMsgT=0,fgsFim=false,fgsFimT=0,fgsContagem=0;
let fgsAssinatura='',fgsSorteio=[];
const FGS_CORES=['#ffe066','#ff8fab','#37c8d9','#9d5cff','#57d977',
  '#ff9f43','#f5c542'];
function fgsSortear(){
  for(let t=0;t<200;t++){
    const lista=[];
    for(let i=0;i<FGS_TOTAL;i++){
      lista.push({
        x:52+Math.random()*216,
        y:64+Math.random()*128,
        vento:Math.round((Math.random()*2-1)*34),
        cor:FGS_CORES[Math.floor(Math.random()*FGS_CORES.length)]});
    }
    const assinatura=lista.map(a=>
      Math.round(a.x)+','+Math.round(a.y)+','+a.vento).join(';');
    if(assinatura===fgsAssinatura)continue;
    fgsAssinatura=assinatura;return lista;
  }
}
function fgsHud(){
  $('fgsPoints').textContent=fgsPts;
  $('fgsRestam').textContent=fgsRestam;
  $('fgsVento').textContent=fgsVento===0?'0'
    :(fgsVento>0?'→ ':'← ')+Math.abs(fgsVento);
}
function fgsAviso(txt){fgsMsg=txt;fgsMsgT=2.6}
function fgsNovoAlvo(){
  const a=fgsSorteio[FGS_TOTAL-fgsRestam];
  fgsAnel={x:a.x,y:a.y,r:34,cor:a.cor};
  fgsVento=a.vento;fgsHud();
}
function fgsExplodir(x,y,cor,grande){
  const n=grande?70:44;
  for(let i=0;i<n;i++){
    const ang=(i/n)*Math.PI*2+Math.random()*0.25;
    const vel=(grande?90:65)+Math.random()*(grande?110:80);
    fgsParticulas.push({x:x,y:y,vx:Math.cos(ang)*vel,
      vy:Math.sin(ang)*vel,vida:.9+Math.random()*.8,
      r:1.6+Math.random()*2.4,cor:Math.random()<.3?'#fff6dd':cor});
  }
  som.init();
  if(som.ctx&&!som.muted){
    const t=som.ctx.currentTime;
    som.ruido(t,0.5,0.22,500);
    som.nota(98,t,0.45,'sine',0.22);
    som.ruido(t+0.12,0.4,0.08,2600);
  }
}
function fgsPontos(dist){
  if(dist<=11)return 125;
  if(dist<=21)return 100;
  if(dist<=34)return 75;
  if(dist<=56)return 40;
  if(dist<=82)return 15;
  return 0;
}
function fgsTerminar(){
  fgsOn=false;
  const r=store.saveScore('fogos',fgsPts);
  showEnd('Feliz Ano Novo!',fgsPts,r,()=>$('fgsStart').click(),
    fgsPts===2000
      ?'Os 16 foguetes bem no centro do anel: virada perfeita!'
      :'A salva final iluminou a praia e o ano novo da guilda começou!',
    'fogos');
}
function fgsLancar(alvoX){
  const origemX=160,origemY=338;
  const vx=Math.max(-95,Math.min(95,(alvoX-origemX)*0.55));
  fgsFoguete={x:origemX,y:origemY,vx:vx,vy:-335,cor:fgsAnel.cor,
    rastro:[]};
  som.init();
  if(som.ctx&&!som.muted)som.ruido(som.ctx.currentTime,0.45,0.07,1800);
  fgsAviso('Toque de novo para explodir no anel!');
}
function fgsDetonar(){
  const f=fgsFoguete;fgsFoguete=null;
  const dist=Math.hypot(f.x-fgsAnel.x,f.y-fgsAnel.y);
  const pts=fgsPontos(dist);
  fgsPts+=pts;fgsRestam--;
  fgsExplodir(f.x,f.y,f.cor,pts>=100);
  fgsFlutua.push({x:f.x,y:f.y-24,
    t:pts?('+'+pts+(pts===FGS_CENTRO?' centro!':'')):'Fora do anel',
    vida:1.25});
  if(pts>=100)som.fx('perfeito');
  fgsHud();
  if(fgsRestam<=0){
    fgsFim=true;fgsContagem=3.2;fgsFimT=5.4;
    fgsAviso('Contagem regressiva da virada...');
  }else{
    fgsNovoAlvo();
    fgsAviso(pts>=75?'Explosão linda! Mire o próximo anel.'
      :'Novo anel no céu: lance o próximo!');
  }
}
function fgsToque(e){
  if(!fgsOn||fgsPaused||fgsFim)return;
  const r=fgsCv.getBoundingClientRect();
  const x=(e.clientX-r.left)/r.width*320;
  if(fgsFoguete)fgsDetonar();else fgsLancar(x);
}
function drawFgs(t){
  const dia=window.temaDia,now=t||0,c=fgsCtx;
  const g=c.createLinearGradient(0,0,0,403);
  if(dia){g.addColorStop(0,'#7ec8f7');g.addColorStop(.62,'#cdeeff');
    g.addColorStop(.63,'#37b6d9');g.addColorStop(1,'#1b7f96')}
  else{g.addColorStop(0,'#070b26');g.addColorStop(.62,'#16204e');
    g.addColorStop(.63,'#123a5e');g.addColorStop(1,'#0a2440')}
  c.fillStyle=g;c.fillRect(0,0,320,403);
  if(dia){
    c.fillStyle='#ffe066';c.beginPath();c.arc(36,36,18,0,7);c.fill();
    c.strokeStyle='#f5c542';c.lineWidth=3.6;c.lineCap='round';
    for(let i=0;i<8;i++){const a=i*Math.PI/4+now/9000;
      c.beginPath();c.moveTo(36+Math.cos(a)*24,36+Math.sin(a)*24);
      c.lineTo(36+Math.cos(a)*31,36+Math.sin(a)*31);c.stroke()}
    c.fillStyle='rgba(255,255,255,.92)';
    [[246,40,34],[110,66,24]].forEach(n=>{
      c.beginPath();c.ellipse(n[0],n[1],n[2],9,0,0,7);c.fill()});
  }else{
    for(let i=0;i<80;i++){
      c.globalAlpha=.35+.65*Math.abs(Math.sin(now/1000+i*1.7));
      c.fillStyle='#fff3c4';
      c.beginPath();c.arc((i*53)%320,(i*71)%250,i%7===0?2:1.3,0,7);
      c.fill();
    }
    c.globalAlpha=1;
    c.beginPath();c.arc(288,38,15,0,7);c.fillStyle='#eef7ff';c.fill();
    c.fillStyle='#0a1030';c.beginPath();c.arc(295,33,12,0,7);c.fill();
  }
  /* castelo da guilda na colina, à esquerda */
  c.fillStyle=dia?'#57a64b':'#14332e';
  c.beginPath();c.moveTo(0,403);c.lineTo(0,300);
  c.quadraticCurveTo(52,268,96,296);c.lineTo(96,403);
  c.closePath();c.fill();
  c.fillStyle=dia?'#b8bcc4':'#5e5a72';
  c.fillRect(18,224,52,66);
  c.fillRect(10,196,18,94);c.fillRect(60,196,18,94);
  c.fillStyle='#7b2ff7';
  [[10,196],[60,196]].forEach(torre=>{
    c.beginPath();c.moveTo(torre[0]-3,torre[1]);
    c.lineTo(torre[0]+9,torre[1]-24);c.lineTo(torre[0]+21,torre[1]);
    c.closePath();c.fill()});
  c.beginPath();c.moveTo(14,226);c.lineTo(44,200);c.lineTo(74,226);
  c.closePath();c.fill();
  c.fillStyle=dia?'#8a5a2b':'#ffe9a8';
  [[19,214],[69,214],[38,244]].forEach(j=>c.fillRect(j[0],j[1],7,10));
  c.fillStyle='#f5c542';
  c.beginPath();c.moveTo(44,200);c.lineTo(58,204);c.lineTo(44,208);
  c.closePath();c.fill();
  /* mar com reflexos */
  c.strokeStyle=dia?'rgba(255,255,255,.65)':'rgba(189,243,250,.4)';
  c.lineWidth=2.4;c.lineCap='round';
  for(let i=0;i<9;i++){
    const y=272+i*15,x=((i*67+now/28)%340)-10;
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+12,y-4,x+24,y);
    c.stroke();
  }
  /* praia embaixo */
  c.fillStyle=dia?'#f2d9a0':'#8a6a3a';
  c.beginPath();c.moveTo(0,403);c.lineTo(0,378);
  c.quadraticCurveTo(160,362,320,378);c.lineTo(320,403);
  c.closePath();c.fill();
  /* anel de estrelas alvo */
  if(fgsAnel&&!fgsFim){
    const pulsa=1+Math.sin(now/300)*0.05;
    c.save();c.translate(fgsAnel.x,fgsAnel.y);c.scale(pulsa,pulsa);
    c.strokeStyle=fgsAnel.cor;c.lineWidth=3;
    c.setLineDash([8,7]);c.lineDashOffset=-now/50;
    c.beginPath();c.arc(0,0,fgsAnel.r,0,7);c.stroke();
    c.setLineDash([]);
    c.strokeStyle='rgba(255,246,221,.75)';c.lineWidth=1.8;
    c.beginPath();c.arc(0,0,11,0,7);c.stroke();
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4+now/1600;
      const x=Math.cos(a)*fgsAnel.r,y=Math.sin(a)*fgsAnel.r;
      c.fillStyle='#ffe066';
      c.beginPath();c.arc(x,y,3.2,0,7);c.fill();
    }
    c.fillStyle='#fff6dd';
    c.beginPath();c.arc(0,0,3.4,0,7);c.fill();
    c.restore();
  }
  /* bandeira do vento na barcaça */
  const balanco=Math.sin(now/260)*3;
  c.strokeStyle='#8a5a2b';c.lineWidth=3.4;c.lineCap='round';
  c.beginPath();c.moveTo(196,344);c.lineTo(196,306);c.stroke();
  c.fillStyle='#ff8fab';
  const dir=fgsVento>=0?1:-1,larg=12+Math.abs(fgsVento)*0.55;
  c.beginPath();c.moveTo(196,306);
  c.quadraticCurveTo(196+dir*larg*0.6,302+balanco,
    196+dir*larg,308+balanco);
  c.quadraticCurveTo(196+dir*larg*0.6,313+balanco,196,316);
  c.closePath();c.fill();
  /* barcaça com caixas de foguetes */
  const onda=Math.sin(now/520)*2.4;
  c.save();c.translate(0,onda);
  c.fillStyle='#8a5a2b';
  c.beginPath();c.moveTo(104,352);c.lineTo(216,352);
  c.lineTo(202,372);c.lineTo(118,372);c.closePath();c.fill();
  c.fillStyle='#6e451f';c.fillRect(100,346,120,8);
  [[122,'#ff8fab'],[146,'#37c8d9'],[170,'#ffe066']].forEach(caixa=>{
    c.fillStyle='#a8843f';c.fillRect(caixa[0],330,20,17);
    c.strokeStyle='#6e451f';c.lineWidth=1.8;
    c.strokeRect(caixa[0],330,20,17);
    c.fillStyle=caixa[1];
    c.beginPath();c.moveTo(caixa[0]+4,330);
    c.lineTo(caixa[0]+10,316);c.lineTo(caixa[0]+16,330);
    c.closePath();c.fill();
  });
  /* sineiro da festa acenando */
  c.fillStyle='#f2c49b';c.beginPath();c.arc(160,318,8,0,7);c.fill();
  c.fillStyle='#7b2ff7';c.fillRect(152,326,16,20);
  c.strokeStyle='#f2c49b';c.lineWidth=4.4;
  c.beginPath();c.moveTo(166,330);
  c.lineTo(178,318+Math.sin(now/220)*4);c.stroke();
  c.restore();
  /* foguete subindo com rastro */
  if(fgsFoguete){
    const f=fgsFoguete;
    f.rastro.forEach((p,i)=>{
      c.globalAlpha=i/f.rastro.length*0.75;
      c.fillStyle='#ffd98a';
      c.beginPath();c.arc(p.x,p.y,2.6,0,7);c.fill();
    });
    c.globalAlpha=1;
    const ang=Math.atan2(f.vy,f.vx)+Math.PI/2;
    c.save();c.translate(f.x,f.y);c.rotate(ang);
    c.fillStyle=f.cor;
    c.beginPath();c.moveTo(0,-15);c.quadraticCurveTo(6,-4,5,8);
    c.lineTo(-5,8);c.quadraticCurveTo(-6,-4,0,-15);c.fill();
    c.fillStyle='#fff6dd';c.fillRect(-5,2,10,4);
    c.fillStyle='#ff9f43';
    c.beginPath();c.moveTo(-4,8);c.lineTo(0,19+Math.random()*6);
    c.lineTo(4,8);c.closePath();c.fill();
    c.restore();
  }
  fgsParticulas.forEach(p=>{
    c.globalAlpha=Math.max(0,Math.min(1,p.vida));
    c.fillStyle=p.cor;c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.fill();
  });
  c.globalAlpha=1;
  /* contagem regressiva grande */
  if(fgsFim&&fgsContagem>0.2){
    const n=Math.ceil(fgsContagem);
    c.font='bold 84px Georgia';c.textAlign='center';
    c.textBaseline='middle';
    c.fillStyle='rgba(255,224,102,.95)';
    c.strokeStyle='#7a5a00';c.lineWidth=6;
    c.strokeText(String(n),160,150);c.fillText(String(n),160,150);
  }
  if(fgsMsg&&fgsMsgT>0){
    c.font='bold 13.5px Georgia';
    const larg=Math.min(306,c.measureText(fgsMsg).width+26);
    c.fillStyle=dia?'rgba(255,246,221,.95)':'rgba(7,11,38,.92)';
    if(c.roundRect){c.beginPath();
      c.roundRect(160-larg/2,12,larg,26,13);c.fill()}
    else c.fillRect(160-larg/2,12,larg,26);
    c.strokeStyle='#f5c542';c.lineWidth=2;c.stroke();
    c.fillStyle=dia?'#6e451f':'#ffe9a8';c.textAlign='center';
    c.textBaseline='middle';c.fillText(fgsMsg,160,26);
  }
  fgsFlutua.forEach(f=>{c.globalAlpha=Math.max(0,Math.min(1,f.vida*1.4));
    c.font='bold 16px Georgia';c.textAlign='center';
    c.fillStyle='#ffe066';c.strokeStyle='#7a5a00';c.lineWidth=3;
    c.strokeText(f.t,f.x,f.y);c.fillText(f.t,f.x,f.y)});
  c.globalAlpha=1;
}
function fgsLoop(t,gen){
  if(!fgsOn||fgsPaused||gen!==fgsGen)return;
  const dt=Math.max(0,Math.min(.05,(t-fgsLast)/1000||0));fgsLast=t;
  if(fgsMsgT>0)fgsMsgT-=dt;
  if(fgsFoguete){
    const f=fgsFoguete;
    f.vx+=fgsVento*dt;f.vy+=185*dt;
    f.x+=f.vx*dt;f.y+=f.vy*dt;
    f.rastro.push({x:f.x,y:f.y+8});
    if(f.rastro.length>16)f.rastro.shift();
    if(f.y>344&&f.vy>0){
      /* caiu no mar sem explodir */
      fgsFoguete=null;fgsRestam--;
      fgsFlutua.push({x:f.x,y:330,t:'Caiu no mar!',vida:1.2});
      som.fx('queda');fgsHud();
      if(fgsRestam<=0){
        fgsFim=true;fgsContagem=3.2;fgsFimT=5.4;
        fgsAviso('Contagem regressiva da virada...');
      }else{fgsNovoAlvo();fgsAviso('Exploda antes de cair! Novo anel.')}
    }else if(f.x<-20||f.x>340||f.y<-30){
      fgsFoguete=null;fgsRestam--;
      fgsFlutua.push({x:160,y:120,t:'Voou para longe!',vida:1.2});
      fgsHud();
      if(fgsRestam<=0){
        fgsFim=true;fgsContagem=3.2;fgsFimT=5.4;
        fgsAviso('Contagem regressiva da virada...');
      }else{fgsNovoAlvo();fgsAviso('Novo anel no céu: lance o próximo!')}
    }
  }
  if(fgsFim){
    if(fgsContagem>0){
      const antes=Math.ceil(fgsContagem);
      fgsContagem-=dt;
      if(Math.ceil(fgsContagem)!==antes&&fgsContagem>0)som.fx('clique');
      if(fgsContagem<=0){
        fgsAviso('Feliz Ano Novo!');
        som.fx('recorde');
        for(let i=0;i<6;i++)fgsSalva.push({
          x:44+i*46,y:70+((i*53)%110),
          cor:FGS_CORES[i%FGS_CORES.length],espera:i*0.22});
      }
    }
    fgsSalva=fgsSalva.filter(s=>{
      s.espera-=dt;
      if(s.espera<=0){fgsExplodir(s.x,s.y,s.cor,true);return false}
      return true;
    });
  }
  fgsParticulas=fgsParticulas.filter(p=>{
    p.vida-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
    p.vy+=95*dt;p.vx*=.985;p.vy*=.985;return p.vida>0});
  fgsFlutua=fgsFlutua.filter(f=>{f.vida-=dt;f.y-=28*dt;return f.vida>0});
  drawFgs(t);
  if(fgsFim){fgsFimT-=dt;if(fgsFimT<=0){fgsTerminar();return}}
  requestAnimationFrame(tt=>fgsLoop(tt,gen));
}
function fgsComecar(){
  fgsSorteio=fgsSortear();
  fgsPts=0;fgsRestam=FGS_TOTAL;fgsFoguete=null;
  fgsParticulas=[];fgsFlutua=[];fgsSalva=[];
  fgsFim=false;fgsContagem=0;
  fgsNovoAlvo();
  fgsAviso('Toque para lançar mirando no anel!');
  fgsMsgT=3.2;fgsHud();
  fgsOn=true;fgsPaused=false;fgsGen++;fgsLast=performance.now();
  const gen=fgsGen;requestAnimationFrame(t=>fgsLoop(t,gen));
}
fgsCv.addEventListener('pointerdown',fgsToque);
addEventListener('keydown',e=>{
  if(!fgsOn||fgsPaused||fgsFim)return;
  const painel=document.querySelector('[data-panel="fogos"]');
  if(!painel||!painel.classList.contains('active'))return;
  if(e.key===' '||e.key==='Enter'){
    e.preventDefault();
    if(fgsFoguete)fgsDetonar();
    else fgsLancar(fgsAnel?fgsAnel.x:160);
  }
});
$('fgsStart').addEventListener('click',()=>{
  $('fgsOverlay').classList.add('hide');fgsComecar()});
fgsSorteio=fgsSortear();fgsNovoAlvo();fgsHud();drawFgs(0);
