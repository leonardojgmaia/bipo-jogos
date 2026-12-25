/* Vulcão — pule de saliência em saliência subindo a encosta, fugindo
   da lava que sobe e das brasas que caem, até fincar a bandeira na cratera. */
const vulCv=$('vulCanvas'),vulCtx=vulCv.getContext('2d');
const VUL_COLS=[64,160,256],VUL_META=40,VUL_PE=318;
let vulPts=0,vulDegrau=0,vulCol=1,vulVidas=3,vulOn=false,vulPaused=false;
let vulGen=0,vulLast=0,vulLavaY=403,vulInvuln=0,vulBrasas=[],vulBrasaT=2.2;
let vulFx=[],vulMsg='',vulMsgT=0,vulGemas={},vulPulo=null;
function vulHud(){$('vulPoints').textContent=vulPts;
  $('vulAltura').textContent=vulDegrau;$('vulVidas').textContent=vulVidas}
function vulNovaGema(passo){
  if(passo>0&&passo<VUL_META&&passo%4===0&&vulGemas[passo]===undefined)
    vulGemas[passo]=Math.floor(Math.random()*3);
}
function drawVul(t){
  const dia=window.temaDia,now=t||0,c=vulCtx;
  const g=c.createLinearGradient(0,0,0,403);
  if(dia){g.addColorStop(0,'#aee3f5');g.addColorStop(.55,'#d8f2e8');g.addColorStop(1,'#f7e3b0')}
  else{g.addColorStop(0,'#1d0f2e');g.addColorStop(.6,'#3a1d3a');g.addColorStop(1,'#571f1f')}
  c.fillStyle=g;c.fillRect(0,0,320,403);
  if(dia){c.fillStyle='#ffe066';c.beginPath();c.arc(282,42,20,0,7);c.fill();
    c.fillStyle='rgba(255,255,255,.92)';
    c.beginPath();c.ellipse(58,52,34,12,0,0,7);c.ellipse(84,44,24,10,0,0,7);c.fill();
  }else{c.fillStyle='#fff3c4';
    for(let i=0;i<24;i++){c.beginPath();c.arc((i*71)%320,(i*29)%130,1.7,0,7);c.fill()}
    c.beginPath();c.arc(42,40,14,0,7);c.fill();
    c.fillStyle='#1d0f2e';c.beginPath();c.arc(49,35,11,0,7);c.fill()}
  /* encosta do vulcão ocupando a cena, com rios de lava nas laterais */
  const desloc=vulPulo?vulPulo.prog*44:0;
  c.fillStyle=dia?'#8d99c9':'#3a2a4a';
  c.beginPath();c.moveTo(-30,403);c.lineTo(96,-20);c.lineTo(224,-20);
  c.lineTo(350,403);c.closePath();c.fill();
  c.fillStyle=dia?'rgba(255,255,255,.18)':'rgba(255,243,196,.08)';
  c.beginPath();c.moveTo(96,-20);c.lineTo(160,-20);c.lineTo(120,403);c.lineTo(-30,403);
  c.closePath();c.fill();
  /* textura de pedra rolando com a subida */
  c.fillStyle=dia?'rgba(58,42,106,.28)':'rgba(0,0,0,.3)';
  for(let i=0;i<26;i++){
    const y=((i*53+vulDegrau*44+desloc)%430)-14;
    const x=34+((i*97)%252);
    c.beginPath();c.ellipse(x,y,13+(i%4)*4,5,0.4,0,7);c.fill()}
  /* rios de lava descendo pelas bordas da encosta */
  [[26,1],[294,-1]].forEach(([x])=>{
    c.strokeStyle='#e2543e';c.lineWidth=11;c.lineCap='round';
    c.beginPath();c.moveTo(x,-10);
    for(let y=0;y<=403;y+=46)
      c.lineTo(x+Math.sin(y/38+now/700)*9,y);
    c.stroke();
    c.strokeStyle='#f5a542';c.lineWidth=4.5;
    c.beginPath();c.moveTo(x,-10);
    for(let y=0;y<=403;y+=46)
      c.lineTo(x+Math.sin(y/38+now/700)*9,y);
    c.stroke()});
  /* acampamento na base, só no comecinho da subida */
  if(vulDegrau<4){
    const y=368+vulDegrau*44+desloc;
    c.fillStyle='#2e7d46';
    c.beginPath();c.moveTo(18,y);c.lineTo(44,y-30);c.lineTo(70,y);c.closePath();c.fill();
    c.fillStyle='#1d5c33';
    c.beginPath();c.moveTo(44,y-30);c.lineTo(70,y);c.lineTo(44,y);c.closePath();c.fill();
    c.fillStyle='#f5c542';c.beginPath();c.arc(282,y-6,5,0,7);c.fill();
    c.strokeStyle='#8a5a2b';c.lineWidth=3;
    c.beginPath();c.moveTo(282,y);c.lineTo(282,y-16);c.stroke()}
  /* cratera com bandeira chegando no topo da subida */
  if(vulDegrau>=VUL_META-7){
    const y=VUL_PE-(VUL_META-vulDegrau)*44+desloc;
    c.fillStyle=dia?'#aab4cc':'#57406e';
    c.beginPath();c.ellipse(160,y+6,86,17,0,0,7);c.fill();
    c.fillStyle='#f59e42';
    c.beginPath();c.ellipse(160,y+4,58,11,0,0,7);c.fill();
    c.fillStyle='#ffe066';
    c.beginPath();c.ellipse(160,y+3,32,6,0,0,7);c.fill();
    c.strokeStyle='#5a3a14';c.lineWidth=4;
    c.beginPath();c.moveTo(232,y+2);c.lineTo(232,y-40);c.stroke();
    c.fillStyle='#7b2ff7';
    c.beginPath();c.moveTo(232,y-40);c.lineTo(258,y-32);c.lineTo(232,y-24);
    c.closePath();c.fill()}
  /* saliências de pedra, uma por coluna e degrau */
  for(let passo=Math.max(0,vulDegrau-2);passo<=Math.min(VUL_META,vulDegrau+7);passo++){
    const y=VUL_PE-(passo-vulDegrau)*44+desloc;
    if(y<-16||y>420)continue;
    VUL_COLS.forEach((x,col)=>{
      c.fillStyle=dia?'#6e7aa8':'#57406e';
      c.beginPath();c.roundRect(x-34,y,68,13,6);c.fill();
      c.fillStyle=dia?'#aab4cc':'#7a5c96';
      c.beginPath();c.roundRect(x-34,y,68,6,3);c.fill();
      if(vulGemas[passo]===col){
        const brilho=1+Math.sin(now/260+passo)*0.12;
        c.save();c.translate(x,y-13);c.scale(brilho,brilho);
        c.fillStyle='#37c8d9';
        c.beginPath();c.moveTo(0,-11);c.lineTo(8,0);c.lineTo(0,11);c.lineTo(-8,0);
        c.closePath();c.fill();
        c.fillStyle='#bdf3fa';
        c.beginPath();c.moveTo(0,-11);c.lineTo(8,0);c.lineTo(0,0);c.closePath();c.fill();
        c.restore()}
    });
  }
  /* sombras de aviso e brasas caindo da cratera */
  vulBrasas.forEach(b=>{
    const x=VUL_COLS[b.col];
    c.fillStyle='rgba(0,0,0,.35)';
    c.beginPath();c.ellipse(x,VUL_PE+8,17,5,0,0,7);c.fill();
    c.fillStyle='#e2543e';c.beginPath();c.arc(x,b.y,10,0,7);c.fill();
    c.fillStyle='#f5a542';c.beginPath();c.arc(x-3,b.y-3,5.5,0,7);c.fill();
    c.fillStyle='#ffe066';c.beginPath();c.arc(x-4,b.y-4,2.6,0,7);c.fill();
    c.strokeStyle='rgba(245,165,66,.65)';c.lineWidth=3;c.lineCap='round';
    c.beginPath();c.moveTo(x,b.y-12);c.lineTo(x+3,b.y-30);c.stroke()});
  /* aventureiro escalando */
  let px=VUL_COLS[vulCol],py=VUL_PE;
  if(vulPulo){
    px=vulPulo.deX+(VUL_COLS[vulCol]-vulPulo.deX)*vulPulo.prog;
    py=VUL_PE-Math.sin(vulPulo.prog*Math.PI)*34;
  }
  if(!(vulInvuln>0&&Math.floor(now/110)%2===0)){
    c.save();c.translate(px,py);
    c.fillStyle='#7b2ff7';
    c.beginPath();c.moveTo(-13,0);c.quadraticCurveTo(-15,-30,0,-36);
    c.quadraticCurveTo(15,-30,13,0);c.closePath();c.fill();
    c.fillStyle='#5b21c4';c.fillRect(-13,-8,26,8);
    c.fillStyle='#e2543e';c.fillRect(-19,-30,8,17);
    c.fillStyle='#f2c49b';c.beginPath();c.arc(0,-44,11,0,7);c.fill();
    c.fillStyle='#8a5a2b';
    c.beginPath();c.ellipse(0,-52,15,5,0,0,7);c.fill();
    c.beginPath();c.arc(0,-52,9,Math.PI,0);c.fill();
    c.fillStyle='#241457';
    c.beginPath();c.arc(-4,-44,1.8,0,7);c.arc(4,-44,1.8,0,7);c.fill();
    c.strokeStyle='#8a5a2b';c.lineWidth=3.4;c.lineCap='round';
    c.beginPath();c.moveTo(11,-26);c.lineTo(24,-40);c.stroke();
    c.strokeStyle='#8d99c9';c.lineWidth=4;
    c.beginPath();c.moveTo(15,-46);c.quadraticCurveTo(26,-48,30,-38);c.stroke();
    c.restore();
  }
  /* lava subindo por baixo */
  if(vulLavaY<403){
    c.fillStyle='#e2543e';
    c.beginPath();c.moveTo(0,403);c.lineTo(0,vulLavaY);
    for(let x=0;x<=320;x+=32)
      c.quadraticCurveTo(x+16,vulLavaY-9+Math.sin(now/240+x)*3,x+32,vulLavaY);
    c.lineTo(320,403);c.closePath();c.fill();
    c.fillStyle='#f5a542';
    for(let i=0;i<9;i++){
      const x=18+i*36+Math.sin(now/300+i*2)*5;
      const y=vulLavaY+14+((i*17)%26);
      if(y<400){c.beginPath();c.arc(x,y,4+(i%3)*2,0,7);c.fill()}}
  }
  vulFx.forEach(f=>{const age=(performance.now()-f.at)/900;
    if(age<1){c.fillStyle=f.cor||(dia?'#8a5a00':'#ffe066');
      c.font='900 19px Cinzel,Georgia,serif';c.textAlign='center';
      c.fillText(f.txt,f.x,f.y-age*36)}});
  vulFx=vulFx.filter(f=>performance.now()-f.at<900);
  if(vulOn&&vulMsgT>0&&vulMsg){c.fillStyle=dia?'#3a2a08':'#fff3c4';
    c.font='900 16px Cinzel,Georgia,serif';c.textAlign='center';
    c.fillText(vulMsg,160,26)}
}
function vulFim(venceu){
  vulOn=false;vulPulo=null;
  const r=store.saveScore('vulcao',vulPts);
  showEnd(venceu?'Cratera conquistada!':'A lava venceu!',vulPts,r,
    ()=>$('vulStart').click(),
    venceu?'Você fincou a bandeira da guilda no topo do vulcão!':
      'Você subiu '+vulDegrau+' saliências da encosta!','vulcao');
  drawVul(performance.now());
}
function vulPerderVida(motivo){
  if(vulInvuln>0||!vulOn)return;
  vulVidas--;vulHud();som.fx('erro');
  if(vulVidas<=0){vulFim(false);return}
  vulInvuln=1.6;vulMsg=motivo;vulMsgT=1.4;
}
function vulPular(dir){
  if(!vulOn||vulPaused||vulPulo)return;
  const novoCol=Math.max(0,Math.min(2,vulCol+dir));
  vulPulo={deX:VUL_COLS[vulCol],prog:0};
  vulCol=novoCol;vulDegrau++;vulPts+=10;
  vulLavaY=Math.min(403,vulLavaY+15);
  som.fx('virar');
  vulNovaGema(vulDegrau+6);
  if(vulGemas[vulDegrau]===vulCol){
    vulGemas[vulDegrau]=-1;vulPts+=50;som.fx('gema');
    vulFx.push({at:performance.now(),txt:'+50',x:VUL_COLS[vulCol],y:VUL_PE-58});
  }
  vulHud();
  if(vulDegrau>=VUL_META){
    vulPts+=250;vulHud();som.fx('perfeito');
    vulFx.push({at:performance.now(),txt:'Topo +250',x:160,y:120});
    setTimeout(()=>{if(vulOn)vulFim(true)},650);
  }
}
function vulLoop(t,gen){
  if(!vulOn||vulPaused||gen!==vulGen)return;
  const dt=Math.min(0.05,(t-vulLast)/1000||0.016);vulLast=t;
  if(vulMsgT>0)vulMsgT-=dt;
  if(vulInvuln>0)vulInvuln-=dt;
  if(vulPulo){
    vulPulo.prog+=dt/0.22;
    if(vulPulo.prog>=1)vulPulo=null;
  }
  /* a lava sobe sem parar, e mais rápido perto do topo */
  if(vulDegrau<VUL_META){
    vulLavaY-=(6.5+vulDegrau*0.28)*dt;
    if(vulLavaY<=VUL_PE+16){
      vulLavaY=392;
      vulPerderVida('A lava te alcançou!');
      if(!vulOn)return;
    }
    /* brasas caem da cratera, com sombra avisando a coluna */
    vulBrasaT-=dt;
    if(vulBrasaT<=0){
      vulBrasaT=Math.max(0.85,1.9-vulDegrau*0.025)+Math.random()*0.5;
      vulBrasas.push({col:Math.floor(Math.random()*3),y:-16,
        vy:215+vulDegrau*4+Math.random()*45});
    }
  }
  vulBrasas.forEach(b=>{b.y+=b.vy*dt});
  vulBrasas=vulBrasas.filter(b=>{
    if(b.y>VUL_PE+4){
      if(b.col===vulCol&&!vulPulo){
        vulPerderVida('Brasa na cabeça!');
      }else som.fx('pedra');
      return false;
    }
    return true;
  });
  if(!vulOn)return;
  drawVul(t);
  requestAnimationFrame(tt=>vulLoop(tt,gen));
}
function startVul(){
  vulPts=0;vulDegrau=0;vulCol=1;vulVidas=3;vulOn=true;vulPaused=false;
  vulLavaY=403;vulInvuln=0;vulBrasas=[];vulBrasaT=2.4;
  vulFx=[];vulGemas={};vulPulo=null;
  for(let p=4;p<=12;p++)vulNovaGema(p);
  vulMsg='Suba a encosta!';vulMsgT=2;
  $('vulOverlay').classList.add('hide');
  vulHud();vulLast=performance.now();
  const gen=++vulGen;
  requestAnimationFrame(t=>vulLoop(t,gen));
}
vulHud();drawVul(0);
$('vulStart').addEventListener('click',startVul);
/* tocar à esquerda/direita pula para aquela saliência; no meio, sobe reto */
vulCv.addEventListener('pointerdown',e=>{e.preventDefault();
  if(!vulOn||vulPaused)return;
  const r=vulCv.getBoundingClientRect();
  const x=(e.clientX-r.left)*320/r.width;
  vulPular(x<107?-1:(x>213?1:0));
});
addEventListener('keydown',e=>{
  if(!vulOn||vulPaused)return;
  if(e.code==='ArrowLeft'){e.preventDefault();vulPular(-1)}
  else if(e.code==='ArrowRight'){e.preventDefault();vulPular(1)}
  else if(e.code==='ArrowUp'||e.code==='Space'){e.preventDefault();vulPular(0)}});
