/* Balao — segure para aquecer e subir, solte para descer; vento lateral empurra */
const balCv=$('balCanvas'),balCtx=balCv.getContext('2d');
let balPts=0,balGemasPegas=0,balVidas=3,balOn=false,balPaused=false,balGen=0,balLast=0;
let balX=160,balY=316,balVy=0,balVx=0,balAlt=0,balSegurando=false,balInvuln=0;
let balVento=0,balVentoT=0,balMsg='',balMsgT=0,balTempo=0,balAlvoX=null,balTeclas={};
let balGemas=[],balNuvens=[],balFx=[],balSpawn=0;
let balPousando=false,balPousoT=0,balPousoDe={x:160,y:250};
function balHud(){
  $('balPoints').textContent=balPts;
  $('balGems').textContent=balGemasPegas+'/50';
  $('balLives').textContent=balVidas;
}
function desenhaCampoBal(c,chaoY,dia){
  /* campo de decolagem/pouso: grama, celeiro, cerca e alvo do cesto */
  c.fillStyle=dia?'#5da244':'#1f4d3a';
  c.beginPath();c.moveTo(0,403);c.quadraticCurveTo(90,chaoY-26,180,chaoY-8);
  c.quadraticCurveTo(260,chaoY-24,320,chaoY-10);c.lineTo(320,403);
  c.closePath();c.fill();
  /* celeiro */
  const by=chaoY-6;
  c.fillStyle='#a03a2e';c.fillRect(248,by-44,52,44);
  c.fillStyle='#7c2a20';c.beginPath();c.moveTo(242,by-44);c.lineTo(274,by-66);
  c.lineTo(306,by-44);c.closePath();c.fill();
  c.strokeStyle='#fff6dd';c.lineWidth=3;c.strokeRect(264,by-28,20,28);
  c.beginPath();c.moveTo(264,by-28);c.lineTo(284,by);c.moveTo(284,by-28);
  c.lineTo(264,by);c.stroke();
  /* cerca */
  c.strokeStyle='#8a5a2b';c.lineWidth=3.4;
  c.beginPath();c.moveTo(8,chaoY-12);c.lineTo(112,chaoY-16);c.stroke();
  for(let fx=14;fx<112;fx+=18){c.beginPath();
    c.moveTo(fx,chaoY-24);c.lineTo(fx,chaoY+2);c.stroke()}
  /* alvo de pouso sob o cesto */
  c.strokeStyle='#f5c542';c.lineWidth=3.4;
  c.beginPath();c.ellipse(160,chaoY+8,44,11,0,0,7);c.stroke();
  c.strokeStyle='#e2543e';
  c.beginPath();c.ellipse(160,chaoY+8,24,6,0,0,7);c.stroke();
  /* sacos de areia da decolagem */
  c.fillStyle='#c9a86a';
  [[104,4],[212,4]].forEach(q=>{c.beginPath();
    c.ellipse(q[0],chaoY+q[1],13,8,0,0,7);c.fill()});
}
function drawBal(t){
  const dia=window.temaDia,now=t||0,c=balCtx;
  const g=c.createLinearGradient(0,0,0,403);
  if(dia){g.addColorStop(0,'#5db9f5');g.addColorStop(.65,'#a8ddff');g.addColorStop(1,'#e8f7ff')}
  else{g.addColorStop(0,'#160d38');g.addColorStop(.65,'#2c1f57');g.addColorStop(1,'#1d1440')}
  c.fillStyle=g;c.fillRect(0,0,320,403);
  if(dia){
    c.fillStyle='#ffe066';c.beginPath();c.arc(42,44,22,0,7);c.fill();
    c.strokeStyle='rgba(255,224,102,.7)';c.lineWidth=4;
    c.beginPath();c.arc(42,44,30,0,7);c.stroke();
  }else{
    c.fillStyle='#fff3c4';
    [[26,30],[90,18],[150,42],[220,24],[292,86],[60,110],[196,92],[268,150]].forEach(p=>{
      c.beginPath();c.arc(p[0],p[1],2,0,7);c.fill()});
    c.beginPath();c.arc(282,46,19,0,7);c.fill();
    c.fillStyle='#160d38';c.beginPath();c.arc(292,40,16,0,7);c.fill();
  }
  /* nuvens de fundo rolando (sensacao de altitude) */
  const rol=(balAlt*2.2)%150;
  c.fillStyle=dia?'rgba(255,255,255,.85)':'rgba(141,153,201,.35)';
  [[50,60],[240,130],[110,220],[280,300],[30,350]].forEach((p,i)=>{
    const y=((p[1]+rol)%450)-24;
    c.beginPath();c.ellipse(p[0],y,34,13,0,0,7);
    c.ellipse(p[0]+24,y+4,24,10,0,0,7);c.fill();
  });
  /* colinas la embaixo, somem ao subir */
  if(balAlt<90){
    const base=403-(90-balAlt)*0.7;
    c.fillStyle=dia?'#5da244':'#1f4d3a';
    c.beginPath();c.moveTo(0,403);c.quadraticCurveTo(80,base-36,170,base-8);
    c.quadraticCurveTo(250,base-40,320,base-14);c.lineTo(320,403);c.closePath();c.fill();
    /* castelinho da guilda */
    c.fillStyle=dia?'#9aa0a8':'#3a2766';c.fillRect(24,base-52,34,86);
    c.fillStyle=dia?'#6b7280':'#241743';
    c.beginPath();c.moveTo(20,base-52);c.lineTo(41,base-74);c.lineTo(62,base-52);c.closePath();c.fill();
    c.fillStyle='#f5c542';c.fillRect(36,base-38,9,13);
    desenhaCampoBal(c,378,dia);
  }
  /* no pouso final o campo volta a aparecer por baixo */
  if(balPousando){
    const e=Math.min(1,balPousoT);
    desenhaCampoBal(c,452-(452-378)*(e*e*(3-2*e)),dia);
  }
  /* gemas */
  balGemas.forEach(gm=>{
    if(gm.pega)return;
    c.save();c.translate(gm.x,gm.y+Math.sin(now/380+gm.fase)*3);
    c.rotate(Math.sin(now/500+gm.fase)*0.16);
    c.fillStyle=dia?'#e53935':'#37c8d9';c.strokeStyle=dia?'#8f1d1d':'#14606e';c.lineWidth=2;
    c.beginPath();c.moveTo(-9,-8);c.lineTo(9,-8);c.lineTo(13,2);c.lineTo(0,15);
    c.lineTo(-13,2);c.closePath();c.fill();c.stroke();
    c.strokeStyle='rgba(255,255,255,.85)';c.beginPath();
    c.moveTo(-13,2);c.lineTo(13,2);c.moveTo(0,2);c.lineTo(0,15);c.stroke();
    c.restore();
  });
  /* nuvens de tempestade */
  balNuvens.forEach(n=>{
    if(n.bateu)return;
    c.fillStyle=dia?'#5a6b8f':'#241743';
    c.beginPath();c.ellipse(n.x,n.y,34,17,0,0,7);
    c.ellipse(n.x-24,n.y+6,24,13,0,0,7);c.ellipse(n.x+24,n.y+6,24,13,0,0,7);c.fill();
    c.fillStyle='#ffe066';
    const raio=Math.sin(now/140+n.fase)>0?1:0.35;c.globalAlpha=raio;
    c.beginPath();c.moveTo(n.x+2,n.y+14);c.lineTo(n.x-8,n.y+34);c.lineTo(n.x,n.y+34);
    c.lineTo(n.x-6,n.y+50);c.lineTo(n.x+10,n.y+28);c.lineTo(n.x+2,n.y+28);
    c.closePath();c.fill();c.globalAlpha=1;
    /* olhinhos bravos */
    c.fillStyle='#fff';c.beginPath();c.arc(n.x-10,n.y-2,3.4,0,7);c.arc(n.x+10,n.y-2,3.4,0,7);c.fill();
    c.fillStyle='#160d38';c.beginPath();c.arc(n.x-10,n.y-1,1.8,0,7);c.arc(n.x+10,n.y-1,1.8,0,7);c.fill();
  });
  /* balao com aventureira */
  const inclina=Math.max(-0.22,Math.min(0.22,balVx*0.0016));
  const pisca=balInvuln>0&&Math.floor(now/110)%2===0;
  c.save();c.translate(balX,balY);c.rotate(inclina);
  if(pisca)c.globalAlpha=0.35;
  /* chama do queimador ao segurar */
  if(balOn&&balSegurando){
    const f=14+Math.sin(now/45)*5;
    c.fillStyle='#f28c28';c.beginPath();
    c.moveTo(-7,34);c.quadraticCurveTo(0,34-f-16,7,34);c.closePath();c.fill();
    c.fillStyle='#ffe066';c.beginPath();
    c.moveTo(-4,34);c.quadraticCurveTo(0,34-f,4,34);c.closePath();c.fill();
  }
  /* envelope listrado */
  c.fillStyle='#e2543e';c.beginPath();c.ellipse(0,-16,40,46,0,0,7);c.fill();
  c.fillStyle='#f5c542';c.beginPath();
  c.moveTo(0,-62);c.bezierCurveTo(15,-44,15,4,0,28);
  c.bezierCurveTo(-15,4,-15,-44,0,-62);c.fill();
  c.fillStyle='#7b2ff7';
  c.beginPath();c.ellipse(-27,-16,10,34,0.22,0,7);c.fill();
  c.beginPath();c.ellipse(27,-16,10,34,-0.22,0,7);c.fill();
  c.strokeStyle=dia?'#8f1d1d':'#5a1f14';c.lineWidth=2.4;
  c.beginPath();c.ellipse(0,-16,40,46,0,0,7);c.stroke();
  /* escudinho da guilda no envelope */
  c.fillStyle='#3b2a6e';c.strokeStyle='#f5c542';c.lineWidth=2;
  c.beginPath();c.moveTo(-9,-34);c.lineTo(9,-34);c.lineTo(9,-20);
  c.quadraticCurveTo(9,-10,0,-5);c.quadraticCurveTo(-9,-10,-9,-20);
  c.closePath();c.fill();c.stroke();
  c.fillStyle='#f5c542';c.beginPath();c.arc(0,-21,3.4,0,7);c.fill();
  /* cordas e cesto */
  c.strokeStyle=dia?'#5a3a14':'#fff3c4';c.lineWidth=2.6;
  c.beginPath();c.moveTo(-24,16);c.lineTo(-13,44);c.moveTo(24,16);c.lineTo(13,44);c.stroke();
  /* aventureira anime no cesto */
  c.fillStyle='#2b3a8f';c.beginPath();c.ellipse(-11,34,7,17,0.35,0,7);c.fill();
  c.fillStyle='#ffe3d3';c.beginPath();c.arc(0,30,11.5,0,7);c.fill();
  c.fillStyle='#2b3a8f';c.beginPath();c.arc(0,26,12,Math.PI,0);c.fill();
  c.fillStyle='#f5c542';c.beginPath();c.arc(10,20,4.4,0,7);c.fill();
  c.fillStyle='#27306e';
  c.beginPath();c.ellipse(-4,32,2,3.2,0,0,7);c.ellipse(4.6,32,2,3.2,0,0,7);c.fill();
  c.strokeStyle='#c25b7a';c.lineWidth=1.8;
  c.beginPath();c.arc(0.3,37,3.6,0.15*Math.PI,0.85*Math.PI);c.stroke();
  c.fillStyle='#8a5a2b';c.beginPath();
  c.moveTo(-16,44);c.lineTo(16,44);c.lineTo(12,66);c.lineTo(-12,66);c.closePath();c.fill();
  c.strokeStyle='#6e451f';c.lineWidth=2.4;
  c.beginPath();c.moveTo(-15,52);c.lineTo(15,52);c.moveTo(-13,60);c.lineTo(13,60);c.stroke();
  c.fillStyle='#6e451f';c.fillRect(-17,42,34,5);
  c.restore();
  /* indicador de vento */
  if(balOn&&Math.abs(balVento)>14){
    c.strokeStyle=dia?'rgba(58,42,8,.55)':'rgba(255,243,196,.65)';c.lineWidth=2.6;c.lineCap='round';
    const dir=balVento>0?1:-1;
    for(let i=0;i<3;i++){
      const yy=70+i*26,xx=((now/3*dir+i*110)%380+380)%380-30;
      c.beginPath();c.moveTo(xx,yy);c.lineTo(xx+30*dir,yy);c.stroke();
    }
  }
  /* efeitos */
  balFx.forEach(f=>{
    const age=(performance.now()-f.at)/650;
    if(age<1){
      c.fillStyle=f.cor||(dia?'#8a5a00':'#ffe066');
      c.font='900 18px Cinzel,Georgia,serif';c.textAlign='center';
      c.fillText(f.txt,f.x,f.y-age*30);
    }
  });
  balFx=balFx.filter(f=>performance.now()-f.at<650);
  if(balOn&&balMsgT>0&&balMsg){
    c.fillStyle=dia?'#3a2a08':'#fff3c4';
    c.font='900 16px Cinzel,Georgia,serif';c.textAlign='center';
    c.fillText(balMsg,160,30);
  }
}
function balFim(titulo,extra){
  balOn=false;balSegurando=false;
  const r=store.saveScore('balao',balPts);
  showEnd(titulo,balPts,r,()=>$('balStart').click(),extra,'balao');
  drawBal(performance.now());
}
function balLoop(t,gen){
  if(!balOn||balPaused||gen!==balGen)return;
  const dt=Math.min(0.05,(t-balLast)/1000||0.016);balLast=t;balTempo+=dt;
  if(balMsgT>0)balMsgT-=dt;
  if(balInvuln>0)balInvuln-=dt;
  if(balPousando){ /* descida final até o campo de pouso */
    balPousoT+=dt/1.8;
    const e=Math.min(1,balPousoT),suave=e*e*(3-2*e);
    balX=balPousoDe.x+(160-balPousoDe.x)*suave;
    balY=balPousoDe.y+(316-balPousoDe.y)*suave;
    balVx=0;balVy=0;
    if(e>=1){balHud(); /* pousado: campo fica na tela do fim */
      balFim('Voo completo!','Você pegou as 50 gemas e pousou no campo da guilda.');
      return}
    drawBal(t);requestAnimationFrame(tt=>balLoop(tt,gen));return;
  }
  /* vento muda a cada 4-7s e empurra de verdade */
  balVentoT-=dt;
  if(balVentoT<=0){
    balVentoT=4+Math.random()*3;
    balVento=(Math.random()<0.5?-1:1)*(46+Math.random()*44);
    balMsg=balVento>0?'Vento para a direita!':'Vento para a esquerda!';balMsgT=1.6
  }
  /* inercia: segurar aquece e sobe, soltar esfria e desce */
  const acel=balSegurando?-260:150;
  balVy=Math.max(-150,Math.min(170,balVy+acel*dt));
  let alvoVx=balVento*0.35;
  if(balAlvoX!==null)alvoVx=Math.max(-240,Math.min(240,(balAlvoX-balX)*5));
  if(balTeclas.esq)alvoVx=-190;
  if(balTeclas.dir)alvoVx=190;
  balVx+=(alvoVx-balVx)*Math.min(1,dt*4);
  balY+=balVy*dt;balX+=balVx*dt;
  if(balX<46){balX=46;balVx=Math.abs(balVx)*0.4}
  if(balX>274){balX=274;balVx=-Math.abs(balVx)*0.4}
  if(balY<78){balY=78;balVy=Math.max(0,balVy)}
  if(balY>330){balY=330;balVy=Math.min(0,balVy)}
  if(balAlt<8&&balY>316){balY=316;balVy=Math.min(0,balVy)} /* no campo, antes de decolar */
  /* altitude e pontos por altura */
  const sobe=Math.max(0,-balVy)*dt*0.055;
  balAlt+=sobe;
  balPts=balGemasPegas*20;
  /* surgimento de gemas e tempestades */
  balSpawn-=dt;
  const ritmo=Math.max(0.85,1.7-balTempo*0.012);
  if(balSpawn<=0){
    balSpawn=ritmo;
    if(Math.random()<0.65)
      balGemas.push({x:balVento>0?-28:348,y:50+Math.random()*300,fase:Math.random()*6,pega:false});
    else
      balNuvens.push({x:balVento>0?-36:356,y:56+Math.random()*288,fase:Math.random()*6,bateu:false});
  }
  const ventoX=balVento*(1.5+Math.min(0.7,balTempo*0.012));
  balGemas.forEach(gm=>{gm.x+=ventoX*dt;gm.y+=Math.sin(balTempo*2+gm.fase)*10*dt});
  balNuvens.forEach(n=>{n.x+=ventoX*0.85*dt;n.y+=Math.sin(balTempo+n.fase)*12*dt});
  balGemas=balGemas.filter(gm=>gm.x>-40&&gm.x<360);
  balNuvens=balNuvens.filter(n=>n.x>-70&&n.x<390);
  balGemas.forEach(gm=>{
    if(gm.pega)return;
    if(balGemasPegas<50&&Math.abs(gm.x-balX)<46&&Math.abs(gm.y-(balY-8))<62){
      gm.pega=true;balGemasPegas++;som.fx('gema');
      balFx.push({at:performance.now(),txt:'+20',x:gm.x,y:gm.y});
      balPts=balGemasPegas*20;
    }
  });
  if(balGemasPegas>=50&&!balPousando){ /* 50 gemas: hora de pousar no campo */
    balPousando=true;balPousoT=0;balPousoDe={x:balX,y:balY};
    balSegurando=false;balMsg='Pousando no campo!';balMsgT=1.8;
    balHud();drawBal(t);requestAnimationFrame(tt=>balLoop(tt,gen));return;
  }
  for(const n of balNuvens){
    if(n.bateu||balInvuln>0)continue;
    if(Math.abs(n.x-balX)<44&&Math.abs(n.y-(balY-6))<50){
      n.bateu=true;balVidas--;balInvuln=1.6;som.fx('erro');
      balFx.push({at:performance.now(),txt:'Ai!',x:balX,y:balY-70,cor:'#e2543e'});
      balMsg='Nuvem de tempestade!';balMsgT=1.5;balHud();
      if(balVidas<=0){
        balFim('O balão pousou!','Você voou '+Math.floor(balAlt)+'m sobre a guilda.');
        return;
      }
    }
  }
  balHud();drawBal(t);
  requestAnimationFrame(tt=>balLoop(tt,gen));
}
function startBal(){
  balPts=0;balGemasPegas=0;balVidas=3;balOn=true;balPaused=false;balFx=[];
  balX=160;balY=316;balVy=0;balPousando=false;balPousoT=0;balVx=0;balAlt=0;balTempo=0;
  balGemas=[];balNuvens=[];balSpawn=0.4;balInvuln=1;
  balVento=-60;balVentoT=5;balSegurando=false;
  balMsg='Segure para decolar!';balMsgT=2;
  $('balOverlay').classList.add('hide');
  balHud();balLast=performance.now();
  const gen=++balGen;
  requestAnimationFrame(t=>balLoop(t,gen));
}
balHud();drawBal(0);
$('balStart').addEventListener('click',startBal);
function balPos(e){const r=balCv.getBoundingClientRect();return (e.clientX-r.left)/r.width*320}
balCv.addEventListener('pointerdown',e=>{e.preventDefault();balSegurando=true;balAlvoX=balPos(e)});
balCv.addEventListener('pointermove',e=>{if(balSegurando)balAlvoX=balPos(e)});
addEventListener('pointerup',()=>{balSegurando=false;balAlvoX=null});
addEventListener('pointercancel',()=>{balSegurando=false;balAlvoX=null});
addEventListener('keydown',e=>{
  if(e.key===' '||e.key==='ArrowUp'||e.key==='w')balSegurando=true;
  if(e.key==='ArrowLeft'||e.key==='a')balTeclas.esq=true;
  if(e.key==='ArrowRight'||e.key==='d')balTeclas.dir=true;
});
addEventListener('keyup',e=>{
  if(e.key===' '||e.key==='ArrowUp'||e.key==='w')balSegurando=false;
  if(e.key==='ArrowLeft'||e.key==='a')balTeclas.esq=false;
  if(e.key==='ArrowRight'||e.key==='d')balTeclas.dir=false;
});
