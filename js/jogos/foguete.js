/* Foguete — arraste para pilotar, pegue tanques e estrelas, desvie dos asteroides */
const fogCv=$('fogCanvas'),fogCtx=fogCv.getContext('2d');
let fogPts=0,fogEstrelas=0,fogVidas=3,fogComb=100,fogOn=false,fogPaused=false,fogGen=0,fogLast=0;
let fogX=160,fogY=300,fogAlvoX=null,fogAlvoY=null,fogInvuln=0,fogTempo=0,fogMsg='',fogMsgT=0;
let fogAst=[],fogItens=[],fogFx=[],fogSpawn=0,fogTeclas={};
let fogChegando=false,fogChegadaT=0,fogChegadaDe={x:160,y:300};
function fogHud(){
  $('fogPoints').textContent=fogPts;
  $('fogStars').textContent=fogEstrelas+'/35';
  $('fogFuel').textContent=Math.max(0,Math.ceil(fogComb))+'%';
  $('fogLives').textContent=fogVidas;
}
function drawFog(t){
  const dia=window.temaDia,now=t||0,c=fogCtx;
  const g=c.createLinearGradient(0,0,0,403);
  if(dia){g.addColorStop(0,'#7cc7ff');g.addColorStop(.6,'#a8ddff');g.addColorStop(1,'#e8f7ff')}
  else{g.addColorStop(0,'#0d0626');g.addColorStop(.6,'#1c1145');g.addColorStop(1,'#12082e')}
  c.fillStyle=g;c.fillRect(0,0,320,403);
  if(dia){
    c.fillStyle='#ffe066';c.beginPath();c.arc(284,42,22,0,7);c.fill();
    c.strokeStyle='rgba(255,224,102,.7)';c.lineWidth=4;
    c.beginPath();c.arc(284,42,30,0,7);c.stroke();
    const rol=(fogTempo*46)%170;
    c.fillStyle='rgba(255,255,255,.9)';
    [[60,40],[230,110],[120,210],[280,300],[40,350]].forEach(p=>{
      const y=((p[1]+rol)%450)-24;
      c.beginPath();c.ellipse(p[0],y,36,14,0,0,7);
      c.ellipse(p[0]+26,y+5,25,11,0,0,7);c.fill();
    });
  }else{
    const rol=(fogTempo*70)%403;
    c.fillStyle='#fff6dd';
    for(let i=0;i<46;i++){
      const x=(i*67)%320,y=((i*97)+rol)%403;
      c.globalAlpha=.45+((i*13)%10)/18;
      c.beginPath();c.arc(x,y,i%5===0?2.4:1.4,0,7);c.fill();
    }
    c.globalAlpha=1;
    c.strokeStyle='#f5c542';c.lineWidth=5;
    c.beginPath();c.ellipse(272,54,40,10,-0.28,Math.PI,2*Math.PI);c.stroke();
    c.fillStyle='#7b2ff7';c.beginPath();c.arc(272,54,24,0,7);c.fill();
    c.beginPath();c.ellipse(272,54,40,10,-0.28,0,Math.PI);c.stroke();
  }
  /* destino: planeta com anel se aproximando nas últimas estrelas */
  if(fogEstrelas>=29||fogChegando){
    const prog=fogChegando?1:Math.min(1,(fogEstrelas-29)/6);
    const py=-78+prog*168,pr=34+prog*30;
    c.strokeStyle='#f5c542';c.lineWidth=6;
    c.beginPath();c.ellipse(160,py,pr*1.7,pr*0.42,-0.22,Math.PI,2*Math.PI);c.stroke();
    const pg=c.createRadialGradient(160-pr*.35,py-pr*.35,6,160,py,pr);
    pg.addColorStop(0,'#b388ff');pg.addColorStop(1,'#5e35b1');
    c.fillStyle=pg;c.beginPath();c.arc(160,py,pr,0,7);c.fill();
    c.fillStyle='rgba(255,255,255,.35)';
    c.beginPath();c.ellipse(160-pr*.3,py+pr*.25,pr*.42,pr*.16,-0.3,0,7);c.fill();
    c.beginPath();c.ellipse(160+pr*.36,py-pr*.3,pr*.3,pr*.12,-0.3,0,7);c.fill();
    c.strokeStyle='#f5c542';
    c.beginPath();c.ellipse(160,py,pr*1.7,pr*0.42,-0.22,0,Math.PI);c.stroke();
    /* anel de atracação da estação */
    c.strokeStyle='#37c8d9';c.lineWidth=4;
    c.beginPath();c.arc(160,py+pr+16,15,0,7);c.stroke();
    c.fillStyle='#ffe066';c.beginPath();c.arc(160,py+pr+16,4,0,7);c.fill();
  }
  /* plataforma de lançamento, ficando para trás na decolagem */
  const platY=368+fogTempo*58;
  if(platY<440){
    /* torre de serviço */
    c.strokeStyle=dia?'#5a6b8f':'#8d99c9';c.lineWidth=4;
    c.beginPath();c.moveTo(96,platY);c.lineTo(96,platY-118);
    c.moveTo(116,platY);c.lineTo(116,platY-118);c.stroke();
    c.lineWidth=2.6;
    for(let ty=0;ty<5;ty++){c.beginPath();
      c.moveTo(96,platY-ty*24);c.lineTo(116,platY-ty*24-24);
      c.moveTo(116,platY-ty*24);c.lineTo(96,platY-ty*24-24);c.stroke()}
    c.fillStyle='#e2543e';c.fillRect(92,platY-128,28,12);
    c.strokeStyle='#5a6b8f';c.lineWidth=4;
    c.beginPath();c.moveTo(116,platY-104);c.lineTo(146,platY-104);c.stroke();
    /* base e fumaça da decolagem */
    c.fillStyle=dia?'#8d99c9':'#3a2766';c.fillRect(52,platY,216,14);
    c.fillStyle='#f5c542';c.fillRect(52,platY,216,4);
    c.fillStyle='rgba(255,255,255,.65)';
    for(let i=0;i<7;i++){const sx=86+i*25+Math.sin(now/300+i)*5;
      c.beginPath();c.ellipse(sx,platY+20+((i*13)%10),20,10,0,0,7);c.fill()}
    c.fillStyle=dia?'#5da244':'#1f4d3a';c.fillRect(0,platY+14,52,50);
    c.fillRect(268,platY+14,52,50);
  }
  /* itens: estrela (+100) e tanque de combustivel */
  fogItens.forEach(it=>{
    if(it.pego)return;
    c.save();c.translate(it.x,it.y+Math.sin(now/360+it.fase)*3);
    if(it.tipo==='estrela'){
      c.rotate(Math.sin(now/520+it.fase)*0.2);
      c.fillStyle='#ffe066';c.strokeStyle='#b8860b';c.lineWidth=2;
      c.beginPath();
      for(let i=0;i<10;i++){const r=i%2?6:14,a=i*Math.PI/5-Math.PI/2;
        c[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}
      c.closePath();c.fill();c.stroke();
    }else{
      c.fillStyle='#e2543e';c.strokeStyle='#8f1d1d';c.lineWidth=2;
      c.beginPath();c.roundRect(-11,-15,22,30,5);c.fill();c.stroke();
      c.fillStyle='#f5c542';c.fillRect(-11,-4,22,8);
      c.fillStyle='#8f1d1d';c.fillRect(-5,-21,10,7);
    }
    c.restore();
  });
  /* asteroides */
  fogAst.forEach(a=>{
    if(a.bateu)return;
    c.save();c.translate(a.x,a.y);c.rotate(a.rot);
    c.fillStyle=dia?'#8a7a68':'#6e5a8f';c.strokeStyle=dia?'#5c4a38':'#3a2766';c.lineWidth=2.5;
    c.beginPath();
    a.forma.forEach((r,i)=>{const ang=i/a.forma.length*Math.PI*2;
      c[i?'lineTo':'moveTo'](Math.cos(ang)*r,Math.sin(ang)*r)});
    c.closePath();c.fill();c.stroke();
    c.fillStyle=dia?'rgba(60,44,28,.5)':'rgba(20,10,46,.55)';
    c.beginPath();c.arc(-a.r*0.3,-a.r*0.2,a.r*0.22,0,7);c.fill();
    c.beginPath();c.arc(a.r*0.35,a.r*0.3,a.r*0.16,0,7);c.fill();
    c.restore();
  });
  /* foguete com aventureira */
  const pisca=fogInvuln>0&&Math.floor(now/110)%2===0;
  const inclina=fogAlvoX===null?0:Math.max(-0.3,Math.min(0.3,(fogAlvoX-fogX)*0.003));
  c.save();c.translate(fogX,fogY);c.rotate(inclina);
  if(pisca)c.globalAlpha=0.35;
  const chama=fogOn?26+Math.sin(now/60)*7:14;
  c.fillStyle='#f59e42';
  c.beginPath();c.moveTo(-11,34);c.lineTo(0,34+chama);c.lineTo(11,34);c.closePath();c.fill();
  c.fillStyle='#ffe066';
  c.beginPath();c.moveTo(-6,34);c.lineTo(0,34+chama*0.62);c.lineTo(6,34);c.closePath();c.fill();
  c.fillStyle='#e2543e';
  c.beginPath();c.moveTo(-16,8);c.lineTo(-34,38);c.lineTo(-13,34);c.closePath();c.fill();
  c.beginPath();c.moveTo(16,8);c.lineTo(34,38);c.lineTo(13,34);c.closePath();c.fill();
  c.fillStyle='#fff6dd';c.strokeStyle='#b8860b';c.lineWidth=2.5;
  c.beginPath();c.moveTo(0,-52);
  c.quadraticCurveTo(20,-28,18,6);c.lineTo(14,34);c.lineTo(-14,34);c.lineTo(-18,6);
  c.quadraticCurveTo(-20,-28,0,-52);c.closePath();c.fill();c.stroke();
  c.fillStyle='#e2543e';
  c.beginPath();c.moveTo(0,-52);c.quadraticCurveTo(11,-38,15,-24);c.lineTo(-15,-24);
  c.quadraticCurveTo(-11,-38,0,-52);c.closePath();c.fill();
  c.fillStyle='#37c8d9';c.strokeStyle='#b8860b';c.lineWidth=3;
  c.beginPath();c.arc(0,-4,12,0,7);c.fill();c.stroke();
  c.fillStyle='#f2c49b';c.beginPath();c.arc(0,-3,7.5,0,7);c.fill();
  c.fillStyle='#3a2a08';
  c.beginPath();c.arc(-2.6,-4,1.3,0,7);c.arc(2.6,-4,1.3,0,7);c.fill();
  c.strokeStyle='#3a2a08';c.lineWidth=1.6;
  c.beginPath();c.arc(0,-1,3.4,0.25,Math.PI-0.25);c.stroke();
  c.fillStyle='#f5c542';c.fillRect(-14,24,28,7);
  c.restore();
  /* barra de combustivel */
  if(fogOn){
    c.fillStyle=dia?'rgba(58,42,8,.25)':'rgba(255,255,255,.18)';
    c.beginPath();c.roundRect(70,386,180,9,5);c.fill();
    c.fillStyle=fogComb>30?'#5da244':'#e2543e';
    c.beginPath();c.roundRect(70,386,180*Math.max(0,fogComb)/100,9,5);c.fill();
  }
  fogFx.forEach(f=>{
    const age=(performance.now()-f.at)/650;
    if(age<1){
      c.fillStyle=f.cor||(dia?'#8a5a00':'#ffe066');
      c.font='900 18px Cinzel,Georgia,serif';c.textAlign='center';
      c.fillText(f.txt,f.x,f.y-age*30);
    }
  });
  fogFx=fogFx.filter(f=>performance.now()-f.at<650);
  if(fogOn&&fogMsgT>0&&fogMsg){
    c.fillStyle=dia?'#3a2a08':'#fff3c4';
    c.font='900 16px Cinzel,Georgia,serif';c.textAlign='center';
    c.fillText(fogMsg,160,30);
  }
}
function fogFim(titulo,extra){
  fogOn=false;fogAlvoX=null;fogAlvoY=null;
  const r=store.saveScore('foguete',fogPts);
  showEnd(titulo,fogPts,r,()=>$('fogStart').click(),extra,'foguete');
  drawFog(performance.now());
}
function fogLoop(t,gen){
  if(!fogOn||fogPaused||gen!==fogGen)return;
  const dt=Math.min(0.05,(t-fogLast)/1000||0.016);fogLast=t;fogTempo+=dt;
  if(fogMsgT>0)fogMsgT-=dt;
  if(fogInvuln>0)fogInvuln-=dt;
  if(fogChegando){ /* atracação final no planeta destino */
    fogChegadaT+=dt/1.7;
    const e=Math.min(1,fogChegadaT),suave=e*e*(3-2*e);
    fogX=fogChegadaDe.x+(160-fogChegadaDe.x)*suave;
    fogY=fogChegadaDe.y+(196-fogChegadaDe.y)*suave;
    if(e>=1){fogChegando=false;fogHud();
      fogFim('Chegou às estrelas!','Você pegou as 35 estrelas e atracou no planeta da guilda.');
      return}
    drawFog(t);requestAnimationFrame(tt=>fogLoop(tt,gen));return;
  }
  /* pilotagem: arrastar ou setas */
  let vx=0,vy=0;
  if(fogAlvoX!==null){vx=(fogAlvoX-fogX)*6;vy=(fogAlvoY-fogY)*6}
  if(fogTeclas.esq)vx=-230;if(fogTeclas.dir)vx=230;
  if(fogTeclas.cima)vy=-230;if(fogTeclas.baixo)vy=230;
  fogX=Math.max(40,Math.min(280,fogX+vx*dt));
  fogY=Math.max(64,Math.min(336,fogY+vy*dt));
  /* combustivel acaba: pegue tanques */
  fogComb-=dt*(4.6+fogTempo*0.03);
  if(fogComb<=0){
    fogComb=0;fogHud();
    fogFim('Sem combustível!','Você pegou '+fogEstrelas+' estrelas no caminho.');
    return;
  }
  if(fogComb<26&&fogMsgT<=0){fogMsg='Pegue um tanque!';fogMsgT=1.4}
  /* surgimento */
  fogSpawn-=dt;
  const ritmo=Math.max(0.55,1.15-fogTempo*0.01);
  if(fogSpawn<=0){
    fogSpawn=ritmo;
    const sorte=Math.random();
    if(sorte<0.42){
      const r=17+Math.random()*15;
      fogAst.push({x:34+Math.random()*252,y:-36,r,rot:Math.random()*6,
        giro:(Math.random()*2-1)*1.4,bateu:false,
        forma:Array.from({length:9},()=>r*(0.78+Math.random()*0.34))});
    }else if(sorte<0.78){
      fogItens.push({tipo:'estrela',x:36+Math.random()*248,y:-24,fase:Math.random()*6,pego:false});
    }else{
      fogItens.push({tipo:'tanque',x:36+Math.random()*248,y:-26,fase:Math.random()*6,pego:false});
    }
  }
  const desce=105+Math.min(115,fogTempo*2.2);
  fogAst.forEach(a=>{a.y+=desce*dt;a.rot+=a.giro*dt});
  fogItens.forEach(it=>{it.y+=desce*0.82*dt});
  fogAst=fogAst.filter(a=>a.y<460);
  fogItens=fogItens.filter(it=>it.y<440);
  fogItens.forEach(it=>{
    if(it.pego)return;
    if(Math.abs(it.x-fogX)<42&&Math.abs(it.y-fogY)<56){
      it.pego=true;
      if(it.tipo==='estrela'){
        if(fogEstrelas>=35)return;
        fogEstrelas++;fogPts=fogEstrelas*100;som.fx('gema');
        fogFx.push({at:performance.now(),txt:'+100',x:it.x,y:it.y});
      }else{
        fogComb=Math.min(100,fogComb+38);som.fx('gema');
        fogFx.push({at:performance.now(),txt:'+combustível',x:it.x,y:it.y,cor:'#5da244'});
      }
      fogHud();
    }
  });
  if(fogEstrelas>=35&&!fogChegando){ /* 35 estrelas: atracar no destino */
    fogChegando=true;fogChegadaT=0;fogChegadaDe={x:fogX,y:fogY};
    fogAlvoX=null;fogAlvoY=null;fogMsg='Atracando no planeta!';fogMsgT=1.7;
    fogHud();drawFog(t);requestAnimationFrame(tt=>fogLoop(tt,gen));return;
  }
  for(const a of fogAst){
    if(a.bateu||fogInvuln>0)continue;
    if(Math.abs(a.x-fogX)<a.r+20&&Math.abs(a.y-fogY)<a.r+34){
      a.bateu=true;fogVidas--;fogInvuln=1.6;som.fx('erro');
      fogFx.push({at:performance.now(),txt:'Ai!',x:fogX,y:fogY-66,cor:'#e2543e'});
      fogMsg='Asteroide!';fogMsgT=1.3;fogHud();
      if(fogVidas<=0){
        fogFim('O foguete pousou!','Você pegou '+fogEstrelas+' estrelas no caminho.');
        return;
      }
    }
  }
  fogHud();drawFog(t);
  requestAnimationFrame(tt=>fogLoop(tt,gen));
}
function startFog(){
  fogPts=0;fogEstrelas=0;fogVidas=3;fogComb=100;fogOn=true;fogPaused=false;fogFx=[];
  fogX=160;fogY=300;fogChegando=false;fogChegadaT=0;fogAlvoX=null;fogAlvoY=null;fogTempo=0;
  fogAst=[];fogItens=[];fogSpawn=0.4;fogInvuln=1;
  fogMsg='Arraste para pilotar!';fogMsgT=2;
  $('fogOverlay').classList.add('hide');
  fogHud();fogLast=performance.now();
  const gen=++fogGen;
  requestAnimationFrame(t=>fogLoop(t,gen));
}
fogHud();drawFog(0);
$('fogStart').addEventListener('click',startFog);
function fogPos(e){const r=fogCv.getBoundingClientRect();
  return{x:(e.clientX-r.left)/r.width*320,y:(e.clientY-r.top)/r.height*403}}
fogCv.addEventListener('pointerdown',e=>{e.preventDefault();const p=fogPos(e);fogAlvoX=p.x;fogAlvoY=p.y});
fogCv.addEventListener('pointermove',e=>{if(fogAlvoX!==null){const p=fogPos(e);fogAlvoX=p.x;fogAlvoY=p.y}});
addEventListener('pointerup',()=>{fogAlvoX=null;fogAlvoY=null});
addEventListener('pointercancel',()=>{fogAlvoX=null;fogAlvoY=null});
addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='a')fogTeclas.esq=true;
  if(e.key==='ArrowRight'||e.key==='d')fogTeclas.dir=true;
  if(e.key==='ArrowUp'||e.key==='w')fogTeclas.cima=true;
  if(e.key==='ArrowDown'||e.key==='s')fogTeclas.baixo=true;
});
addEventListener('keyup',e=>{
  if(e.key==='ArrowLeft'||e.key==='a')fogTeclas.esq=false;
  if(e.key==='ArrowRight'||e.key==='d')fogTeclas.dir=false;
  if(e.key==='ArrowUp'||e.key==='w')fogTeclas.cima=false;
  if(e.key==='ArrowDown'||e.key==='s')fogTeclas.baixo=false;
});
