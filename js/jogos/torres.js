/* Torres — empilhar pedras: toque para soltar a pedra que balanca na corda */
const tcv=$('towerCanvas'),tctx=tcv.getContext('2d');
const TW=320,TH=403,TBH=26;
const towerCores=[['#8d99c9','#5b6aa8'],['#4a7fb5','#2c4f78'],['#b03a5b','#7c2440'],['#c98f12','#8a5f08'],['#27ae70','#176b45'],['#9d5cff','#6335b8']];
let tower=[],towerPts=0,towerOn=false,towerPaused=false,towerGen=0,towerLast=0,towerCam=0,towerCamAlvo=0;
let pedra=null,pedraDir=1,pedraVel=95,caindo=[],poeira=[],towerFx=null,towerEstrelas=[];
for(let i=0;i<46;i++)towerEstrelas.push({x:Math.random()*TW,y:Math.random()*TH,r:Math.random()*1.6+.6});
function towerBase(){return[{x:85,w:150,c:0},{x:92,w:136,c:1}]}
function towerTopoY(){return TH-34-tower.length*TBH+towerCam}
function novaPedra(){
  const topo=tower[tower.length-1];
  pedra={x:0,w:topo.w,c:tower.length%towerCores.length,telhado:tower.length-2===31};
  pedraDir=Math.random()<.5?-1:1;
  pedra.x=pedraDir>0?0:TW-pedra.w;
  pedraVel=Math.min(265,95+tower.length*10);
}
function desenhaPedra(x,y,w,c,topo){
  const [claro,escuro]=towerCores[c%towerCores.length];
  tctx.fillStyle=claro;tctx.fillRect(x,y,w,TBH);
  tctx.fillStyle=escuro;tctx.fillRect(x,y+TBH-6,w,6);
  tctx.strokeStyle='rgba(18,12,38,.65)';tctx.lineWidth=2;tctx.strokeRect(x+1,y+1,w-2,TBH-2);
  tctx.strokeStyle='rgba(18,12,38,.35)';tctx.lineWidth=1.6;
  for(let bx=x+22;bx<x+w-8;bx+=26){tctx.beginPath();tctx.moveTo(bx,y+3);tctx.lineTo(bx,y+TBH-8);tctx.stroke()}
  if(w>=44){tctx.fillStyle='#ffe9a8';const wx=x+w/2-5;
    tctx.beginPath();tctx.moveTo(wx,y+20);tctx.lineTo(wx,y+11);tctx.quadraticCurveTo(wx+5,y+5,wx+10,y+11);tctx.lineTo(wx+10,y+20);tctx.closePath();tctx.fill()}
  if(topo&&w>=52){tctx.fillStyle=escuro;
    for(let bx=x+2;bx+12<=x+w;bx+=20)tctx.fillRect(bx,y-8,12,8)}
}
function desenhaTelhado(x,y,w){
  /* última peça: telhado que coroa a torre (base em y+TBH, cume acima) */
  const base=y+TBH,cume=y-20,cx=x+w/2;
  tctx.fillStyle='#b03a5b';
  tctx.beginPath();tctx.moveTo(x-8,base);tctx.lineTo(cx,cume);tctx.lineTo(x+w+8,base);
  tctx.closePath();tctx.fill();
  tctx.strokeStyle='#7c2440';tctx.lineWidth=2.5;tctx.stroke();
  /* fileiras de telhas */
  tctx.strokeStyle='rgba(124,36,64,.65)';tctx.lineWidth=2;
  [.32,.58,.84].forEach(f=>{
    const yy=cume+(base-cume)*f,meia=(w/2+8)*f;
    tctx.beginPath();tctx.moveTo(cx-meia,yy);tctx.lineTo(cx+meia,yy);tctx.stroke()});
  /* chaminé com fumacinha */
  if(w>=56){
    tctx.fillStyle='#8d99c9';tctx.fillRect(x+w-24,cume+16,13,24);
    tctx.fillStyle='#5b6aa8';tctx.fillRect(x+w-26,cume+13,17,6);
    tctx.fillStyle='rgba(255,255,255,.75)';
    tctx.beginPath();tctx.arc(x+w-17,cume+4,5,0,7);
    tctx.arc(x+w-12,cume-4,6.5,0,7);tctx.fill();
  }
  /* bandeirinha da guilda no cume */
  tctx.strokeStyle='#5a3a14';tctx.lineWidth=3;
  tctx.beginPath();tctx.moveTo(cx,cume);tctx.lineTo(cx,cume-17);tctx.stroke();
  tctx.fillStyle='#f5c542';
  tctx.beginPath();tctx.moveTo(cx,cume-17);tctx.lineTo(cx+22,cume-12);
  tctx.lineTo(cx,cume-7);tctx.closePath();tctx.fill();
  tctx.fillStyle='#7b2ff7';tctx.beginPath();tctx.arc(cx+7,cume-12,3,0,7);tctx.fill();
}
function drawTower(t){
  const grad=tctx.createLinearGradient(0,0,0,TH);
  if(window.temaDia){grad.addColorStop(0,'#7cc7ff');grad.addColorStop(.65,'#a8ddff');grad.addColorStop(1,'#e8f7ff')}else{grad.addColorStop(0,'#141b38');grad.addColorStop(.65,'#2a376e');grad.addColorStop(1,'#3a2766')}
  tctx.fillStyle=grad;tctx.fillRect(0,0,TW,TH);
  if(window.temaDia){
    tctx.fillStyle='rgba(255,224,102,.45)';tctx.beginPath();tctx.arc(282,52,30,0,7);tctx.fill();
    tctx.fillStyle='#ffe066';tctx.beginPath();tctx.arc(282,52,21,0,7);tctx.fill();
  }else{
    tctx.fillStyle='#fff3c4';
    towerEstrelas.forEach(e=>{const y=((e.y+towerCam*.35)%TH+TH)%TH;tctx.globalAlpha=.55+.45*Math.sin(t/700+e.x);tctx.beginPath();tctx.arc(e.x,y,e.r,0,7);tctx.fill()});
    tctx.globalAlpha=1;
    tctx.fillStyle='#f3e5c3';tctx.beginPath();tctx.arc(282,52,21,0,7);tctx.fill();
    tctx.fillStyle='#2a376e';tctx.beginPath();tctx.arc(274,46,18,0,7);tctx.fill();
  }
  /* castelos distantes */
  tctx.fillStyle=window.temaDia?'rgba(120,130,140,.55)':'rgba(18,12,38,.55)';
  [[-8,150,44],[268,168,52]].forEach(([x,h,w])=>{
    const gy=TH-34+towerCam*.55;
    tctx.fillRect(x,gy-h,w,h);tctx.fillRect(x+4,gy-h-16,12,16);tctx.fillRect(x+w-16,gy-h-16,12,16);
  });
  /* chao */
  const gy=TH-34+towerCam;
  if(gy<TH+40){tctx.fillStyle=window.temaDia?'#3f9e57':'#1c4d33';tctx.fillRect(0,gy,TW,TH-gy+40);
    tctx.fillStyle='#2f7d44';tctx.fillRect(0,gy,TW,8);
    tctx.fillStyle='#8a6a3a';tctx.fillRect(60,gy,200,10)}
  tower.forEach((b,i)=>{
    const by=TH-34-(i+1)*TBH+towerCam;
    if(b.telhado)desenhaTelhado(b.x,by,b.w);
    else desenhaPedra(b.x,by,b.w,b.c,i===tower.length-1&&!pedra);
  });
  if(pedra&&towerOn){
    const y=towerTopoY()-TBH-34+Math.sin(t/280)*3;
    tctx.strokeStyle='#c9a86a';tctx.lineWidth=3;tctx.setLineDash([6,5]);
    tctx.beginPath();tctx.moveTo(pedra.x+pedra.w/2,0);tctx.lineTo(pedra.x+pedra.w/2,y);tctx.stroke();tctx.setLineDash([]);
    tctx.fillStyle='#f5c542';tctx.beginPath();tctx.arc(pedra.x+pedra.w/2,y-2,5,0,7);tctx.fill();
    if(pedra.telhado)desenhaTelhado(pedra.x,y,pedra.w);
    else desenhaPedra(pedra.x,y,pedra.w,pedra.c,false);
    /* guia do encaixe */
    const topo=tower[tower.length-1];
    tctx.strokeStyle='rgba(245,197,66,.4)';tctx.lineWidth=2;tctx.setLineDash([4,5]);
    tctx.strokeRect(topo.x,towerTopoY()-TBH,topo.w,TBH);tctx.setLineDash([]);
  }
  caindo.forEach(f=>{tctx.save();tctx.translate(f.x+f.w/2,f.y+TBH/2);tctx.rotate(f.rot);
    if(f.telhado)desenhaTelhado(-f.w/2,-TBH/2,f.w);
    else desenhaPedra(-f.w/2,-TBH/2,f.w,f.c,false);tctx.restore()});
  poeira.forEach(d=>{tctx.fillStyle='rgba(243,229,195,'+Math.max(0,d.vida)+')';
    tctx.beginPath();tctx.arc(d.x,d.y,d.r,0,7);tctx.fill()});
  if(towerFx){const age=(performance.now()-towerFx.at)/500;
    if(age<1){tctx.strokeStyle='rgba(245,197,66,'+(1-age)+')';tctx.lineWidth=4;
      tctx.beginPath();tctx.arc(towerFx.x,towerFx.y,10+age*44,0,7);tctx.stroke();
      tctx.fillStyle='rgba(255,243,196,'+(1-age)+')';tctx.font='900 17px Cinzel,Georgia,serif';tctx.textAlign='center';
      tctx.fillText(towerFx.txt,towerFx.x,towerFx.y-24-age*26)}
    else towerFx=null}
}
function towerLoop(t,gen){
  if(!towerOn||towerPaused||gen!==towerGen)return;
  const dt=Math.min(.05,(t-towerLast)/1000||0);towerLast=t;
  if(pedra){
    pedra.x+=pedraDir*pedraVel*dt;
    if(pedra.x<=0){pedra.x=0;pedraDir=1}
    if(pedra.x+pedra.w>=TW){pedra.x=TW-pedra.w;pedraDir=-1}
  }
  caindo.forEach(f=>{f.vy+=620*dt;f.y+=f.vy*dt;f.x+=f.vx*dt;f.rot+=f.vr*dt});
  caindo=caindo.filter(f=>f.y<TH+60);
  poeira.forEach(d=>{d.x+=d.vx*dt;d.y+=d.vy*dt;d.vida-=dt*1.6});
  poeira=poeira.filter(d=>d.vida>0);
  towerCam+=(towerCamAlvo-towerCam)*Math.min(1,dt*5);
  drawTower(t);
  requestAnimationFrame(tt=>towerLoop(tt,gen));
}
function towerFim(){
  towerOn=false;pedra=null;
  const r=store.saveScore('torres',towerPts);
  
  showEnd('A torre ficou pronta!',towerPts,r,()=>$('towerStart').click(),
    'Sua torre chegou a '+(tower.length-2)+' andares.','torres');
  drawTower(performance.now());
}
function soltaPedra(){
  if(!towerOn||!pedra)return;
  const topo=tower[tower.length-1];
  const esq=Math.max(pedra.x,topo.x),dir=Math.min(pedra.x+pedra.w,topo.x+topo.w);
  const encaixe=dir-esq,y=towerTopoY()-TBH;
  if(encaixe<=4){
    som.fx('queda');
    caindo.push({x:pedra.x,y:y-34,w:pedra.w,c:pedra.c,telhado:pedra.telhado,vx:pedraDir*40,vy:0,rot:0,vr:pedraDir*1.6});
    pedra=null;
    const gen=towerGen;
    setTimeout(()=>{if(gen===towerGen&&towerOn)towerFim()},650);
    return;
  }
  const perfeito=Math.abs(pedra.x-topo.x)<=5;
  if(pedra.x<topo.x)caindo.push({x:pedra.x,y,w:topo.x-pedra.x,c:pedra.c,vx:-46,vy:0,rot:0,vr:-1.8});
  if(pedra.x+pedra.w>topo.x+topo.w)caindo.push({x:topo.x+topo.w,y,w:pedra.x+pedra.w-(topo.x+topo.w),c:pedra.c,vx:46,vy:0,rot:0,vr:1.8});
  const novo=perfeito?{x:topo.x,w:topo.w,c:pedra.c,telhado:pedra.telhado}
    :{x:esq,w:encaixe,c:pedra.c,telhado:pedra.telhado};
  tower.push(novo);
  const ganho=perfeito?30:10;towerPts+=ganho;
  $('towerPoints').textContent=towerPts;
  $('towerFloors').textContent=tower.length-2;
  som.fx(perfeito?'perfeito':'pedra');
  towerFx={x:novo.x+novo.w/2,y:y+TBH/2,at:performance.now(),txt:pedra.telhado?'Telhado posto!':(perfeito?'Perfeito! +30':'+10')};
  for(let i=0;i<12;i++)poeira.push({x:novo.x+Math.random()*novo.w,y:y+TBH,vx:(Math.random()-.5)*90,vy:-20-Math.random()*46,r:2+Math.random()*3.4,vida:.8});
  towerCamAlvo=Math.max(0,(tower.length-8)*TBH);
  if(tower.length-2>=32){ /* 32 andares: torre pronta, sem nova pedra */
    pedra=null;const gen=towerGen;
    setTimeout(()=>{if(gen===towerGen&&towerOn)towerFim()},650);
    return;
  }
  novaPedra();
}
function startTower(){
  tower=towerBase();towerPts=0;towerOn=true;towerPaused=false;towerCam=0;towerCamAlvo=0;
  caindo=[];poeira=[];towerFx=null;
  $('towerPoints').textContent=0;$('towerFloors').textContent=0;
  $('towerOverlay').classList.add('hide');
  novaPedra();towerLast=performance.now();
  const gen=++towerGen;
  requestAnimationFrame(t=>towerLoop(t,gen));
}
tower=towerBase();drawTower(0);
$('towerStart').addEventListener('click',startTower);
tcv.addEventListener('pointerdown',e=>{e.preventDefault();soltaPedra()});
addEventListener('keydown',e=>{
  if((e.key===' '||e.key==='Enter')&&towerOn&&document.querySelector('[data-panel="torres"]').classList.contains('active')){
    e.preventDefault();soltaPedra();}
});

