/* Jardim — ao amanhecer, as flores do jardim da guilda brotam
   nos 9 canteiros e a terra vai secando. Regar na hora certa
   (faixa dourada da barrinha, com a gota pulsando) faz a flor
   abrir grande; regar cedo abre flor menor e deixar secar
   murcha. São 20 flores sorteadas a cada partida (canteiro,
   cor, pétalas e tempo de secagem mudam; nunca repete a
   anterior): perfeita +100, boa +60, cedo +30, murcha 0,
   então o máximo é 20×100 = 2000. O sol (ou a lua) atravessa
   o céu conforme as flores se resolvem e a partida termina
   ao pôr do sol, com o jardim florido na cerca. */
const jarCv=$('jarCanvas'),jarCtx=jarCv.getContext('2d');
const JAR_TOTAL=20;
const JAR_CAN_X=[58,160,262],JAR_CAN_Y=[158,240,322];
const JAR_CORES=[
  ['#ff5f8f','#c94f78'],['#f5c542','#b8860b'],['#9d5cff','#6a2fd6'],
  ['#ff8a3d','#c65a1e'],['#37c8d9','#1b7f96'],['#ff6b6b','#c23a2e'],
  ['#f7f3e3','#c9b458'],['#57d977','#2e9e4f']];
let jarPts=0,jarOn=false,jarPaused=false,jarGen=0,jarLast=0;
let jarFlores=[],jarFila=[],jarResolvidas=0,jarPerfeitas=0;
let jarSpawnT=0,jarFx=[],jarFlutua=[],jarCerca=[];
let jarMsg='',jarMsgT=0,jarFim=false,jarFimT=0;
let jarAssinatura='';
function jarSortear(){
  for(let t=0;t<200;t++){
    const fila=[];
    for(let i=0;i<JAR_TOTAL;i++){
      fila.push({
        cor:Math.floor(Math.random()*JAR_CORES.length),
        petalas:[5,6,8][Math.floor(Math.random()*3)],
        /* seca mais rápido conforme o dia passa */
        duracao:Math.max(4.1,6.6-i*0.11)+(Math.random()-.5)*0.9,
        /* canteiro preferido sorteado; se ocupado, outro livre */
        pref:Math.floor(Math.random()*9)});
    }
    const assinatura=fila.map(f=>f.cor+','+f.petalas+','+f.pref)
      .join(';');
    if(assinatura===jarAssinatura)continue;
    jarAssinatura=assinatura;return fila;
  }
}
function jarHud(){
  $('jarPoints').textContent=jarPts;
  $('jarFlores').textContent=jarResolvidas+'/'+JAR_TOTAL;
}
function jarAviso(txt){jarMsg=txt;jarMsgT=2.6}
function jarCanteiroLivre(pref){
  const ocupados=new Set(jarFlores.map(f=>f.canteiro));
  if(!ocupados.has(pref))return pref;
  const livres=[];
  for(let i=0;i<9;i++)if(!ocupados.has(i))livres.push(i);
  if(!livres.length)return -1;
  return livres[Math.floor(Math.random()*livres.length)];
}
function jarBrotar(){
  if(!jarFila.length)return false;
  const maxAtivas=jarResolvidas<6?2:(jarResolvidas<14?3:4);
  if(jarFlores.filter(f=>f.estado==='crescendo').length>=maxAtivas)
    return false;
  const prox=jarFila[0],canteiro=jarCanteiroLivre(prox.pref);
  if(canteiro<0)return false;
  jarFila.shift();
  jarFlores.push({canteiro,cor:prox.cor,petalas:prox.petalas,
    idade:0,duracao:prox.duracao,estado:'crescendo',fimT:0,
    escala:1,balanco:Math.random()*6.28});
  return true;
}
function jarResolver(f,pontos){
  jarResolvidas++;jarPts+=pontos;
  f.estado=pontos>0?'florida':'murcha';f.fimT=1.25;
  f.escala=pontos>=100?1.25:(pontos>=60?1:(pontos>0?0.72:1));
  if(pontos>=100)jarPerfeitas++;
  if(pontos>0)jarCerca.push(f.cor);
  const x=JAR_CAN_X[f.canteiro%3],y=JAR_CAN_Y[(f.canteiro/3)|0];
  jarFlutua.push({x,y:y-58,t:pontos?'+'+pontos:'Murchou...',
    vida:1.05,cor:pontos>=100?'#ffe066':(pontos?'#dff4ff':'#c9b8a8')});
  jarHud();
  if(jarResolvidas>=JAR_TOTAL&&!jarFim){
    jarFim=true;jarFimT=1.9;
    jarAviso('O pôr do sol chegou ao jardim!');
  }
}
function jarRegar(i){
  if(!jarOn||jarPaused||jarFim)return;
  const f=jarFlores.find(fl=>fl.canteiro===i&&
    fl.estado==='crescendo');
  const x=JAR_CAN_X[i%3],y=JAR_CAN_Y[(i/3)|0];
  /* gotas do regador caindo no canteiro tocado */
  for(let k=0;k<14;k++)jarFx.push({
    x:x+(Math.random()-.5)*56,y:y-52+Math.random()*14,
    vx:(Math.random()-.5)*26,vy:70+Math.random()*60,
    vida:.42+Math.random()*.25,r:1.5+Math.random()*1.8,
    cor:'#7fd4ff'});
  som.fx('agua');
  if(!f)return;
  const seca=f.idade/f.duracao;
  const pontos=seca>=0.75?100:(seca>=0.45?60:30);
  if(pontos>=100)som.fx('perfeito');
  else if(pontos>=60)som.fx('gema');
  else som.fx('clique');
  jarResolver(f,pontos);
}
function jarTerminar(){
  jarOn=false;
  const r=store.saveScore('jardim',jarPts);
  showEnd(jarPts>=1000?'O jardim floresceu!':'A terra secou!',
    jarPts,r,
    ()=>$('jarStart').click(),
    jarPts===2000
      ?'As 20 flores regadas na hora certa: o jardim da guilda '+
        'virou um tapete de cores!'
      :jarPerfeitas+' de '+JAR_TOTAL+' flores perfeitas. '+
        'O jardim da guilda agradece a rega!',
    'jardim');
}
function jarDesenharFlor(c,f,now){
  const x=JAR_CAN_X[f.canteiro%3],y=JAR_CAN_Y[(f.canteiro/3)|0];
  const seca=f.estado==='crescendo'
    ?Math.min(1,f.idade/f.duracao):0;
  const murcha=f.estado==='murcha';
  const aberta=f.estado==='florida';
  const crescimento=f.estado==='crescendo'
    ?Math.min(1,f.idade/0.9):1;
  const tombo=murcha?0.55:(seca>0.75?(seca-0.75)*0.9:0);
  const bal=Math.sin(now/620+f.balanco)*0.05;
  const altura=(30+14*crescimento)*(aberta?f.escala:1);
  const hx=x+Math.sin(bal+tombo)*altura;
  const hy=y-8-Math.cos(bal+tombo)*altura;
  /* caule e folhas */
  c.strokeStyle=murcha?'#8a7a4a':'#2e9e4f';c.lineWidth=4;
  c.lineCap='round';
  c.beginPath();c.moveTo(x,y-4);
  c.quadraticCurveTo(x+Math.sin(bal)*altura*0.4,y-8-altura*0.55,
    hx,hy);c.stroke();
  c.fillStyle=murcha?'#a08c55':'#37b657';
  [[-1,0.42],[1,0.62]].forEach(l=>{
    const lx=x+Math.sin(bal)*altura*l[1]*0.5,
      ly=y-8-altura*l[1];
    c.save();c.translate(lx,ly);c.rotate(l[0]*0.7+bal);
    c.beginPath();c.ellipse(l[0]*9,0,10,4.6,0,0,7);c.fill();
    c.restore();
  });
  /* cabeça: botão fechado, flor aberta ou murcha */
  const cor=JAR_CORES[f.cor];
  const raio=(aberta?13*f.escala:8.5+3.5*crescimento);
  if(aberta||murcha){
    for(let p=0;p<f.petalas;p++){
      const a=p/f.petalas*6.283+bal;
      c.fillStyle=murcha?'#9a8a72':cor[0];
      c.beginPath();
      c.ellipse(hx+Math.cos(a)*raio*0.78,hy+Math.sin(a)*raio*0.78,
        raio*0.62,raio*0.4,a,0,7);c.fill();
      if(!murcha){
        c.strokeStyle=cor[1];c.lineWidth=1.4;c.stroke();
      }
    }
    c.fillStyle=murcha?'#6e5f43':'#ffe066';
    c.beginPath();c.arc(hx,hy,raio*0.42,0,7);c.fill();
    c.strokeStyle=murcha?'#57492f':'#b8860b';c.lineWidth=1.6;
    c.stroke();
  }else{
    /* botão: pétalas fechadas apontando para cima */
    for(let p=-1;p<=1;p++){
      c.fillStyle=cor[0];c.strokeStyle=cor[1];c.lineWidth=1.6;
      c.save();c.translate(hx,hy+4);c.rotate(p*0.42+bal);
      c.beginPath();c.ellipse(0,-raio*0.72,raio*0.44,raio*0.85,
        0,0,7);c.fill();c.stroke();c.restore();
    }
    c.fillStyle='#2e9e4f';
    c.beginPath();c.ellipse(hx,hy+5,7,4,0,0,7);c.fill();
  }
  /* barrinha da terra secando, com a faixa dourada no fim */
  if(f.estado==='crescendo'){
    const bx=x-32,by=y+22,bw=64;
    c.fillStyle='rgba(20,14,40,.55)';
    if(c.roundRect){c.beginPath();
      c.roundRect(bx-2,by-2,bw+4,10,5);c.fill()}
    else c.fillRect(bx-2,by-2,bw+4,10);
    c.fillStyle='#37b6d9';c.fillRect(bx,by,bw*0.45,6);
    c.fillStyle='#57d977';c.fillRect(bx+bw*0.45,by,bw*0.3,6);
    c.fillStyle='#f5c542';c.fillRect(bx+bw*0.75,by,bw*0.25,6);
    c.fillStyle='#ffffff';
    c.fillRect(bx+bw*Math.min(1,seca)-1.6,by-3,3.2,12);
    if(seca>=0.75){
      /* gota pulsando: é a hora certa de regar */
      const pulso=1+Math.sin(now/130)*0.18;
      c.save();c.translate(hx+22,hy-16);c.scale(pulso,pulso);
      c.fillStyle='#37b6d9';c.strokeStyle='#1b7f96';c.lineWidth=1.6;
      c.beginPath();c.moveTo(0,-9);
      c.quadraticCurveTo(7,1,5.4,5.4);
      c.quadraticCurveTo(3.4,9,0,9);
      c.quadraticCurveTo(-3.4,9,-5.4,5.4);
      c.quadraticCurveTo(-7,1,0,-9);c.fill();c.stroke();
      c.restore();
    }
  }
}
function drawJar(t){
  const dia=window.temaDia,now=t||0,c=jarCtx;
  const progresso=JAR_TOTAL?jarResolvidas/JAR_TOTAL:0;
  const g=c.createLinearGradient(0,0,0,403);
  if(dia){g.addColorStop(0,'#8fd0ff');g.addColorStop(.45,'#d8f2ff');
    g.addColorStop(.62,'#cdeec0');g.addColorStop(1,'#8fd47a')}
  else{g.addColorStop(0,'#101a3e');g.addColorStop(.45,'#1a2a4a');
    g.addColorStop(.62,'#14332e');g.addColorStop(1,'#1c4a34')}
  c.fillStyle=g;c.fillRect(0,0,320,403);
  /* sol/lua atravessando o céu conforme o dia passa */
  const astroX=34+progresso*252,
    astroY=66-Math.sin(progresso*Math.PI)*34;
  if(dia){
    c.fillStyle=progresso>0.8?'#ffb347':'#ffe066';
    c.beginPath();c.arc(astroX,astroY,17,0,7);c.fill();
    c.strokeStyle='#f5c542';c.lineWidth=3.4;c.lineCap='round';
    for(let i=0;i<8;i++){const a=i*Math.PI/4+now/9000;
      c.beginPath();c.moveTo(astroX+Math.cos(a)*23,
        astroY+Math.sin(a)*23);
      c.lineTo(astroX+Math.cos(a)*30,astroY+Math.sin(a)*30);
      c.stroke()}
    c.fillStyle='rgba(255,255,255,.92)';
    [[70,34,30],[238,26,36]].forEach(n=>{
      c.beginPath();c.ellipse(n[0],n[1],n[2],9,0,0,7);c.fill()});
  }else{
    for(let i=0;i<54;i++){
      c.globalAlpha=.3+.7*Math.abs(Math.sin(now/1000+i*1.9));
      c.fillStyle='#dff4ff';
      c.beginPath();c.arc((i*61)%320,(i*43)%120,
        i%7===0?2:1.3,0,7);c.fill();
    }
    c.globalAlpha=1;
    c.beginPath();c.arc(astroX,astroY,14,0,7);
    c.fillStyle='#eef7ff';c.fill();
    c.fillStyle='#101a3e';c.beginPath();
    c.arc(astroX+7,astroY-5,11.5,0,7);c.fill();
  }
  /* colinas e cerca do jardim */
  c.fillStyle=dia?'#7ec850':'#1c5a38';
  c.beginPath();c.moveTo(0,403);c.lineTo(0,128);
  c.quadraticCurveTo(90,104,180,122);
  c.quadraticCurveTo(260,136,320,120);c.lineTo(320,403);
  c.closePath();c.fill();
  c.strokeStyle=dia?'#ffffff':'#c9b8a8';c.lineWidth=4.4;
  c.lineCap='round';
  for(let x=14;x<320;x+=34){
    c.beginPath();c.moveTo(x,138);c.lineTo(x,112);c.stroke();
    c.beginPath();c.moveTo(x-4,116);c.lineTo(x,109);
    c.lineTo(x+4,116);c.stroke();
  }
  c.lineWidth=3.4;
  c.beginPath();c.moveTo(0,124);c.lineTo(320,124);c.stroke();
  /* fonte no canto, igual à capa */
  c.fillStyle=dia?'#37b6d9':'#2e8fb8';
  c.beginPath();c.ellipse(288,382,30,8,0,0,7);c.fill();
  c.fillStyle=dia?'#c9d2ee':'#8d99c9';
  c.fillRect(282,356,12,24);
  c.beginPath();c.ellipse(288,356,15,4.6,0,0,7);c.fill();
  c.strokeStyle=dia?'#37b6d9':'#7fd4ff';c.lineWidth=2.6;
  c.beginPath();c.moveTo(288,356);
  c.quadraticCurveTo(276,340,266,350);c.stroke();
  c.beginPath();c.moveTo(288,356);
  c.quadraticCurveTo(300,340,310,350);c.stroke();
  /* canteiros de terra (clareiam conforme a flor seca) */
  for(let i=0;i<9;i++){
    const x=JAR_CAN_X[i%3],y=JAR_CAN_Y[(i/3)|0];
    const f=jarFlores.find(fl=>fl.canteiro===i&&
      fl.estado==='crescendo');
    const seca=f?Math.min(1,f.idade/f.duracao):0;
    c.fillStyle=dia?'#5d8a3a':'#14502e';
    c.beginPath();c.ellipse(x,y+6,50,29,0,0,7);c.fill();
    c.fillStyle=seca>0.75?'#b08954':(seca>0.45?'#8a6238':'#6e4a26');
    c.beginPath();c.ellipse(x,y+3,45,25,0,0,7);c.fill();
    c.strokeStyle=dia?'#8a5a2b':'#4a3018';c.lineWidth=3;
    c.beginPath();c.ellipse(x,y+3,45,25,0,0,7);c.stroke();
    c.fillStyle='rgba(255,255,255,.16)';
    [[-24,-4],[6,8],[26,-8],[-8,-12]].forEach(p=>{
      c.beginPath();c.ellipse(x+p[0],y+3+p[1],7,3,0,0,7);c.fill()});
    c.font='bold 11px Georgia';c.textAlign='center';
    c.fillStyle=dia?'rgba(110,69,31,.75)':'rgba(255,233,168,.8)';
    c.fillText(String(i+1),x-40,y+24);
  }
  /* flores de trás para a frente */
  jarFlores.slice().sort((a,b)=>a.canteiro-b.canteiro)
    .forEach(f=>jarDesenharFlor(c,f,now));
  /* flores regadas enfeitando a cerca, embaixo */
  jarCerca.forEach((cor,i)=>{
    const x=18+i*14.4,y=392;
    c.fillStyle=JAR_CORES[cor][0];
    for(let p=0;p<5;p++){
      const a=p/5*6.283;
      c.beginPath();c.ellipse(x+Math.cos(a)*4.4,y+Math.sin(a)*4.4,
        3.6,2.4,a,0,7);c.fill();
    }
    c.fillStyle='#ffe066';c.beginPath();c.arc(x,y,2.4,0,7);c.fill();
  });
  jarFx.forEach(f=>{c.globalAlpha=Math.max(0,Math.min(1,f.vida*2.4));
    c.fillStyle=f.cor;c.beginPath();c.arc(f.x,f.y,f.r,0,7);c.fill()});
  c.globalAlpha=1;
  if(jarMsg&&jarMsgT>0&&!jarFim){
    c.font='bold 13.5px Georgia';
    const larg=Math.min(306,c.measureText(jarMsg).width+26);
    c.fillStyle=dia?'rgba(255,246,221,.95)':'rgba(10,26,46,.92)';
    if(c.roundRect){c.beginPath();
      c.roundRect(160-larg/2,368,larg,26,13);c.fill()}
    else c.fillRect(160-larg/2,368,larg,26);
    c.strokeStyle='#f5c542';c.lineWidth=2;c.stroke();
    c.fillStyle=dia?'#6e451f':'#ffe9a8';c.textAlign='center';
    c.textBaseline='middle';c.fillText(jarMsg,160,382);
  }
  jarFlutua.forEach(f=>{c.globalAlpha=Math.max(0,Math.min(1,f.vida*1.6));
    c.font='bold 16px Georgia';c.textAlign='center';
    c.fillStyle=f.cor;c.strokeStyle='#3a2766';c.lineWidth=3;
    c.strokeText(f.t,f.x,f.y);c.fillText(f.t,f.x,f.y)});
  c.globalAlpha=1;
}
function jarLoop(t,gen){
  if(!jarOn||jarPaused||gen!==jarGen)return;
  const dt=Math.max(0,Math.min(.05,(t-jarLast)/1000||0));jarLast=t;
  if(jarMsgT>0)jarMsgT-=dt;
  if(!jarFim){
    jarSpawnT-=dt;
    if(jarSpawnT<=0&&jarBrotar())
      jarSpawnT=Math.max(0.85,1.7-jarResolvidas*0.045);
    jarFlores.forEach(f=>{
      if(f.estado==='crescendo'){
        f.idade+=dt;
        if(f.idade>=f.duracao){
          som.fx('queda');jarResolver(f,0);
        }
      }
    });
  }
  jarFlores=jarFlores.filter(f=>{
    if(f.estado==='crescendo')return true;
    f.fimT-=dt;return f.fimT>0;
  });
  jarFx=jarFx.filter(f=>{f.vida-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;
    f.vy+=260*dt;return f.vida>0});
  jarFlutua=jarFlutua.filter(f=>{f.vida-=dt;f.y-=30*dt;return f.vida>0});
  drawJar(t);
  if(jarFim){jarFimT-=dt;if(jarFimT<=0){jarTerminar();return}}
  requestAnimationFrame(tt=>jarLoop(tt,gen));
}
function jarComecar(){
  jarFila=jarSortear();
  jarPts=0;jarFlores=[];jarResolvidas=0;jarPerfeitas=0;
  jarFx=[];jarFlutua=[];jarCerca=[];jarSpawnT=0;
  jarFim=false;jarHud();
  jarAviso('Regue quando a gota pulsar!');
  jarOn=true;jarPaused=false;jarGen++;jarLast=performance.now();
  const gen=jarGen;requestAnimationFrame(t=>jarLoop(t,gen));
}
jarCv.addEventListener('pointerdown',e=>{
  if(!jarOn||jarPaused||jarFim)return;
  const r=jarCv.getBoundingClientRect();
  const x=(e.clientX-r.left)/r.width*320;
  const y=(e.clientY-r.top)/r.height*403;
  let melhor=-1,dist=1e9;
  for(let i=0;i<9;i++){
    const d=Math.hypot(x-JAR_CAN_X[i%3],
      (y-JAR_CAN_Y[(i/3)|0]+16)*0.82);
    if(d<dist){dist=d;melhor=i}
  }
  if(melhor>=0&&dist<64)jarRegar(melhor);
});
addEventListener('keydown',e=>{
  if(!jarOn||jarPaused||jarFim)return;
  const painel=document.querySelector('[data-panel="jardim"]');
  if(!painel||!painel.classList.contains('active'))return;
  const n=parseInt(e.key,10);
  if(n>=1&&n<=9){e.preventDefault();jarRegar(n-1)}
});
$('jarStart').addEventListener('click',()=>{
  $('jarOverlay').classList.add('hide');jarComecar()});
jarFila=jarSortear();
/* cena de abertura: três flores abertas esperando o Começar */
jarFlores=[0,4,8].map((canteiro,i)=>({canteiro,cor:i*3,
  petalas:6,idade:0,duracao:6,estado:'florida',fimT:99,
  escala:1.15,balanco:i*2.1}));
jarHud();drawJar(0);
