// Mangueira: mire com esquerda/direita, forca com cima/baixo, evite os cachorros
const hcv=$('hoseCanvas'),hctx=hcv.getContext('2d');
let hoseOn=false,hosePaused=false,hoseAng=-0.75,hoseForce=0.65,hosePts=0,hoseT=60,hoseLast=0,hoseGen=0,hoseCool=0,dogs=[],hoseBark=0;
const HOSE_X=92,HOSE_Y=262;
function hoseJetLen(){return 55+hoseForce*185}
function hoseTarget(){
  const L=hoseJetLen();
  return {x:HOSE_X+Math.cos(hoseAng)*L,y:HOSE_Y+Math.sin(hoseAng)*L+30};
}
function hoseResetDogs(){
  dogs=[
    {x:36+Math.random()*70,y:42+Math.random()*26,c:'#ffffff',ear:'#d9d9d9',sp:50,sep:52+Math.random()*26,flip:1},
    {x:220+Math.random()*64,y:40+Math.random()*26,c:'#d99a4e',ear:'#a86a28',sp:56,sep:52+Math.random()*26,flip:-1},
    {x:120+Math.random()*80,y:36+Math.random()*24,c:'#c47f35',ear:'#8a5518',sp:62,sep:52+Math.random()*26,flip:1}];
}
function drawDog(d,t){
  const wag=Math.sin(t/90+d.x)*0.5;
  hctx.fillStyle='rgba(0,0,0,.18)';hctx.beginPath();hctx.ellipse(d.x,d.y+30,26,7,0,0,7);hctx.fill();
  hctx.save();hctx.translate(d.x,d.y);hctx.scale(d.flip||1,1);
  hctx.strokeStyle=d.c;hctx.lineWidth=5;hctx.lineCap='round';
  hctx.beginPath();hctx.moveTo(-20,2);hctx.quadraticCurveTo(-32,-6+wag*8,-30,-16+wag*10);hctx.stroke();
  hctx.fillStyle=d.c;
  hctx.beginPath();hctx.ellipse(0,4,23,15,0,0,7);hctx.fill();
  hctx.fillRect(-18,14,7,15);hctx.fillRect(10,14,7,15);
  hctx.beginPath();hctx.arc(24,-8,14,0,7);hctx.fill();
  hctx.beginPath();hctx.ellipse(36,-2,9,6.5,0,0,7);hctx.fill();
  hctx.fillStyle=d.ear;
  hctx.beginPath();hctx.moveTo(16,-20);hctx.quadraticCurveTo(8,-4,17,3);hctx.quadraticCurveTo(26,-6,25,-19);hctx.closePath();hctx.fill();
  hctx.fillStyle='#26200a';
  hctx.beginPath();hctx.arc(28,-11,2.4,0,7);hctx.fill();
  hctx.beginPath();hctx.arc(44,-4,2.8,0,7);hctx.fill();
  hctx.restore();
}
function drawHose(t){
  // quintal todo gramado em perspectiva: cerca no fundo, faixas de grama
  const grad=hctx.createLinearGradient(0,0,0,320);
  if(window.temaDia){grad.addColorStop(0,'#57b96b');grad.addColorStop(1,'#2f7d44')}else{grad.addColorStop(0,'#1e4d33');grad.addColorStop(1,'#123524')}
  hctx.fillStyle=grad;hctx.fillRect(0,0,320,320);
  hctx.fillStyle='rgba(255,255,255,.07)';
  [38,74,118,172,238].forEach((y,i)=>{if(i%2===0)hctx.fillRect(0,y,320,[30,36,44,56,72][i])});
  hctx.fillStyle='#a9743f';hctx.fillRect(0,0,320,26);
  hctx.fillStyle='#8a5a2b';
  for(let x=4;x<320;x+=26)hctx.fillRect(x,0,4,26);
  hctx.fillStyle='#2f7d44';
  [[18,34,20],[52,30,15],[286,32,19],[316,36,14]].forEach(([x,y,r])=>{hctx.beginPath();hctx.arc(x,y,r,0,7);hctx.fill()});
  hctx.fillStyle='#ffd93f';
  [[40,150],[290,120],[250,270],[120,90],[200,200]].forEach(([x,y])=>{hctx.beginPath();hctx.arc(x,y,3,0,7);hctx.fill()});
  const tg=hoseTarget(),L=hoseJetLen();
  for(let i=0;i<28;i++){
    const f=((t/420)+(i/28))%1;
    const px=HOSE_X+Math.cos(hoseAng)*L*f;
    const py=HOSE_Y+Math.sin(hoseAng)*L*f+f*f*30;
    const wob=Math.sin(t/70+i*2.1)*3*f;
    hctx.fillStyle=i%3?'rgba(55,200,217,.9)':'rgba(189,243,250,.95)';
    hctx.beginPath();hctx.arc(px-Math.sin(hoseAng)*wob,py+Math.cos(hoseAng)*wob,2.4+f*3.6,0,7);hctx.fill();
  }
  hctx.fillStyle='rgba(55,200,217,.55)';
  hctx.beginPath();hctx.ellipse(tg.x,tg.y,20,7,0,0,7);hctx.fill();
  hctx.strokeStyle='#e2543e';hctx.lineWidth=10;hctx.lineCap='round';
  hctx.beginPath();hctx.moveTo(HOSE_X-6,HOSE_Y+16);hctx.quadraticCurveTo(HOSE_X-58,HOSE_Y+42,-24,HOSE_Y+26);hctx.stroke();
  hctx.save();hctx.translate(HOSE_X,HOSE_Y);hctx.rotate(hoseAng);
  hctx.fillStyle='#c9a227';hctx.fillRect(-14,-12,36,24);
  hctx.fillStyle='#8a6d1a';hctx.fillRect(20,-8,16,16);
  hctx.restore();
  hctx.fillStyle='#5b3ea8';hctx.beginPath();hctx.arc(HOSE_X,HOSE_Y,13,0,7);hctx.fill();
  hctx.fillStyle='#f5c542';hctx.beginPath();hctx.arc(HOSE_X,HOSE_Y,6,0,7);hctx.fill();
  dogs.forEach(d=>drawDog(d,t));
  if(hoseCool>0){
    hctx.fillStyle='rgba(55,200,217,.35)';
    hctx.beginPath();hctx.arc(tg.x,tg.y-8,30+Math.sin(t/60)*5,0,7);hctx.fill();
  }
}
function hoseLoop(t,gen){
  if(!hoseOn||hosePaused||gen!==hoseGen)return;
  const dt=Math.min(.05,(t-hoseLast)/1000||0);hoseLast=t;
  hoseT-=dt;
  const tg=hoseTarget();
  const speedUp=1+(60-hoseT)/60*0.9;
  let caught=false;
  dogs.forEach(d=>{
    const dx=tg.x-d.x,dy=tg.y-d.y,dist=Math.hypot(dx,dy)||1;
    if(Math.abs(dx)>4)d.flip=dx<0?-1:1;
    const wob=Math.sin(t/300+d.sp)*14;
    d.x+=(dx/dist*d.sp*speedUp+(-dy/dist)*wob)*dt;
    d.y+=(dy/dist*d.sp*speedUp+(dx/dist)*wob)*dt;
    if(dist<34)caught=true;
  });
  for(let i=0;i<dogs.length;i++)for(let j=i+1;j<dogs.length;j++){
    const a=dogs[i],b=dogs[j],dx=b.x-a.x,dy=b.y-a.y,dist=Math.hypot(dx,dy)||1;
    const want=Math.max(a.sep,b.sep);
    if(dist<want){const push=(want-dist)/dist*dt*2.2;
      a.x-=dx*push;a.y-=dy*push;b.x+=dx*push;b.y+=dy*push;}
  }
  if(caught&&(!hoseCool||performance.now()-hoseBark>1400)){som.fx('latido');som.fx('agua');hoseBark=performance.now()}
  hoseCool=caught?1:0;
  if(!caught)hosePts+=dt*10;
  $('hosePoints').textContent=Math.floor(hosePts);
  $('hoseTime').textContent=Math.max(0,Math.ceil(hoseT));
  drawHose(t);
  if(hoseT<=0){hoseOn=false;
    const pts=Math.floor(hosePts),r=store.saveScore('mangueira',pts);
    showEnd('Fim da brincadeira!',pts,r,()=>startHose(),'Os cachorros estão molhados e felizes!','mangueira');
    return}
  requestAnimationFrame(tt=>hoseLoop(tt,gen));
}
function startHose(){
  hoseOn=true;hosePaused=false;hosePts=0;hoseT=60;hoseCool=0;hoseAng=-0.9;hoseForce=0.65;
  hoseResetDogs();hoseLast=performance.now();
  $('hosePoints').textContent=0;$('hoseTime').textContent=60;
  $('hoseOverlay').classList.add('hide');
  const gen=++hoseGen;
  requestAnimationFrame(t=>hoseLoop(t,gen));
}
function hoseControl(x,y){
  if(y<0)hoseForce=Math.min(1.25,hoseForce+0.2);
  else if(y>0)hoseForce=Math.max(0.1,hoseForce-0.2);
  else if(x<0)hoseAng=Math.max(-2.85,hoseAng-0.32);
  else if(x>0)hoseAng=Math.min(-0.3,hoseAng+0.32);
  if(!hoseOn)drawHose(performance.now());
}
hoseResetDogs();drawHose(0);
$('hoseStart').addEventListener('click',startHose);
document.querySelectorAll('[data-hdir]').forEach(b=>b.addEventListener('pointerdown',e=>{
  e.preventDefault();
  const [x,y]=b.dataset.hdir.split(',').map(Number);hoseControl(x,y);
}));
addEventListener('keydown',e=>{
  if(!hoseOn)return;
  const k={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
  if(k&&document.querySelector('[data-panel="mangueira"]').classList.contains('active')){
    hoseControl(k[0],k[1]);e.preventDefault();}
});

