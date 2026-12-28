/* Tirolesa — segure para frear e subir, solte para acelerar e balancar */
const tirCv=$('tirCanvas'),tirCtx=tirCv.getContext('2d');
let tirPts=0,tirVidas=3,tirDescida=1,tirOn=false,tirPaused=false,tirGen=0,tirLast=0;
let tirP=0,tirVel=0.05,tirAlt=0,tirSegurando=false,tirInvuln=0,tirMsg='',tirMsgT=0;
let tirGemas=[],tirMorcegos=[],tirFx=[];
function tirCaboY(p){return 64+176*p+Math.sin(p*Math.PI)*34}
function tirPos(){
  const x=34+252*tirP;
  const y=tirCaboY(tirP)+46+tirAlt;
  return{x,y};
}
function tirNovaDescida(){
  tirP=0;tirVel=0.045+tirDescida*0.008;tirAlt=14;tirSegurando=false;tirInvuln=1;
  tirGemas=[];tirMorcegos=[];
  const padrao=[-26,16,30,-14,24,-30,12,30,-20,18,-8,26];
  for(let i=0;i<12;i++){
    const p=0.08+i*0.075+(Math.random()*0.04-0.02);
    tirGemas.push({p,alt:padrao[Math.floor(Math.random()*12)],pega:false});
  }
  const qtd=2+tirDescida;
  for(let i=0;i<qtd;i++){
    tirMorcegos.push({p:0.2+i*(0.68/Math.max(1,qtd-1||1))+(Math.random()*0.04-0.02),
      alt:[-24,26,-6,30,-28,10][Math.floor(Math.random()*6)],fase:Math.random()*6,bateu:false});
  }
  tirMsg='Descida '+tirDescida+' — segure para frear!';tirMsgT=2.2;
}
function drawTir(t){
  const dia=window.temaDia,now=t||0;
  const g=tirCtx.createLinearGradient(0,0,0,403);
  if(dia){g.addColorStop(0,'#6ec6ff');g.addColorStop(0.62,'#cdeffd');g.addColorStop(1,'#eaffea')}
  else{g.addColorStop(0,'#1a103d');g.addColorStop(0.62,'#2c1f57');g.addColorStop(1,'#17102b')}
  tirCtx.fillStyle=g;tirCtx.fillRect(0,0,320,403);
  if(dia){
    tirCtx.fillStyle='#ffe066';tirCtx.beginPath();tirCtx.arc(286,42,21,0,7);tirCtx.fill();
    tirCtx.fillStyle='rgba(255,255,255,.9)';
    [[58,52],[150,34]].forEach(c=>{tirCtx.beginPath();
      tirCtx.ellipse(c[0],c[1],30,13,0,0,7);tirCtx.ellipse(c[0]+22,c[1]+4,22,10,0,0,7);tirCtx.fill()});
  }else{
    tirCtx.fillStyle='#fff3c4';
    [[30,36],[84,22],[150,44],[226,26],[298,96],[52,108],[196,86]].forEach(p=>{
      tirCtx.beginPath();tirCtx.arc(p[0],p[1],2.1,0,7);tirCtx.fill()});
    tirCtx.beginPath();tirCtx.arc(284,44,19,0,7);tirCtx.fill();
    tirCtx.fillStyle='#1a103d';tirCtx.beginPath();tirCtx.arc(294,38,16,0,7);tirCtx.fill();
  }
  /* penhascos do canion */
  tirCtx.fillStyle=dia?'#c97b4a':'#3a2766';
  tirCtx.beginPath();tirCtx.moveTo(0,403);tirCtx.lineTo(0,96);tirCtx.lineTo(52,84);
  tirCtx.lineTo(78,190);tirCtx.lineTo(58,403);tirCtx.closePath();tirCtx.fill();
  tirCtx.beginPath();tirCtx.moveTo(320,403);tirCtx.lineTo(320,238);tirCtx.lineTo(272,252);
  tirCtx.lineTo(248,330);tirCtx.lineTo(268,403);tirCtx.closePath();tirCtx.fill();
  tirCtx.fillStyle=dia?'#a85f36':'#2c1f57';
  tirCtx.beginPath();tirCtx.moveTo(0,403);tirCtx.lineTo(0,190);tirCtx.lineTo(40,176);
  tirCtx.lineTo(58,403);tirCtx.closePath();tirCtx.fill();
  /* rio la embaixo */
  tirCtx.fillStyle=dia?'#37c8d9':'#1d4e6e';
  tirCtx.beginPath();tirCtx.moveTo(52,403);tirCtx.quadraticCurveTo(120,352,190,376);
  tirCtx.quadraticCurveTo(240,392,272,403);tirCtx.closePath();tirCtx.fill();
  tirCtx.strokeStyle=dia?'rgba(255,255,255,.75)':'rgba(55,200,217,.6)';tirCtx.lineWidth=3;
  tirCtx.beginPath();tirCtx.moveTo(84,390);tirCtx.quadraticCurveTo(140,368,206,386);tirCtx.stroke();
  /* pinheiros */
  const pinheiro=(x,y,s)=>{
    tirCtx.fillStyle='#8a5a2b';tirCtx.fillRect(x-2*s,y,4*s,10*s);
    tirCtx.fillStyle=dia?'#2e7d46':'#1f4d3a';
    [0,1,2].forEach(i=>{tirCtx.beginPath();
      tirCtx.moveTo(x-(15-i*3.5)*s,y-(2+i*11)*s);
      tirCtx.lineTo(x+(15-i*3.5)*s,y-(2+i*11)*s);
      tirCtx.lineTo(x,y-(20+i*11)*s);tirCtx.closePath();tirCtx.fill()});
  };
  pinheiro(26,96,0.9);pinheiro(300,250,1);pinheiro(276,262,0.7);
  /* plataformas */
  tirCtx.fillStyle='#8a5a2b';tirCtx.fillRect(8,72,52,9);tirCtx.fillRect(258,248,54,9);
  tirCtx.fillStyle='#6e451f';tirCtx.fillRect(16,81,7,26);tirCtx.fillRect(292,257,7,30);
  /* bandeirinha da chegada */
  tirCtx.strokeStyle=dia?'#3a2a08':'#fff3c4';tirCtx.lineWidth=3;
  tirCtx.beginPath();tirCtx.moveTo(300,248);tirCtx.lineTo(300,216);tirCtx.stroke();
  tirCtx.fillStyle='#e2543e';tirCtx.beginPath();
  tirCtx.moveTo(300,216);tirCtx.lineTo(320,224);tirCtx.lineTo(300,232);tirCtx.closePath();tirCtx.fill();
  /* cabo */
  tirCtx.strokeStyle=dia?'#5a3a14':'#f5c542';tirCtx.lineWidth=3.4;
  tirCtx.beginPath();
  for(let i=0;i<=40;i++){const p=i/40,x=34+252*p,y=tirCaboY(p);
    i?tirCtx.lineTo(x,y):tirCtx.moveTo(x,y)}
  tirCtx.stroke();
  /* gemas */
  tirGemas.forEach(gm=>{
    if(gm.pega)return;
    const x=34+252*gm.p,y=tirCaboY(gm.p)+46+gm.alt+Math.sin(now/380+gm.p*20)*3;
    tirCtx.save();tirCtx.translate(x,y);tirCtx.rotate(Math.sin(now/500+gm.p*14)*0.16);
    tirCtx.fillStyle='#37c8d9';tirCtx.strokeStyle='#14606e';tirCtx.lineWidth=2;
    tirCtx.beginPath();tirCtx.moveTo(-9,-8);tirCtx.lineTo(9,-8);tirCtx.lineTo(13,2);
    tirCtx.lineTo(0,15);tirCtx.lineTo(-13,2);tirCtx.closePath();tirCtx.fill();tirCtx.stroke();
    tirCtx.strokeStyle='rgba(255,255,255,.8)';tirCtx.beginPath();
    tirCtx.moveTo(-13,2);tirCtx.lineTo(13,2);tirCtx.moveTo(0,2);tirCtx.lineTo(0,15);tirCtx.stroke();
    tirCtx.restore();
  });
  /* morcegos */
  tirMorcegos.forEach(m=>{
    if(m.bateu)return;
    const x=34+252*m.p,y=tirCaboY(m.p)+46+m.alt+Math.sin(now/260+m.fase)*7;
    const asa=Math.sin(now/90+m.fase)*8;
    tirCtx.fillStyle=dia?'#5b3a8f':'#241743';
    tirCtx.beginPath();
    tirCtx.moveTo(x-24,y-asa);tirCtx.quadraticCurveTo(x-12,y+8,x,y);
    tirCtx.quadraticCurveTo(x+12,y+8,x+24,y-asa);
    tirCtx.quadraticCurveTo(x+12,y+14,x,y+10);
    tirCtx.quadraticCurveTo(x-12,y+14,x-24,y-asa);tirCtx.fill();
    tirCtx.beginPath();tirCtx.ellipse(x,y+3,8,10,0,0,7);tirCtx.fill();
    tirCtx.beginPath();tirCtx.moveTo(x-6,y-4);tirCtx.lineTo(x-4,y-13);tirCtx.lineTo(x-1,y-5);
    tirCtx.moveTo(x+6,y-4);tirCtx.lineTo(x+4,y-13);tirCtx.lineTo(x+1,y-5);tirCtx.fill();
    tirCtx.fillStyle='#ffd94d';
    tirCtx.beginPath();tirCtx.arc(x-3,y+1,1.8,0,7);tirCtx.arc(x+3,y+1,1.8,0,7);tirCtx.fill();
  });
  /* aventureira pendurada */
  const pos=tirPos(),cx=34+252*tirP,cy=tirCaboY(tirP);
  const balanco=Math.max(-0.32,Math.min(0.32,(tirVel-0.07)*2.4));
  const piscando=tirInvuln>0&&Math.floor(now/110)%2===0;
  tirCtx.save();tirCtx.translate(cx,cy);tirCtx.rotate(balanco);
  if(piscando)tirCtx.globalAlpha=0.35;
  /* roldana e cordas */
  tirCtx.fillStyle='#8d99c9';tirCtx.beginPath();tirCtx.arc(0,0,8,0,7);tirCtx.fill();
  tirCtx.fillStyle='#3a2766';tirCtx.beginPath();tirCtx.arc(0,0,3.4,0,7);tirCtx.fill();
  tirCtx.strokeStyle=dia?'#3a2a08':'#fff3c4';tirCtx.lineWidth=3.4;
  tirCtx.beginPath();tirCtx.moveTo(0,6);tirCtx.lineTo(-7,34+tirAlt);tirCtx.moveTo(0,6);
  tirCtx.lineTo(7,34+tirAlt);tirCtx.stroke();
  const by=46+tirAlt;
  /* pernas: levantam ao frear, esticam ao acelerar */
  const levanta=tirSegurando?-12:8;
  tirCtx.strokeStyle='#3a2766';tirCtx.lineWidth=7;tirCtx.lineCap='round';
  tirCtx.beginPath();tirCtx.moveTo(-4,by+18);tirCtx.lineTo(10,by+30+levanta);
  tirCtx.moveTo(5,by+18);tirCtx.lineTo(20,by+24+levanta);tirCtx.stroke();
  tirCtx.fillStyle='#e2543e';
  tirCtx.beginPath();tirCtx.arc(12,by+31+levanta,5,0,7);tirCtx.arc(22,by+25+levanta,5,0,7);tirCtx.fill();
  /* corpo e capa */
  tirCtx.fillStyle='#7b2ff7';
  tirCtx.beginPath();tirCtx.moveTo(-10,by-2);tirCtx.quadraticCurveTo(-30,by+16,-22,by+36);
  tirCtx.quadraticCurveTo(-8,by+26,-2,by+14);tirCtx.closePath();tirCtx.fill();
  tirCtx.fillStyle='#37c8d9';
  tirCtx.beginPath();tirCtx.moveTo(-11,by-4);tirCtx.lineTo(11,by-4);tirCtx.lineTo(8,by+22);
  tirCtx.lineTo(-8,by+22);tirCtx.closePath();tirCtx.fill();
  tirCtx.fillStyle='#f5c542';tirCtx.fillRect(-9,by+12,18,6);
  /* bracos segurando */
  tirCtx.strokeStyle='#f2c49b';tirCtx.lineWidth=6;
  tirCtx.beginPath();tirCtx.moveTo(-7,by+2);tirCtx.lineTo(-7,34+tirAlt);
  tirCtx.moveTo(7,by+2);tirCtx.lineTo(7,34+tirAlt);tirCtx.stroke();
  /* cabeca anime com capacete */
  tirCtx.fillStyle='#2b3a8f';
  tirCtx.beginPath();tirCtx.ellipse(-9,by-14,8,20,0.5,0,7);tirCtx.fill();
  tirCtx.fillStyle='#ffe3d3';tirCtx.beginPath();tirCtx.arc(0,by-18,13,0,7);tirCtx.fill();
  tirCtx.fillStyle='#e2543e';
  tirCtx.beginPath();tirCtx.arc(0,by-21,14,Math.PI,0);tirCtx.fill();
  tirCtx.fillRect(-15,by-23,30,5);
  tirCtx.fillStyle='#f5c542';tirCtx.beginPath();tirCtx.arc(0,by-30,4,0,7);tirCtx.fill();
  tirCtx.fillStyle='#27306e';
  tirCtx.beginPath();tirCtx.ellipse(-4.5,by-16,2.2,3.6,0,0,7);
  tirCtx.ellipse(5.5,by-16,2.2,3.6,0,0,7);tirCtx.fill();
  tirCtx.strokeStyle='#c25b7a';tirCtx.lineWidth=2;
  tirCtx.beginPath();tirCtx.arc(0.5,by-10,4,0.15*Math.PI,0.85*Math.PI);tirCtx.stroke();
  tirCtx.restore();
  /* vento da velocidade */
  if(tirOn&&tirVel>0.11){
    tirCtx.strokeStyle=dia?'rgba(58,42,8,.45)':'rgba(255,243,196,.55)';tirCtx.lineWidth=2.4;
    for(let i=0;i<3;i++){
      const yy=pos.y-18+i*20,xx=pos.x-34-((now/4+i*23)%36);
      tirCtx.beginPath();tirCtx.moveTo(xx,yy);tirCtx.lineTo(xx+22,yy);tirCtx.stroke();
    }
  }
  /* efeitos */
  tirFx.forEach(f=>{
    const age=(performance.now()-f.at)/650;
    if(age<1){
      tirCtx.fillStyle=f.cor||(dia?'#8a5a00':'#ffe066');
      tirCtx.font='900 18px Cinzel,Georgia,serif';tirCtx.textAlign='center';
      tirCtx.fillText(f.txt,f.x,f.y-age*30);
    }
  });
  tirFx=tirFx.filter(f=>performance.now()-f.at<650);
  /* uma mensagem por vez */
  if(tirOn&&tirMsgT>0&&tirMsg){
    tirCtx.fillStyle=dia?'#3a2a08':'#fff3c4';
    tirCtx.font='900 16px Cinzel,Georgia,serif';tirCtx.textAlign='center';
    tirCtx.fillText(tirMsg,160,30);
  }
}
function tirHud(){
  $('tirPoints').textContent=tirPts;
  $('tirLives').textContent=tirVidas;
  $('tirRound').textContent=Math.min(3,tirDescida)+'/3';
}
function tirFim(titulo,extra){
  tirOn=false;tirSegurando=false;
  const r=store.saveScore('tirolesa',tirPts);
  showEnd(titulo,tirPts,r,()=>$('tirStart').click(),extra,'tirolesa');
  drawTir(performance.now());
}
function tirLoop(t,gen){
  if(!tirOn||tirPaused||gen!==tirGen)return;
  const dt=Math.min(0.05,(t-tirLast)/1000||0.016);tirLast=t;
  if(tirMsgT>0)tirMsgT-=dt;
  if(tirInvuln>0)tirInvuln-=dt;
  /* segurar freia e levanta; soltar acelera e balanca para baixo */
  const velAlvo=tirSegurando?0.028:0.085+tirDescida*0.022;
  tirVel+=(velAlvo-tirVel)*Math.min(1,dt*2.6);
  const altAlvo=tirSegurando?-30:30;
  tirAlt+=(altAlvo-tirAlt)*Math.min(1,dt*3.2);
  tirP+=tirVel*dt;
  const pos=tirPos();
  tirGemas.forEach(gm=>{
    if(gm.pega)return;
    const x=34+252*gm.p,y=tirCaboY(gm.p)+46+gm.alt;
    if(Math.abs(gm.p-tirP)<0.05&&Math.abs(gm.alt-tirAlt)<36){
      gm.pega=true;tirPts+=20;som.fx('gema');
      tirFx.push({at:performance.now(),txt:'+20',x,y});
    }
  });
  tirMorcegos.forEach(m=>{
    if(m.bateu||tirInvuln>0)return;
    const x=34+252*m.p,y=tirCaboY(m.p)+46+m.alt;
    if(Math.abs(m.p-tirP)<0.035&&Math.abs(m.alt-tirAlt)<29){
      m.bateu=true;tirVidas--;tirInvuln=1.4;som.fx('erro');
      tirFx.push({at:performance.now(),txt:'Ai!',x:pos.x,y:pos.y-24,cor:'#e2543e'});
      tirMsg='Um morcego no caminho!';tirMsgT=1.4;
      tirHud();
      if(tirVidas<=0){tirFim('A descida parou!','Os morcegos do cânion venceram desta vez.');return}
    }
  });
  if(tirP>=1){
    tirPts+=100;som.fx('perfeito');
    if(tirDescida>=3){
      const bonus=tirVidas*50;tirPts+=bonus;tirHud();
      tirFim('Chegou ao outro lado!','Três descidas completas e bônus de '+bonus+' pelas vidas.');
      return;
    }
    tirDescida++;tirNovaDescida();tirHud();
  }
  tirHud();drawTir(t);
  requestAnimationFrame(tt=>tirLoop(tt,gen));
}
function startTir(){
  tirPts=0;tirVidas=3;tirDescida=1;tirOn=true;tirPaused=false;tirFx=[];
  tirNovaDescida();
  $('tirOverlay').classList.add('hide');
  tirHud();tirLast=performance.now();
  const gen=++tirGen;
  requestAnimationFrame(t=>tirLoop(t,gen));
}
tirNovaDescida();tirMsg='';tirMsgT=0;tirHud();drawTir(0);
$('tirStart').addEventListener('click',startTir);
tirCv.addEventListener('pointerdown',e=>{e.preventDefault();tirSegurando=true});
addEventListener('pointerup',()=>{tirSegurando=false});
addEventListener('pointercancel',()=>{tirSegurando=false});
addEventListener('keydown',e=>{
  if(e.key===' '||e.key==='ArrowDown'||e.key==='s')tirSegurando=true;
});
addEventListener('keyup',e=>{
  if(e.key===' '||e.key==='ArrowDown'||e.key==='s')tirSegurando=false;
});
