/* Farol — gire o feixe de luz e guie os barcos antes que batam nas pedras */
const farCv=$('farCanvas'),farCtx=farCv.getContext('2d');
let farPts=0,farGuiados=0,farVidas=3,farOn=false,farPaused=false,farGen=0,farLast=0;
let farAng=Math.PI/2,farAlvoAng=Math.PI/2,farTempo=0,farMsg='',farMsgT=0;
let farBarcos=[],farFx=[],farSpawn=0,farTeclas={};
let farAmanhecendo=false,farAmanhecerT=0;
const FAR_LAMP={x:160,y:166};
function farHud(){
  $('farPoints').textContent=farPts;
  $('farBoats').textContent=farGuiados+'/20';
  $('farLives').textContent=farVidas;
}
function farDif(a,b){let d=a-b;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;return d}
function drawFar(t){
  const dia=window.temaDia,now=t||0,c=farCtx;
  const g=c.createLinearGradient(0,0,0,403);
  if(dia){g.addColorStop(0,'#6fc3f7');g.addColorStop(.55,'#b8e6fb');g.addColorStop(1,'#e6f7ff')}
  else{g.addColorStop(0,'#081233');g.addColorStop(.55,'#12245c');g.addColorStop(1,'#0a1a42')}
  c.fillStyle=g;c.fillRect(0,0,320,403);
  if(dia){
    c.fillStyle='#ffe066';c.beginPath();c.arc(42,44,23,0,7);c.fill();
    c.strokeStyle='rgba(255,224,102,.65)';c.lineWidth=5;
    c.beginPath();c.arc(42,44,32,0,7);c.stroke();
    c.fillStyle='rgba(255,255,255,.92)';
    [[238,52],[282,96]].forEach(p=>{c.beginPath();
      c.ellipse(p[0],p[1],34,13,0,0,7);c.ellipse(p[0]+24,p[1]+5,24,10,0,0,7);c.fill()});
  }else{
    c.fillStyle='#fff6dd';
    for(let i=0;i<42;i++){const x=(i*73)%320,y=(i*41)%210;
      c.globalAlpha=.4+((i*17)%10)/16;
      c.beginPath();c.arc(x,y,i%6===0?2.3:1.3,0,7);c.fill()}
    c.globalAlpha=1;
    c.beginPath();c.arc(44,46,19,0,7);c.fill();
    c.fillStyle='#0c1a44';c.beginPath();c.arc(54,40,16,0,7);c.fill();
  }
  /* amanhecer do final: o céu clareia e o sol nasce no horizonte */
  const amanhecer=farAmanhecendo?Math.min(1,farAmanhecerT):0;
  if(amanhecer>0){
    const ag=c.createLinearGradient(0,0,0,270);
    ag.addColorStop(0,'rgba(255,183,140,'+(0.85*amanhecer)+')');
    ag.addColorStop(.65,'rgba(255,214,150,'+(0.9*amanhecer)+')');
    ag.addColorStop(1,'rgba(255,240,190,'+(0.95*amanhecer)+')');
    c.fillStyle=ag;c.fillRect(0,0,320,270);
    const solY=262-amanhecer*118;
    c.fillStyle='rgba(255,224,102,'+(0.45*amanhecer)+')';
    c.beginPath();c.arc(262,solY,44,0,7);c.fill();
    c.fillStyle='#ffe066';c.beginPath();c.arc(262,solY,27,0,7);c.fill();
    c.fillStyle='#fff3c4';c.beginPath();c.arc(262,solY,19,0,7);c.fill();
  }
  /* mar */
  const mar=c.createLinearGradient(0,248,0,403);
  if(dia){mar.addColorStop(0,'#2fa8d8');mar.addColorStop(1,'#14719e')}
  else{mar.addColorStop(0,'#123a6e');mar.addColorStop(1,'#081f42')}
  c.fillStyle=mar;c.fillRect(0,248,320,155);
  c.strokeStyle=dia?'rgba(255,255,255,.55)':'rgba(55,200,217,.5)';c.lineWidth=2.5;
  for(let f=0;f<4;f++){c.beginPath();
    for(let x=0;x<=320;x+=16){const y=266+f*36+Math.sin(x/34+now/520+f)*3;
      c[x?'lineTo':'moveTo'](x,y)}
    c.stroke()}
  /* pedras perto da ilha */
  c.fillStyle=dia?'#7d8aa5':'#2c2a55';
  [[86,300,26],[234,300,26],[64,352,20],[256,352,20]].forEach(p=>{
    c.beginPath();c.moveTo(p[0]-p[2],p[1]+12);c.lineTo(p[0]-p[2]*.4,p[1]-14);
    c.lineTo(p[0]+p[2]*.35,p[1]-20);c.lineTo(p[0]+p[2],p[1]+12);c.closePath();c.fill()});
  /* feixe de luz */
  const alcance=330,abertura=0.17;
  const feixe=c.createRadialGradient(FAR_LAMP.x,FAR_LAMP.y,8,FAR_LAMP.x,FAR_LAMP.y,alcance);
  feixe.addColorStop(0,'rgba(255,224,102,'+((dia?.75:.8)*(1-amanhecer*.85))+')');
  feixe.addColorStop(1,'rgba(255,224,102,0)');
  c.fillStyle=feixe;c.beginPath();c.moveTo(FAR_LAMP.x,FAR_LAMP.y);
  c.arc(FAR_LAMP.x,FAR_LAMP.y,alcance,farAng-abertura,farAng+abertura);
  c.closePath();c.fill();
  /* ilha e farol */
  c.fillStyle=dia?'#8d99c9':'#241743';
  c.beginPath();c.moveTo(104,403);c.lineTo(128,332);c.lineTo(192,332);
  c.lineTo(216,403);c.closePath();c.fill();
  c.fillStyle=dia?'#5da244':'#1d3a2e';
  c.beginPath();c.ellipse(160,334,42,10,0,0,7);c.fill();
  c.fillStyle='#fff6dd';c.strokeStyle=dia?'#8a5a2b':'#3a2766';c.lineWidth=2.5;
  c.beginPath();c.moveTo(140,334);c.lineTo(148,196);c.lineTo(172,196);
  c.lineTo(180,334);c.closePath();c.fill();c.stroke();
  c.fillStyle='#e2543e';
  c.beginPath();c.moveTo(144.5,286);c.lineTo(175.5,286);c.lineTo(177.5,314);
  c.lineTo(142.5,314);c.closePath();c.fill();
  c.beginPath();c.moveTo(147,232);c.lineTo(173,232);c.lineTo(174.5,256);
  c.lineTo(145.5,256);c.closePath();c.fill();
  c.fillStyle='#5a3a14';c.beginPath();c.roundRect(152,302,16,32,7);c.fill();
  c.fillStyle=dia?'#f2c49b':'#ffe9b0';
  c.beginPath();c.arc(160,272,6,0,7);c.fill();
  /* sala da lampada com a guardiã */
  c.fillStyle='#3a2766';c.beginPath();c.roundRect(140,148,40,40,6);c.fill();
  c.fillStyle='#ffe066';c.beginPath();c.arc(FAR_LAMP.x,FAR_LAMP.y,15,0,7);c.fill();
  c.fillStyle='#f2c49b';c.beginPath();c.arc(160,170,7,0,7);c.fill();
  c.fillStyle='#5a2a6e';c.beginPath();c.arc(160,164,7.5,Math.PI,0);c.fill();
  c.fillRect(152.5,164,4,12);c.fillRect(163.5,164,4,12);
  c.fillStyle='#3a2a08';
  c.beginPath();c.arc(157.4,170,1.2,0,7);c.arc(162.6,170,1.2,0,7);c.fill();
  c.strokeStyle='#3a2a08';c.lineWidth=1.4;
  c.beginPath();c.arc(160,172.5,3,0.3,Math.PI-0.3);c.stroke();
  c.fillStyle='#e2543e';
  c.beginPath();c.moveTo(134,150);c.lineTo(160,126);c.lineTo(186,150);c.closePath();c.fill();
  c.strokeStyle='#f5c542';c.lineWidth=3;
  c.beginPath();c.moveTo(160,126);c.lineTo(160,112);c.stroke();
  c.fillStyle='#f5c542';
  c.beginPath();c.moveTo(160,112);c.lineTo(178,117);c.lineTo(160,122);c.closePath();c.fill();
  /* porto ao amanhecer: píer com os barcos guiados já atracados */
  if(amanhecer>0){
    c.globalAlpha=amanhecer;
    c.fillStyle='#6e451f';
    [26,86,226,286].forEach(px=>c.fillRect(px,370,8,33));
    c.fillStyle='#a06a35';c.fillRect(8,356,304,14);
    c.fillStyle='#c98f5a';c.fillRect(8,356,304,5);
    [[52,'#e2543e'],[118,'#37c8d9'],[206,'#f5c542'],[268,'#5de28c']].forEach(b=>{
      c.fillStyle='#8a5a2b';c.beginPath();
      c.moveTo(b[0]-24,356);c.lineTo(b[0]+24,356);c.lineTo(b[0]+15,368);
      c.lineTo(b[0]-15,368);c.closePath();c.fill();
      c.strokeStyle='#5a3a14';c.lineWidth=3;
      c.beginPath();c.moveTo(b[0],356);c.lineTo(b[0],326);c.stroke();
      c.fillStyle=b[1];c.beginPath();c.moveTo(b[0]+2,327);
      c.lineTo(b[0]+19,350);c.lineTo(b[0]+2,350);c.closePath();c.fill();
    });
    c.globalAlpha=1;
  }
  /* barcos */
  farBarcos.forEach(b=>{
    if(b.bateu)return;
    const balanco=Math.sin(now/420+b.fase)*2.5;
    c.save();c.translate(b.x,b.y+balanco);c.scale(b.dir,1);
    if(b.guiado){c.strokeStyle='rgba(93,226,140,.85)';c.lineWidth=3;
      c.beginPath();c.ellipse(0,2,34,20,0,0,7);c.stroke()}
    c.fillStyle=b.ouro?'#b8860b':'#8a5a2b';
    c.beginPath();c.moveTo(-26,4);c.lineTo(28,4);c.lineTo(18,18);c.lineTo(-16,18);
    c.closePath();c.fill();
    c.fillStyle=b.ouro?'#f5c542':'#e2543e';c.fillRect(-26,4,54,5);
    c.strokeStyle='#5a3a14';c.lineWidth=3;
    c.beginPath();c.moveTo(0,4);c.lineTo(0,-34);c.stroke();
    c.fillStyle=b.ouro?'#ffe066':'#fff6dd';
    c.beginPath();c.moveTo(2,-33);c.lineTo(22,-8);c.lineTo(2,-8);c.closePath();c.fill();
    c.fillStyle='#7b2ff7';
    c.beginPath();c.moveTo(-2,-30);c.lineTo(-18,-10);c.lineTo(-2,-10);c.closePath();c.fill();
    c.fillStyle='#f5c542';
    c.beginPath();c.moveTo(0,-34);c.lineTo(14,-30);c.lineTo(0,-26);c.closePath();c.fill();
    c.fillStyle=b.luz?'#ffe066':'#8d99c9';
    c.beginPath();c.arc(24,-2,4,0,7);c.fill();
    c.restore();
    if(!b.guiado&&b.progresso>0){
      c.strokeStyle=dia?'rgba(58,42,8,.3)':'rgba(255,255,255,.3)';c.lineWidth=4;
      c.beginPath();c.arc(b.x,b.y-48,11,0,7);c.stroke();
      c.strokeStyle='#5de28c';
      c.beginPath();c.arc(b.x,b.y-48,11,-Math.PI/2,-Math.PI/2+b.progresso*Math.PI*2);c.stroke();
    }
  });
  farFx.forEach(f=>{
    const age=(performance.now()-f.at)/750;
    if(age<1){c.fillStyle=f.cor||(dia?'#8a5a00':'#ffe066');
      c.font='900 18px Cinzel,Georgia,serif';c.textAlign='center';
      c.fillText(f.txt,f.x,f.y-age*32)}
  });
  farFx=farFx.filter(f=>performance.now()-f.at<750);
  if(farOn&&farMsgT>0&&farMsg){
    c.fillStyle=dia?'#3a2a08':'#fff3c4';
    c.font='900 16px Cinzel,Georgia,serif';c.textAlign='center';
    c.fillText(farMsg,160,30);
  }
}
function farFim(titulo,extra){
  farOn=false;
  const r=store.saveScore('farol',farPts);
  showEnd(titulo,farPts,r,()=>$('farStart').click(),extra,'farol');
  drawFar(performance.now());
}
function farLoop(t,gen){
  if(!farOn||farPaused||gen!==farGen)return;
  const dt=Math.min(0.05,(t-farLast)/1000||0.016);farLast=t;farTempo+=dt;
  if(farMsgT>0)farMsgT-=dt;
  if(farAmanhecendo){ /* fim da noite: amanhece com os barcos no porto */
    farAmanhecerT+=dt/2;
    farBarcos.forEach(b=>{if(!b.bateu)b.x+=b.dir*40*dt});
    if(farAmanhecerT>=1){farAmanhecerT=1; /* amanhecer fica na tela do fim */
      farFim('Porto seguro!','Você guiou os 20 barcos e o dia amanheceu no porto.');
      return}
    drawFar(t);requestAnimationFrame(tt=>farLoop(tt,gen));return;
  }
  if(farTeclas.esq)farAlvoAng=Math.max(0.22,farAlvoAng-dt*1.9);
  if(farTeclas.dir)farAlvoAng=Math.min(Math.PI-0.22,farAlvoAng+dt*1.9);
  const passo=Math.max(-3.4*dt,Math.min(3.4*dt,farDif(farAlvoAng,farAng)));
  farAng+=passo;
  farSpawn-=dt;
  if(farSpawn<=0){
    farSpawn=Math.max(1.3,2.6-farTempo*0.016);
    const daEsquerda=Math.random()<0.5,ouro=Math.random()<0.15;
    const pistas=[282,322,362];
    farBarcos.push({x:daEsquerda?-36:356,y:pistas[Math.floor(Math.random()*3)],
      dir:daEsquerda?1:-1,ouro,progresso:0,guiado:false,bateu:false,luz:false,
      fase:Math.random()*6,vel:(26+Math.min(36,farTempo*0.35))*(ouro?1.18:1)});
  }
  for(const b of farBarcos){
    if(b.bateu)continue;
    const angBarco=Math.atan2(b.y-FAR_LAMP.y,b.x-FAR_LAMP.x);
    b.luz=!b.guiado&&Math.abs(farDif(angBarco,farAng))<0.17;
    if(b.guiado){
      b.x+=b.dir*58*dt;
    }else{
      b.x+=b.dir*b.vel*dt*(b.luz?0.45:1);
      if(b.luz){
        b.progresso+=dt/(b.ouro?1.45:1.1);
        if(b.progresso>=1){
          b.guiado=true;b.dir*=-1;farGuiados++;
          const valor=b.ouro?500:250;farPts+=valor;som.fx('gema');
          farFx.push({at:performance.now(),txt:'+'+valor,x:b.x,y:b.y-52});
          farHud();
          if(farGuiados>=20){ /* 20 barcos: amanhece no porto */
            farAmanhecendo=true;farAmanhecerT=0;
            farMsg='Amanheceu no porto!';farMsgT=2;
            drawFar(t);requestAnimationFrame(tt=>farLoop(tt,gen));return;
          }
        }
      }else{
        b.progresso=Math.max(0,b.progresso-dt*0.22);
      }
      if(!b.guiado&&Math.abs(b.x-160)<52){
        b.bateu=true;farVidas--;som.fx('erro');
        farFx.push({at:performance.now(),txt:'Ai!',x:b.x,y:b.y-52,cor:'#e2543e'});
        farMsg='Barco nas pedras!';farMsgT=1.4;farHud();
        if(farVidas<=0){
          farFim('A luz se apagou!','Você guiou '+farGuiados+' barcos até o porto.');
          return;
        }
      }
    }
  }
  farBarcos=farBarcos.filter(b=>!b.bateu&&b.x>-70&&b.x<390);
  drawFar(t);
  requestAnimationFrame(tt=>farLoop(tt,gen));
}
function startFar(){
  farPts=0;farGuiados=0;farVidas=3;farOn=true;farPaused=false;farFx=[];
  farAng=Math.PI/2;farAlvoAng=Math.PI/2;farTempo=0;farBarcos=[];farSpawn=0.5;
  farAmanhecendo=false;farAmanhecerT=0;
  farMsg='Gire a luz até os barcos!';farMsgT=2.2;
  $('farOverlay').classList.add('hide');
  farHud();farLast=performance.now();
  const gen=++farGen;
  requestAnimationFrame(t=>farLoop(t,gen));
}
farHud();drawFar(0);
$('farStart').addEventListener('click',startFar);
function farApontar(e){
  const r=farCv.getBoundingClientRect();
  const x=(e.clientX-r.left)/r.width*320,y=(e.clientY-r.top)/r.height*403;
  let a=Math.atan2(y-FAR_LAMP.y,x-FAR_LAMP.x);
  if(a<0)a+=Math.PI*2;
  farAlvoAng=Math.max(0.22,Math.min(Math.PI-0.22,a));
}
farCv.addEventListener('pointerdown',e=>{e.preventDefault();farApontar(e)});
farCv.addEventListener('pointermove',e=>{if(e.buttons)farApontar(e)});
addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='a')farTeclas.esq=true;
  if(e.key==='ArrowRight'||e.key==='d')farTeclas.dir=true;
});
addEventListener('keyup',e=>{
  if(e.key==='ArrowLeft'||e.key==='a')farTeclas.esq=false;
  if(e.key==='ArrowRight'||e.key==='d')farTeclas.dir=false;
});
