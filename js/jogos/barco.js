/* Barco — desvie das pedras do rio e pegue as moedas */
const bcv=$('boatCanvas'),bctx=bcv.getContext('2d');
let barcoX=160,barcoDir=0,pedras=[],moedas=[],ondas=[];
let boatPts=0,boatMoedas=0,boatVidas=3,boatDist=0,boatOn=false,boatPaused=false,boatGen=0,boatLast=0,boatFx=null,boatSpawn=0,boatInv=0;
function drawBoat(t){
  const dia=window.temaDia;
  const g=bctx.createLinearGradient(0,0,0,320);
  if(dia){g.addColorStop(0,'#37a8c9');g.addColorStop(1,'#1f8ab5')}
  else{g.addColorStop(0,'#173d59');g.addColorStop(1,'#0e2a42')}
  bctx.fillStyle=g;bctx.fillRect(0,0,320,320);
  /* margens */
  bctx.fillStyle=dia?'#5da244':'#1c4d33';
  bctx.fillRect(0,0,26,320);bctx.fillRect(294,0,26,320);
  bctx.fillStyle=dia?'#8fce62':'#2f7d44';
  for(let i=0;i<8;i++){const y=((i*53+(t||0)/14)%340)-10;
    bctx.beginPath();bctx.arc(13,y,11,0,7);bctx.arc(307,y+24,11,0,7);bctx.fill()}
  /* ondinhas */
  bctx.strokeStyle=dia?'rgba(255,255,255,.5)':'rgba(180,220,255,.35)';bctx.lineWidth=2.4;bctx.lineCap='round';
  ondas.forEach(o=>{bctx.beginPath();bctx.arc(o.x,o.y,9,0.15*Math.PI,0.85*Math.PI);bctx.stroke()});
  /* moedas */
  moedas.forEach(m=>{
    bctx.fillStyle='#ffd94d';bctx.strokeStyle='#b8860b';bctx.lineWidth=2;
    bctx.beginPath();bctx.arc(m.x,m.y,10,0,7);bctx.fill();bctx.stroke();
    bctx.fillStyle='#8a5a00';bctx.font='900 12px Georgia,serif';bctx.textAlign='center';
    bctx.fillText('G',m.x,m.y+4);
  });
  /* pedras */
  pedras.forEach(p=>{
    bctx.fillStyle=dia?'#8d99c9':'#5b6aa8';
    bctx.beginPath();
    bctx.moveTo(p.x-p.r,p.y+p.r*0.7);bctx.lineTo(p.x-p.r*0.7,p.y-p.r*0.5);
    bctx.lineTo(p.x,p.y-p.r);bctx.lineTo(p.x+p.r*0.8,p.y-p.r*0.4);
    bctx.lineTo(p.x+p.r,p.y+p.r*0.7);bctx.closePath();bctx.fill();
    bctx.strokeStyle=dia?'#5b6aa8':'#39477a';bctx.lineWidth=2;bctx.stroke();
    bctx.strokeStyle='rgba(255,255,255,.55)';
    bctx.beginPath();bctx.arc(p.x,p.y+p.r*0.8,p.r*0.9,0.1*Math.PI,0.9*Math.PI);bctx.stroke();
  });
  /* píer de saída (fica para trás) e píer do porto (se aproxima no fim) */
  const desenhaPier=(py,chegada)=>{
    if(py<-60||py>340)return;
    bctx.fillStyle='#6e451f';
    [44,104,164,224,276].forEach(px=>bctx.fillRect(px,py+10,9,34));
    bctx.fillStyle='#a06a35';bctx.fillRect(18,py,284,15);
    bctx.fillStyle='#c98f5a';bctx.fillRect(18,py,284,5);
    bctx.strokeStyle='#6e451f';bctx.lineWidth=2;
    for(let px=34;px<300;px+=24){bctx.beginPath();
      bctx.moveTo(px,py+2);bctx.lineTo(px,py+14);bctx.stroke()}
    /* lampiões nas pontas */
    [30,290].forEach(px=>{
      bctx.strokeStyle='#5a3a14';bctx.lineWidth=3;
      bctx.beginPath();bctx.moveTo(px,py);bctx.lineTo(px,py-24);bctx.stroke();
      bctx.fillStyle='#ffe066';bctx.beginPath();bctx.arc(px,py-29,6,0,7);bctx.fill();
      if(!dia){bctx.globalAlpha=.3;bctx.beginPath();bctx.arc(px,py-29,12,0,7);
        bctx.fill();bctx.globalAlpha=1}
    });
    /* caixas e barril esperando no píer */
    bctx.fillStyle='#8a5a2b';bctx.fillRect(52,py-16,18,16);bctx.fillRect(58,py-30,14,14);
    bctx.strokeStyle='#6e451f';bctx.strokeRect(52,py-16,18,16);
    bctx.fillStyle='#7c4a21';bctx.beginPath();bctx.ellipse(258,py-9,9,11,0,0,7);bctx.fill();
    bctx.strokeStyle='#5a3a14';bctx.beginPath();
    bctx.moveTo(249,py-14);bctx.lineTo(267,py-14);bctx.moveTo(249,py-5);bctx.lineTo(267,py-5);bctx.stroke();
    if(chegada){
      /* bandeirinhas de festa do porto */
      bctx.strokeStyle='#5a3a14';bctx.lineWidth=2.5;
      bctx.beginPath();bctx.moveTo(30,py-24);
      bctx.quadraticCurveTo(160,py+2,290,py-24);bctx.stroke();
      const cores=['#e2543e','#f5c542','#37c8d9','#5de28c','#ff7aa8'];
      for(let i=0;i<9;i++){const u=(i+.5)/9,fx=30+u*260,
        fy=py-24+Math.sin(u*Math.PI)*20;
        bctx.fillStyle=cores[i%5];bctx.beginPath();
        bctx.moveTo(fx-8,fy);bctx.lineTo(fx+8,fy);bctx.lineTo(fx,fy+13);
        bctx.closePath();bctx.fill()}
    }
  };
  if(boatDist<30)desenhaPier(300+boatDist*2.6,false);
  if(boatDist>548)desenhaPier(-64+(boatDist-548)/52*252,true);
  /* barco */
  const bx=barcoX,by=262,bal=Math.sin((t||0)/300)*2;
  bctx.save();bctx.translate(bx,by+bal);bctx.rotate(barcoDir*0.06);
  if(boatInv>0&&Math.floor((t||0)/120)%2===0)bctx.globalAlpha=0.45;
  bctx.fillStyle='#8a5a2b';
  bctx.beginPath();bctx.moveTo(-34,14);bctx.lineTo(34,14);bctx.lineTo(24,34);bctx.lineTo(-24,34);bctx.closePath();bctx.fill();
  bctx.fillStyle='#c98f5a';bctx.fillRect(-34,10,68,7);
  bctx.fillStyle='#6e451f';bctx.fillRect(-3,-52,6,64);
  bctx.fillStyle=dia?'#fff6dd':'#f3e5c3';
  bctx.beginPath();bctx.moveTo(5,-50);bctx.lineTo(38,-2);bctx.lineTo(5,-2);bctx.closePath();bctx.fill();
  bctx.fillStyle='#e2c98f';
  bctx.beginPath();bctx.moveTo(-5,-42);bctx.lineTo(-30,-2);bctx.lineTo(-5,-2);bctx.closePath();bctx.fill();
  bctx.fillStyle='#e2543e';
  bctx.beginPath();bctx.moveTo(3,-52);bctx.lineTo(24,-46);bctx.lineTo(3,-40);bctx.closePath();bctx.fill();
  bctx.fillStyle='#ffe3d3';bctx.beginPath();bctx.arc(-14,2,8,0,7);bctx.fill();
  bctx.fillStyle='#3a2766';bctx.beginPath();bctx.arc(-14,-2,8,Math.PI,0);bctx.fill();
  bctx.fillStyle='#26200a';
  bctx.beginPath();bctx.arc(-16.5,2,1.4,0,7);bctx.arc(-11.5,2,1.4,0,7);bctx.fill();
  bctx.restore();
  if(boatFx){
    const age=(performance.now()-boatFx.at)/500;
    if(age<1){bctx.strokeStyle='rgba(255,217,77,'+(1-age)+')';bctx.lineWidth=4;
      bctx.beginPath();bctx.arc(boatFx.x,boatFx.y,8+age*26,0,7);bctx.stroke();
      bctx.fillStyle='#fff3c4';bctx.font='900 15px Cinzel,Georgia,serif';bctx.textAlign='center';
      bctx.fillText(boatFx.txt,boatFx.x,boatFx.y-16-age*18);
    }else boatFx=null;
  }
}
function boatHud(){
  $('boatPoints').textContent=boatPts;
  $('boatLives').textContent=boatVidas;
  $('boatDist').textContent=Math.floor(boatDist)+'m';
}
function boatFim(vitoria){
  boatOn=false;
  const r=store.saveScore('barco',boatPts);
  showEnd(vitoria?'Chegou ao porto!':'O barco afundou!',boatPts,r,()=>$('boatStart').click(),
    vitoria?'Você navegou os 600m e chegou ao porto da guilda!':
    'Você navegou '+Math.floor(boatDist)+'m pelo rio da guilda.','barco');
  drawBoat(performance.now());
}
function boatLoop(t,gen){
  if(!boatOn||boatPaused||gen!==boatGen)return;
  const dt=Math.min(0.05,(t-boatLast)/1000||0.016);boatLast=t;
  const vel=120+boatDist*1.1;
  barcoX=Math.max(52,Math.min(268,barcoX+barcoDir*230*dt));
  boatDist+=dt*6;boatPts=Math.floor(boatDist)+boatMoedas*10;
  if(boatDist>=600){ /* 600m: chegou ao porto */
    boatDist=600;boatPts=600+boatMoedas*10;boatHud();boatFim(true);return;
  }
  if(boatInv>0)boatInv-=dt;
  boatSpawn-=dt;
  if(boatSpawn<=0&&boatDist<552){ /* reta final livre até o píer do porto */
    boatSpawn=Math.max(0.55,1.15-boatDist/220);
    if(Math.random()<0.72)pedras.push({x:52+Math.random()*216,y:-26,r:15+Math.random()*13});
    else moedas.push({x:52+Math.random()*216,y:-20});
  }
  if(Math.random()<0.25)ondas.push({x:40+Math.random()*240,y:-10});
  ondas.forEach(o=>o.y+=vel*dt);ondas=ondas.filter(o=>o.y<340);
  pedras.forEach(p=>p.y+=vel*dt);moedas.forEach(m=>m.y+=vel*dt);
  moedas=moedas.filter(m=>{
    if(m.y>340)return false;
    if(Math.abs(m.x-barcoX)<34&&Math.abs(m.y-278)<36){
      boatMoedas++;boatPts=Math.floor(boatDist)+boatMoedas*10;som.fx('gema');
      boatFx={x:m.x,y:m.y,at:performance.now(),txt:'+10'};
      return false;
    }
    return true;
  });
  let bateu=false;
  pedras=pedras.filter(p=>{
    if(p.y>350)return false;
    if(boatInv<=0&&Math.abs(p.x-barcoX)<p.r+24&&Math.abs(p.y-282)<p.r+18){bateu=true;return false}
    return true;
  });
  if(bateu){
    boatVidas--;boatInv=1.6;som.fx('queda');
    boatFx={x:barcoX,y:262,at:performance.now(),txt:'Ai! -1 vida'};
    if(boatVidas<=0){boatHud();boatFim();return}
  }
  boatHud();drawBoat(t);
  requestAnimationFrame(tt=>boatLoop(tt,gen));
}
function startBoat(){
  barcoX=160;barcoDir=0;pedras=[];moedas=[];ondas=[];
  boatPts=0;boatMoedas=0;boatVidas=3;boatDist=0;boatOn=true;boatPaused=false;boatFx=null;boatSpawn=0.4;boatInv=0;
  $('boatOverlay').classList.add('hide');
  boatHud();boatLast=performance.now();
  const gen=++boatGen;
  requestAnimationFrame(t=>boatLoop(t,gen));
}
/* limpa recorde quebrado da versao com pontos decimais */
try{const all=store.scores();Object.values(all).forEach(g=>{if(g.barco>5000||!Number.isInteger(g.barco))delete g.barco});
localStorage.setItem('bipo-hub-scores',JSON.stringify(all))}catch(e){}
drawBoat(0);
$('boatStart').addEventListener('click',startBoat);
document.querySelectorAll('[data-bdir]').forEach(b=>{
  const d=Number(b.dataset.bdir);
  b.addEventListener('pointerdown',e=>{e.preventDefault();barcoDir=d});
  ['pointerup','pointerleave','pointercancel'].forEach(ev=>
    b.addEventListener(ev,()=>{if(barcoDir===d)barcoDir=0}));
});
let boatTouch=null;
bcv.addEventListener('pointerdown',e=>{boatTouch=e.clientX});
bcv.addEventListener('pointermove',e=>{
  if(boatTouch===null||!boatOn)return;
  const r=bcv.getBoundingClientRect();
  barcoX=Math.max(52,Math.min(268,(e.clientX-r.left)/r.width*320));
});
['pointerup','pointercancel'].forEach(ev=>bcv.addEventListener(ev,()=>{boatTouch=null}));
addEventListener('keydown',e=>{
  if(!boatOn||!document.querySelector('[data-panel="barco"]').classList.contains('active'))return;
  if(e.key==='ArrowLeft'||e.key==='a'){e.preventDefault();barcoDir=-1}
  if(e.key==='ArrowRight'||e.key==='d'){e.preventDefault();barcoDir=1}
});
addEventListener('keyup',e=>{
  if(['ArrowLeft','a','ArrowRight','d'].includes(e.key))barcoDir=0;
});
