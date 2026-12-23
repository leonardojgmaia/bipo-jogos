/* Ponte — segure para a tábua crescer, solte para atravessar o rio */
const ponCv=$('ponCanvas'),ponCtx=ponCv.getContext('2d');
let ponPts=0,ponTrav=0,ponVidas=3,ponOn=false,ponPaused=false,ponGen=0,ponLast=0;
let ponFase='espera',ponTabua=0,ponAng=0,ponHeroiX=0,ponQueda=0,ponFx=[],ponMsg='',ponMsgT=0;
let ponPilar={x:18,larg:64},ponProx={x:210,larg:52};
function ponHud(){$('ponPoints').textContent=ponPts;$('ponTrav').textContent=ponTrav;$('ponLives').textContent=ponVidas}
function ponNovoPilar(){
  const dist=105+Math.min(55,ponTrav*4)+Math.random()*45;
  ponProx={x:ponPilar.x+ponPilar.larg+dist,larg:Math.max(30,56-ponTrav*2-Math.random()*12)};
}
function drawPon(t){
  const dia=window.temaDia,now=t||0,c=ponCtx;
  const g=c.createLinearGradient(0,0,0,403);
  if(dia){g.addColorStop(0,'#aee6d8');g.addColorStop(.65,'#e8f7d8');g.addColorStop(1,'#bfe8d8')}
  else{g.addColorStop(0,'#3a1408');g.addColorStop(.6,'#7a2e0e');g.addColorStop(1,'#2b1006')}
  c.fillStyle=g;c.fillRect(0,0,320,403);
  if(dia){c.fillStyle='#ffe066';c.beginPath();c.arc(268,52,24,0,7);c.fill();
    c.fillStyle='rgba(255,255,255,.9)';
    [[60,54,38],[196,36,30]].forEach(p=>{c.beginPath();c.ellipse(p[0],p[1],p[2],12,0,0,7);c.fill()});
  }else{c.fillStyle='#f59e42';c.beginPath();c.arc(160,238,42,0,7);c.fill();
    c.fillStyle='rgba(255,243,196,.9)';
    for(let i=0;i<22;i++){c.beginPath();c.arc((i*71)%320,(i*29)%110,1.6,0,7);c.fill()}}
  /* montanhas ao fundo */
  c.fillStyle=dia?'#7fb069':'#241743';
  c.beginPath();c.moveTo(0,286);c.lineTo(58,196);c.lineTo(116,286);c.lineTo(178,214);c.lineTo(240,286);c.lineTo(320,226);c.lineTo(320,403);c.lineTo(0,403);c.closePath();c.fill();
  /* rio */
  c.fillStyle=dia?'#37a8c9':'#5c2a10';c.fillRect(0,318,320,85);
  c.strokeStyle=dia?'#bdf3fa':'#f5c542';c.lineWidth=3;c.lineCap='round';
  for(let i=0;i<3;i++){const y=338+i*22,off=((now/24)+i*47)%90;
    c.beginPath();for(let x=-90+off;x<330;x+=90){c.moveTo(x,y);c.quadraticCurveTo(x+22,y-7,x+45,y)}c.stroke()}
  const baseY=292;
  /* pilares de pedra */
  [ponPilar,ponProx].forEach((p,idx)=>{
    c.fillStyle=dia?'#9aa0a8':'#3a2a4a';c.fillRect(p.x,baseY,p.larg,403-baseY);
    c.fillStyle=dia?'#7d8590':'#2b1d3a';c.fillRect(p.x,baseY,p.larg,12);
    c.strokeStyle=dia?'rgba(58,42,8,.35)':'rgba(255,233,176,.3)';c.lineWidth=2;
    for(let y=baseY+30;y<403;y+=28){c.beginPath();c.moveTo(p.x+4,y);c.lineTo(p.x+p.larg-4,y);c.stroke()}
    if(idx===1){ /* centro dourado do próximo pilar */
      c.fillStyle='#f5c542';c.fillRect(p.x+p.larg/2-5,baseY,10,12);
    }
  });
  /* tábua */
  const origemX=ponPilar.x+ponPilar.larg;
  if(ponTabua>0){
    c.save();c.translate(origemX,baseY);c.rotate(ponAng);
    c.fillStyle='#a06a35';c.fillRect(0,-7,ponTabua,7);
    c.fillStyle='#7c4f22';for(let x=12;x<ponTabua;x+=22)c.fillRect(x,-7,3,7);
    c.restore();
  }
  /* aventureiro */
  const hx=ponHeroiX,hy=baseY+ponQueda;
  const passo=ponFase==='anda'?Math.sin(now/110)*6:0;
  c.strokeStyle='#3a2a08';c.lineWidth=5.5;c.lineCap='round';
  c.beginPath();c.moveTo(hx,hy-30);c.lineTo(hx+passo,hy-2);c.stroke();
  c.beginPath();c.moveTo(hx,hy-30);c.lineTo(hx-passo,hy-2);c.stroke();
  c.fillStyle='#2e7d46';c.beginPath();c.moveTo(hx,hy-62);c.lineTo(hx+14,hy-26);c.lineTo(hx-14,hy-26);c.closePath();c.fill();
  c.fillStyle='#f5c542';c.fillRect(hx-7,hy-42,14,5);
  c.strokeStyle='#f2c49b';c.lineWidth=5;
  c.beginPath();c.moveTo(hx,hy-56);c.lineTo(hx+16,hy-40+(ponFase==='cresce'?-14:0));c.stroke();
  c.beginPath();c.moveTo(hx,hy-56);c.lineTo(hx-14,hy-42);c.stroke();
  c.fillStyle='#f2c49b';c.beginPath();c.arc(hx,hy-72,13,0,7);c.fill();
  c.fillStyle='#e2543e';c.beginPath();c.moveTo(hx-15,hy-78);c.lineTo(hx+15,hy-78);c.lineTo(hx,hy-98);c.closePath();c.fill();
  c.fillStyle='#ffe066';c.beginPath();c.arc(hx,hy-98,4.5,0,7);c.fill();
  c.fillStyle='#3a2a08';c.beginPath();c.arc(hx+5,hy-71,1.8,0,7);c.fill();
  ponFx.forEach(f=>{const age=(performance.now()-f.at)/850;
    if(age<1){c.fillStyle=f.cor||(dia?'#8a5a00':'#ffe066');c.font='900 18px Cinzel,Georgia,serif';c.textAlign='center';c.fillText(f.txt,f.x,f.y-age*34)}});
  ponFx=ponFx.filter(f=>performance.now()-f.at<850);
  if(ponOn&&ponMsgT>0&&ponMsg){c.fillStyle=dia?'#3a2a08':'#fff3c4';c.font='900 16px Cinzel,Georgia,serif';c.textAlign='center';c.fillText(ponMsg,160,34)}
}
function ponFim(){
  ponOn=false;
  const r=store.saveScore('ponte',ponPts);
  showEnd('Caiu no rio!',ponPts,r,()=>$('ponStart').click(),
    'Você atravessou '+ponTrav+(ponTrav===1?' ponte':' pontes')+' da guilda.','ponte');
  drawPon(performance.now());
}
function ponLoop(t,gen){
  if(!ponOn||ponPaused||gen!==ponGen)return;
  const dt=Math.min(0.05,(t-ponLast)/1000||0.016);ponLast=t;
  if(ponMsgT>0)ponMsgT-=dt;
  if(ponFase==='cresce'){
    ponTabua=Math.min(280,ponTabua+dt*(120+ponTrav*5));
  }else if(ponFase==='deita'){
    ponAng=Math.min(Math.PI/2,ponAng+dt*2.6);
    if(ponAng>=Math.PI/2){ponFase='anda'}
  }else if(ponFase==='anda'){
    ponHeroiX+=dt*105;
    const fimTabua=ponPilar.x+ponPilar.larg+ponTabua;
    const destino=Math.min(fimTabua,ponProx.x+ponProx.larg/2);
    if(ponHeroiX>=destino){
      const pousou=fimTabua>=ponProx.x&&fimTabua<=ponProx.x+ponProx.larg;
      if(pousou){
        const centro=Math.abs(fimTabua-(ponProx.x+ponProx.larg/2))<=7;
        ponTrav++;ponPts+=50+(centro?30:0);
        som.fx(centro?'perfeito':'gema');
        ponFx.push({at:performance.now(),txt:centro?'Centro +80':'+50',x:ponProx.x+ponProx.larg/2,y:230});
        ponPilar={x:18,larg:64};ponHeroiX=58;ponTabua=0;ponAng=0;ponFase='espera';
        ponNovoPilar();ponMsg='Segure para a próxima!';ponMsgT=1.6;
      }else{
        ponFase='cai';ponMsg=fimTabua<ponProx.x?'Tábua curta!':'Tábua longa!';ponMsgT=1.6;
      }
      ponHud();
    }
  }else if(ponFase==='cai'){
    ponQueda+=dt*190;ponAng=Math.min(Math.PI/2+0.5,ponAng+dt*1.4);
    if(ponQueda>86){
      ponVidas--;som.fx('queda');ponHud();
      if(ponVidas<=0){ponFim();return}
      ponHeroiX=58;ponTabua=0;ponAng=0;ponQueda=0;ponFase='espera';
      ponMsg='De volta à margem!';ponMsgT=1.5;
    }
  }
  drawPon(t);
  requestAnimationFrame(tt=>ponLoop(tt,gen));
}
function startPon(){
  ponPts=0;ponTrav=0;ponVidas=3;ponOn=true;ponPaused=false;ponFx=[];
  ponFase='espera';ponTabua=0;ponAng=0;ponHeroiX=58;ponQueda=0;
  ponPilar={x:18,larg:64};ponNovoPilar();
  ponMsg='Segure para a tábua crescer!';ponMsgT=2.4;
  $('ponOverlay').classList.add('hide');
  ponHud();ponLast=performance.now();
  const gen=++ponGen;
  requestAnimationFrame(t=>ponLoop(t,gen));
}
ponHud();ponNovoPilar();drawPon(0);
$('ponStart').addEventListener('click',startPon);
function ponSegurar(e){if(e)e.preventDefault();
  if(ponOn&&!ponPaused&&ponFase==='espera'){ponFase='cresce';ponTabua=0;ponAng=-Math.PI/2}}
function ponSoltar(){if(ponOn&&ponFase==='cresce'){ponFase='deita';som.fx('clique')}}
ponCv.addEventListener('pointerdown',ponSegurar);
addEventListener('pointerup',ponSoltar);
addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat)ponSegurar(e)});
addEventListener('keyup',e=>{if(e.code==='Space')ponSoltar()});
