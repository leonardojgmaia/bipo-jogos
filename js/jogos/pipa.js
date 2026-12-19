/* Pipa — voe com a pipa da guilda e colete estrelas */
const kcv=$('kiteCanvas'),kctx=kcv.getContext('2d');
let pipaPts=0,pipaTempo=60,pipaX=160,pipaAlvo=160,pipaY=150,pipaAlvoY=150,pipaOn=false,pipaPaused=false,pipaGen=0,pipaLast=0;
let pipaStars=[],pipaClouds=[],pipaFx=[],pipaSpawn=0,pipaVento=0,pipaVentoT=0;
const pipaKeys={};
function drawKite(t){
  const dia=window.temaDia;
  const g=kctx.createLinearGradient(0,0,0,403);
  if(dia){g.addColorStop(0,'#7cc7ff');g.addColorStop(1,'#e8f7ff')}
  else{g.addColorStop(0,'#241743');g.addColorStop(1,'#3b2a6e')}
  kctx.fillStyle=g;kctx.fillRect(0,0,320,403);
  if(dia){kctx.fillStyle='#ffe066';kctx.beginPath();kctx.arc(278,46,22,0,7);kctx.fill()}
  else{
    kctx.fillStyle='#fff3c4';
    [[34,40],[92,26],[238,58],[300,110],[52,120]].forEach(p=>{
      kctx.beginPath();kctx.arc(p[0],p[1],2.2,0,7);kctx.fill()});
    kctx.beginPath();kctx.arc(282,48,20,0,7);kctx.fill();
    kctx.fillStyle='#241743';kctx.beginPath();kctx.arc(292,42,17,0,7);kctx.fill();
  }
  /* nuvens */
  pipaClouds.forEach(c=>{
    kctx.fillStyle=dia?'rgba(255,255,255,.92)':'rgba(91,58,143,.85)';
    kctx.beginPath();
    kctx.ellipse(c.x,c.y,34,17,0,0,7);
    kctx.ellipse(c.x-22,c.y+5,22,13,0,0,7);
    kctx.ellipse(c.x+22,c.y+5,24,14,0,0,7);
    kctx.fill();
  });
  /* colinas */
  kctx.fillStyle=dia?'#8fce62':'#2c1f57';
  kctx.beginPath();kctx.moveTo(0,403);kctx.quadraticCurveTo(80,336,170,372);
  kctx.quadraticCurveTo(250,402,320,366);kctx.lineTo(320,403);kctx.closePath();kctx.fill();
  kctx.fillStyle=dia?'#5da244':'#241743';
  kctx.beginPath();kctx.moveTo(0,403);kctx.quadraticCurveTo(110,366,210,392);
  kctx.quadraticCurveTo(270,406,320,390);kctx.lineTo(320,403);kctx.closePath();kctx.fill();
  /* linha da pipa */
  const ky=pipaY+Math.sin((t||0)/420)*8;
  kctx.strokeStyle=dia?'rgba(58,42,8,.65)':'rgba(255,243,196,.7)';
  kctx.lineWidth=2;kctx.beginPath();
  kctx.moveTo(160,403);kctx.quadraticCurveTo(160+(pipaX-160)*0.4,300,pipaX,ky+34);kctx.stroke();
  /* estrelas */
  pipaStars.forEach(st=>{
    kctx.save();kctx.translate(st.x,st.y);kctx.rotate((t||0)/600+st.giro);
    kctx.fillStyle='#ffd94d';kctx.strokeStyle='#b8860b';kctx.lineWidth=2;
    kctx.beginPath();
    for(let i=0;i<10;i++){
      const r=i%2?7:16,a=i*Math.PI/5-Math.PI/2;
      const px=Math.cos(a)*r,py=Math.sin(a)*r;
      i?kctx.lineTo(px,py):kctx.moveTo(px,py);
    }
    kctx.closePath();kctx.fill();kctx.stroke();kctx.restore();
  });
  /* pipa */
  kctx.save();kctx.translate(pipaX,ky);kctx.rotate(Math.sin((t||0)/500)*0.1+pipaVento*0.08);
  kctx.fillStyle='#e2543e';
  kctx.beginPath();kctx.moveTo(0,-42);kctx.lineTo(30,0);kctx.lineTo(0,34);kctx.lineTo(-30,0);kctx.closePath();kctx.fill();
  kctx.fillStyle='#f5c542';
  kctx.beginPath();kctx.moveTo(0,-42);kctx.lineTo(30,0);kctx.lineTo(0,0);kctx.closePath();kctx.fill();
  kctx.fillStyle='#37c8d9';
  kctx.beginPath();kctx.moveTo(0,34);kctx.lineTo(-30,0);kctx.lineTo(0,0);kctx.closePath();kctx.fill();
  kctx.strokeStyle=dia?'#3a2a08':'#fff3c4';kctx.lineWidth=2.4;
  kctx.beginPath();kctx.moveTo(0,-42);kctx.lineTo(0,34);kctx.moveTo(-30,0);kctx.lineTo(30,0);kctx.stroke();
  /* rabiola */
  kctx.strokeStyle=dia?'#3a2a08':'#fff3c4';kctx.beginPath();
  kctx.moveTo(0,34);kctx.quadraticCurveTo(12,58,-6,80);kctx.quadraticCurveTo(-18,96,-4,112);kctx.stroke();
  [['#e2543e',8,52],['#ffd94d',-8,74],['#37c8d9',-12,94]].forEach(b=>{
    kctx.fillStyle=b[0];
    kctx.beginPath();kctx.moveTo(b[1]-9,b[2]);kctx.lineTo(b[1]+9,b[2]);kctx.lineTo(b[1],b[2]+11);kctx.closePath();kctx.fill();
  });
  kctx.restore();
  /* efeitos */
  pipaFx.forEach(f=>{
    const age=(performance.now()-f.at)/600;
    if(age<1){
      kctx.fillStyle=dia?'#8a5a00':'#ffe066';
      kctx.font='900 18px Cinzel,Georgia,serif';kctx.textAlign='center';
      kctx.fillText(f.txt,f.x,f.y-age*30);
    }
  });
  pipaFx=pipaFx.filter(f=>performance.now()-f.at<600);
  /* vento */
  if(pipaOn&&pipaVento!==0){
    kctx.fillStyle=dia?'#3a2a08':'#fff3c4';
    kctx.font='900 16px Cinzel,Georgia,serif';kctx.textAlign='center';
    kctx.fillText(pipaVento>0?'Vento >>>':'<<< Vento',160,30);
  }
}
function pipaHud(){
  $('pipaPoints').textContent=pipaPts;
  $('pipaTime').textContent=Math.max(0,Math.ceil(pipaTempo))+'s';
}
function pipaFim(){
  pipaOn=false;
  const r=store.saveScore('pipa',pipaPts);
  showEnd('A pipa pousou!',pipaPts,r,()=>$('pipaStart').click(),
    'A pipa da guilda pousou depois de um belo voo.','pipa');
  drawKite(performance.now());
}
function pipaLoop(t,gen){
  if(!pipaOn||pipaPaused||gen!==pipaGen)return;
  const dt=Math.min(0.05,(t-pipaLast)/1000||0.016);pipaLast=t;
  pipaTempo-=dt;
  if(pipaTempo<=0){pipaTempo=0;pipaHud();pipaFim();return}
  /* vento muda de tempos em tempos */
  pipaVentoT-=dt;
  if(pipaVentoT<=0){pipaVentoT=4+Math.random()*4;pipaVento=[-1,0,0,1][Math.floor(Math.random()*4)]}
  if(pipaKeys.left)pipaAlvo-=230*dt;
  if(pipaKeys.right)pipaAlvo+=230*dt;
  if(pipaKeys.up)pipaAlvoY-=200*dt;
  if(pipaKeys.down)pipaAlvoY+=200*dt;
  pipaAlvo=Math.max(36,Math.min(284,pipaAlvo));
  pipaAlvoY=Math.max(70,Math.min(300,pipaAlvoY));
  /* vento empurra de verdade, e o alvo vai junto */
  pipaAlvo+=pipaVento*95*dt;
  pipaAlvo=Math.max(36,Math.min(284,pipaAlvo));
  pipaX+=(pipaAlvo-pipaX)*Math.min(1,dt*7)+pipaVento*70*dt;
  pipaX=Math.max(30,Math.min(290,pipaX));
  pipaY+=(pipaAlvoY-pipaY)*Math.min(1,dt*7);
  /* surgimento */
  pipaSpawn-=dt;
  if(pipaSpawn<=0){
    pipaSpawn=0.85;
    if(Math.random()<0.72)pipaStars.push({x:36+Math.random()*248,y:-24,vy:78+Math.random()*40,giro:Math.random()*3});
    else pipaClouds.push({x:40+Math.random()*240,y:-30,vy:56+Math.random()*30});
  }
  const ky=pipaY+Math.sin(t/420)*8;
  pipaStars.forEach(st=>{
    st.y+=st.vy*dt;
    if(!st.pega&&Math.abs(st.x-pipaX)<40&&Math.abs(st.y-ky)<46){
      st.pega=true;pipaPts+=20;som.fx('estrela');
      pipaFx.push({at:performance.now(),txt:'+20',x:st.x,y:st.y});
    }
  });
  pipaStars=pipaStars.filter(st=>!st.pega&&st.y<430);
  pipaClouds.forEach(c=>{
    c.y+=c.vy*dt;
    if(!c.bateu&&Math.abs(c.x-pipaX)<52&&Math.abs(c.y-ky)<36){
      c.bateu=true;pipaPts=Math.max(0,pipaPts-15);som.fx('erro');
      pipaFx.push({at:performance.now(),txt:'-15',x:c.x,y:c.y});
    }
  });
  pipaClouds=pipaClouds.filter(c=>c.y<450);
  pipaHud();drawKite(t);
  requestAnimationFrame(tt=>pipaLoop(tt,gen));
}
function startPipa(){
  pipaPts=0;pipaTempo=60;pipaX=160;pipaAlvo=160;pipaY=150;pipaAlvoY=150;pipaOn=true;pipaPaused=false;
  pipaStars=[];pipaClouds=[];pipaFx=[];pipaSpawn=0.3;pipaVento=0;pipaVentoT=5;
  $('pipaOverlay').classList.add('hide');
  pipaHud();pipaLast=performance.now();
  const gen=++pipaGen;
  requestAnimationFrame(t=>pipaLoop(t,gen));
}
drawKite(0);
$('pipaStart').addEventListener('click',startPipa);
function pipaMove(e){
  const r=kcv.getBoundingClientRect();
  pipaAlvo=(e.clientX-r.left)/r.width*320;
  pipaAlvoY=(e.clientY-r.top)/r.height*403;
}
kcv.addEventListener('pointerdown',e=>{e.preventDefault();pipaMove(e)});
kcv.addEventListener('pointermove',e=>{if(e.buttons)pipaMove(e)});
addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='a')pipaKeys.left=true;
  if(e.key==='ArrowRight'||e.key==='d')pipaKeys.right=true;
  if(e.key==='ArrowUp'||e.key==='w')pipaKeys.up=true;
  if(e.key==='ArrowDown'||e.key==='s')pipaKeys.down=true;
});
addEventListener('keyup',e=>{
  if(e.key==='ArrowLeft'||e.key==='a')pipaKeys.left=false;
  if(e.key==='ArrowRight'||e.key==='d')pipaKeys.right=false;
  if(e.key==='ArrowUp'||e.key==='w')pipaKeys.up=false;
  if(e.key==='ArrowDown'||e.key==='s')pipaKeys.down=false;
});
