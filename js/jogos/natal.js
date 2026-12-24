/* Natal — jogo extra de Natal: o trenó voa sobre os telhados nevados da
   guilda; toque para soltar o presente e acertar a chaminé. O vento empurra
   o presente no ar. 12 presentes, o quinto e o décimo são dourados. */
const natCv=$('natCanvas'),natCtx=natCv.getContext('2d');
const NAT_TOTAL=12;
let natPts=0,natRestam=NAT_TOTAL,natOn=false,natPaused=false,natGen=0,natLast=0;
let natCasas=[],natPresente=null,natVento=0,natVentoT=0,natFx=[],natMsg='',natMsgT=0,natNeve=[];
function natHud(){$('natPoints').textContent=natPts;$('natPresentes').textContent=natRestam}
function natDourado(){return (NAT_TOTAL-natRestam+1)%5===0}
function natNovaCasa(x){
  const larg=86+Math.random()*44,alt=92+Math.random()*42;
  return {x:x,larg:larg,alt:alt,cor:['#7a4a6e','#4a5e8a','#8a4a3a','#3f6e5a','#6e5a2e'][Math.floor(Math.random()*5)],
    chamine:18+Math.random()*(larg-44),janela:Math.random()<0.75};
}
function natGerarCasas(){
  natCasas=[];let x=30;
  while(x<560){const c=natNovaCasa(x);natCasas.push(c);x+=c.larg+34+Math.random()*36}
}
function drawNat(t){
  const dia=window.temaDia,now=t||0,c=natCtx;
  const g=c.createLinearGradient(0,0,0,403);
  if(dia){g.addColorStop(0,'#bfe3ff');g.addColorStop(.7,'#e6f4ff');g.addColorStop(1,'#ffffff')}
  else{g.addColorStop(0,'#101e42');g.addColorStop(.7,'#1d3263');g.addColorStop(1,'#2b4476')}
  c.fillStyle=g;c.fillRect(0,0,320,403);
  if(dia){c.fillStyle='#ffe066';c.beginPath();c.arc(284,42,21,0,7);c.fill();
    c.strokeStyle='#f5c542';c.lineWidth=4;c.lineCap='round';
    for(let i=0;i<8;i++){const a=i*Math.PI/4+now/5000;
      c.beginPath();c.moveTo(284+Math.cos(a)*28,42+Math.sin(a)*28);
      c.lineTo(284+Math.cos(a)*37,42+Math.sin(a)*37);c.stroke()}
  }else{c.fillStyle='#fff3c4';
    for(let i=0;i<34;i++){c.beginPath();c.arc((i*53)%320,(i*29)%170,1.7,0,7);c.fill()}
    c.beginPath();c.arc(282,44,17,0,7);c.fill();
    c.fillStyle='#16264d';c.beginPath();c.arc(291,38,14,0,7);c.fill()}
  /* colinas nevadas ao fundo */
  c.fillStyle=dia?'#eef7ff':'#33507f';
  c.beginPath();c.moveTo(0,318);c.quadraticCurveTo(80,282,170,306);
  c.quadraticCurveTo(250,326,320,300);c.lineTo(320,403);c.lineTo(0,403);c.closePath();c.fill();
  /* pinheiros nevados */
  for(let i=0;i<5;i++){const x=((i*137+40-(now/38))%400+400)%400-40,y=330;
    c.fillStyle='#5a3a14';c.fillRect(x-3,y-12,6,14);
    c.fillStyle=dia?'#2e7d46':'#1e5d3a';
    c.beginPath();c.moveTo(x,y-64);c.lineTo(x+17,y-30);c.lineTo(x-17,y-30);c.closePath();c.fill();
    c.beginPath();c.moveTo(x,y-46);c.lineTo(x+21,y-12);c.lineTo(x-21,y-12);c.closePath();c.fill();
    c.fillStyle='#ffffff';
    c.beginPath();c.moveTo(x,y-64);c.lineTo(x+8,y-48);c.lineTo(x-8,y-48);c.closePath();c.fill();
    c.fillStyle=['#e2543e','#f5c542','#7b2ff7'][i%3];
    c.beginPath();c.arc(x-7,y-28,3,0,7);c.arc(x+8,y-20,3,0,7);c.fill()}
  /* casas com chaminé e luzinhas */
  natCasas.forEach(casa=>{
    const topo=403-casa.alt;
    c.fillStyle=casa.cor;c.fillRect(casa.x,topo+22,casa.larg,casa.alt-22);
    c.fillStyle=dia?'#8a4a3a':'#5a2e3a';
    c.beginPath();c.moveTo(casa.x-7,topo+24);c.lineTo(casa.x+casa.larg/2,topo-8);
    c.lineTo(casa.x+casa.larg+7,topo+24);c.closePath();c.fill();
    c.strokeStyle='#ffffff';c.lineWidth=5;c.lineCap='round';
    c.beginPath();c.moveTo(casa.x-7,topo+24);c.lineTo(casa.x+casa.larg/2,topo-8);
    c.lineTo(casa.x+casa.larg+7,topo+24);c.stroke();
    const chx=casa.x+casa.chamine,chy=topo-16;
    c.fillStyle='#9a5a4a';c.fillRect(chx,chy,18,30);
    c.fillStyle='#ffffff';c.fillRect(chx-2,chy-4,22,6);
    c.fillStyle='rgba(255,255,255,.55)';
    c.beginPath();c.arc(chx+9+Math.sin(now/700+casa.x)*3,chy-14-((now/26+casa.x)%18),5,0,7);c.fill();
    if(casa.janela){c.fillStyle='#ffe9a8';c.fillRect(casa.x+14,topo+44,17,21);
      c.strokeStyle='#5a3a14';c.lineWidth=2;c.strokeRect(casa.x+14,topo+44,17,21);
      c.beginPath();c.moveTo(casa.x+22.5,topo+44);c.lineTo(casa.x+22.5,topo+65);c.stroke()}
    c.fillStyle='#5a3a14';c.fillRect(casa.x+casa.larg-30,403-38,19,38);
    for(let i=0;i<6;i++){const lx=casa.x+4+i*(casa.larg-8)/5;
      c.fillStyle=['#e2543e','#f5c542','#57a64b','#4ab3e2'][i%4];
      c.beginPath();c.arc(lx,topo+28+Math.sin(i*1.4)*3,3.2,0,7);c.fill()}
  });
  c.fillStyle='#ffffff';c.fillRect(0,394,320,9);
  /* presente caindo */
  if(natPresente){const p=natPresente;
    c.save();c.translate(p.x,p.y);c.rotate(p.giro);
    c.fillStyle=p.dourado?'#f5c542':'#e2543e';c.fillRect(-11,-10,22,20);
    c.fillStyle=p.dourado?'#e2543e':'#f5c542';c.fillRect(-3,-10,6,20);c.fillRect(-11,-3,22,6);
    c.strokeStyle=p.dourado?'#e2543e':'#f5c542';c.lineWidth=3;
    c.beginPath();c.arc(-5,-13,5,0,7);c.arc(5,-13,5,0,7);c.stroke();
    c.restore()}
  /* trenó com rena voando */
  const sx=86,sy=104+Math.sin(now/380)*7;
  c.strokeStyle='#8a5a2b';c.lineWidth=3;
  c.beginPath();c.moveTo(sx+34,sy-2);c.lineTo(sx+86,sy-16);c.stroke();
  const rx=sx+104,ry=sy-22+Math.sin(now/380+1)*5,galope=Math.sin(now/130)*7;
  c.strokeStyle='#a06a35';c.lineWidth=5;c.lineCap='round';
  c.beginPath();c.moveTo(rx-8,ry+8);c.lineTo(rx-16+galope,ry+26);c.stroke();
  c.beginPath();c.moveTo(rx+14,ry+8);c.lineTo(rx+24-galope,ry+24);c.stroke();
  c.fillStyle='#b57e42';c.beginPath();c.ellipse(rx,ry,24,12,0,0,7);c.fill();
  c.beginPath();c.ellipse(rx+26,ry-13,10,8,-0.5,0,7);c.fill();
  c.strokeStyle='#8a5a2b';c.lineWidth=3.4;
  c.beginPath();c.moveTo(rx+28,ry-19);c.lineTo(rx+24,ry-36);c.moveTo(rx+25,ry-28);c.lineTo(rx+16,ry-34);
  c.moveTo(rx+33,ry-18);c.lineTo(rx+36,ry-34);c.moveTo(rx+35,ry-27);c.lineTo(rx+44,ry-31);c.stroke();
  c.fillStyle='#e2543e';c.beginPath();c.arc(rx+35,ry-10,4.4,0,7);c.fill();
  c.fillStyle='#3a2a08';c.beginPath();c.arc(rx+27,ry-15,2,0,7);c.fill();
  c.fillStyle='#f5c542';c.beginPath();c.arc(rx+12,ry-4,4,0,7);c.fill();
  /* corpo do trenó e Papai Noel da guilda */
  c.fillStyle='#c23a2e';
  c.beginPath();c.moveTo(sx-42,sy);c.quadraticCurveTo(sx+2,sy+20,sx+40,sy-4);
  c.lineTo(sx+34,sy-18);c.lineTo(sx-34,sy-16);c.closePath();c.fill();
  c.strokeStyle='#f5c542';c.lineWidth=4;
  c.beginPath();c.moveTo(sx-46,sy+12);c.quadraticCurveTo(sx,sy+26,sx+48,sy+6);
  c.quadraticCurveTo(sx+58,sy+2,sx+54,sy-8);c.stroke();
  c.fillStyle=natDourado()?'#f5c542':'#2e7d46';c.fillRect(sx-30,sy-30,20,17);
  c.fillStyle=natDourado()?'#e2543e':'#f5c542';c.fillRect(sx-23,sy-30,6,17);
  c.fillStyle='#c23a2e';c.beginPath();c.ellipse(sx+2,sy-24,15,17,0,0,7);c.fill();
  c.fillStyle='#ffffff';c.beginPath();c.ellipse(sx+8,sy-34,11,13,0.3,0,7);c.fill();
  c.fillStyle='#f2c49b';c.beginPath();c.arc(sx+5,sy-46,11,0,7);c.fill();
  c.fillStyle='#c23a2e';
  c.beginPath();c.moveTo(sx-7,sy-52);c.quadraticCurveTo(sx+8,sy-72,sx+26,sy-58);
  c.quadraticCurveTo(sx+12,sy-50,sx+16,sy-48);c.closePath();c.fill();
  c.fillStyle='#ffffff';c.fillRect(sx-8,sy-54,27,7);
  c.beginPath();c.arc(sx+26,sy-58,5,0,7);c.fill();
  c.fillStyle='#3a2a08';c.beginPath();c.arc(sx+10,sy-47,1.8,0,7);c.fill();
  /* neve caindo */
  natNeve.forEach(floco=>{c.fillStyle='rgba(255,255,255,.92)';
    c.beginPath();c.arc(floco.x,floco.y,floco.r,0,7);c.fill()});
  natFx.forEach(f=>{const age=(performance.now()-f.at)/950;
    if(age<1){c.fillStyle=f.cor||(dia?'#8a5a00':'#ffe066');
      c.font='900 19px Cinzel,Georgia,serif';c.textAlign='center';
      c.fillText(f.txt,f.x,f.y-age*36)}});
  natFx=natFx.filter(f=>performance.now()-f.at<950);
  if(natOn&&natMsgT>0&&natMsg){c.fillStyle=dia?'#3a2a08':'#fff3c4';
    c.font='900 16px Cinzel,Georgia,serif';c.textAlign='center';c.fillText(natMsg,160,26)}
}
function natFim(){
  natOn=false;
  const entregues=NAT_TOTAL-natRestam;
  const r=store.saveScore('natal',natPts);
  showEnd('Feliz Natal!',natPts,r,()=>$('natStart').click(),
    'Você soltou '+entregues+' presentes sobre a guilda!','natal');
  drawNat(performance.now());
}
function natLoop(t,gen){
  if(!natOn||natPaused||gen!==natGen)return;
  const dt=Math.min(0.05,(t-natLast)/1000||0.016);natLast=t;
  if(natMsgT>0)natMsgT-=dt;
  natVentoT-=dt;
  if(natVentoT<=0){natVentoT=3.2+Math.random()*2.4;natVento=(Math.random()*2-1)*46;
    if(natVento>26){natMsg='Vento empurrando!';natMsgT=1.2}
    else if(natVento<-26){natMsg='Vento contrário!';natMsgT=1.2}}
  const vel=58+(NAT_TOTAL-natRestam)*3.2;
  natCasas.forEach(casa=>casa.x-=vel*dt);
  natCasas=natCasas.filter(casa=>casa.x+casa.larg>-24);
  let ultima=natCasas[natCasas.length-1];
  while(!ultima||ultima.x+ultima.larg<540){
    const c=natNovaCasa(ultima?ultima.x+ultima.larg+34+Math.random()*36:540);
    natCasas.push(c);ultima=c}
  if(Math.random()<dt*26)natNeve.push({x:Math.random()*340-10,y:-6,r:1.4+Math.random()*2.4,
    vy:26+Math.random()*30});
  natNeve.forEach(f=>{f.y+=f.vy*dt;f.x+=(natVento*0.35+Math.sin(t/600+f.y/40)*9)*dt});
  natNeve=natNeve.filter(f=>f.y<410);
  if(natPresente){const p=natPresente;
    p.vy+=330*dt;p.vx+=(natVento-p.vx)*dt*0.9;
    p.x+=p.vx*dt;p.y+=p.vy*dt;p.giro+=dt*1.6;
    let resolveu=false;
    for(const casa of natCasas){
      const topo=403-casa.alt,chx=casa.x+casa.chamine+9,chy=topo-20;
      if(Math.abs(p.x-chx)<=10&&p.y>=chy&&p.y<=chy+24&&p.vy>0){
        const ganho=p.dourado?100:50;natPts+=ganho;
        som.fx(p.dourado?'perfeito':'gema');
        natFx.push({at:performance.now(),txt:(p.dourado?'Dourado +100':'+50'),x:chx,y:chy-16});
        natMsg='Entregue!';natMsgT=1.1;resolveu=true;break}
      if(p.x>casa.x-4&&p.x<casa.x+casa.larg+4&&p.y>topo-4&&p.y<403){
        som.fx('queda');natMsg='Caiu no telhado!';natMsgT=1.2;resolveu=true;break}
    }
    if(!resolveu&&p.y>=392){som.fx('queda');natMsg='Caiu na neve!';natMsgT=1.2;resolveu=true}
    if(resolveu){natPresente=null;natRestam--;natHud();
      if(natRestam<=0){natFim();return}}
  }
  drawNat(t);
  requestAnimationFrame(tt=>natLoop(tt,gen));
}
function startNat(){
  natPts=0;natRestam=NAT_TOTAL;natOn=true;natPaused=false;
  natPresente=null;natVento=0;natVentoT=2.4;natFx=[];natNeve=[];
  natGerarCasas();
  natMsg='Toque para soltar o presente!';natMsgT=2.4;
  $('natOverlay').classList.add('hide');
  natHud();natLast=performance.now();
  const gen=++natGen;
  requestAnimationFrame(t=>natLoop(t,gen));
}
natGerarCasas();natHud();drawNat(0);
$('natStart').addEventListener('click',startNat);
function natSoltar(e){if(e)e.preventDefault();
  if(!natOn||natPaused||natPresente||natRestam<=0)return;
  natPresente={x:86,y:118,vy:14,vx:26,dourado:natDourado(),giro:0};
  som.fx('clique')}
natCv.addEventListener('pointerdown',natSoltar);
addEventListener('keydown',e=>{
  if(e.code==='Space'&&natOn&&!natPaused){e.preventDefault();natSoltar(e)}});
