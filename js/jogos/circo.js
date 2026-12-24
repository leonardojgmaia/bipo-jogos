/* Circo — equilibre-se na corda bamba contra o vento e atravesse a tenda */
const cirCv=$('cirCanvas'),cirCtx=cirCv.getContext('2d');
let cirPts=0,cirDist=0,cirVidas=3,cirOn=false,cirPaused=false,cirGen=0,cirLast=0;
let cirAng=0,cirVel=0,cirVento=0,cirVentoT=0,cirInput=0,cirTeclas={};
let cirMetro=0,cirTravessia=0,cirArgolas=[],cirProxArgola=10,cirFx=[],cirCaindo=0,cirMsg='',cirMsgT=0;
const CIR_LIMITE=0.66,CIR_TRAVESSIAS=3; /* 3 travessias de 40m = final com vitória */
function cirHud(){
  $('cirPoints').textContent=cirPts;
  $('cirDist').textContent=Math.floor(cirDist)+'m';
  $('cirLives').textContent=cirVidas;
  $('cirTrav').textContent=Math.min(CIR_TRAVESSIAS,cirTravessia+1)+'/'+CIR_TRAVESSIAS;
}
function drawCir(t){
  const dia=window.temaDia,now=t||0,c=cirCtx;
  /* interior da tenda: faixas convergindo para o topo */
  c.fillStyle=dia?'#f7e3c3':'#123b3f';c.fillRect(0,0,320,403);
  for(let i=-4;i<9;i++){
    c.fillStyle=i%2?(dia?'rgba(226,84,62,.30)':'rgba(226,84,62,.38)'):(dia?'rgba(255,246,221,.55)':'rgba(255,246,221,.10)');
    c.beginPath();c.moveTo(160,-30);c.lineTo(i*64,403);c.lineTo(i*64+32,403);c.closePath();c.fill();
  }
  if(dia){
    c.fillStyle='#ffe066';c.beginPath();c.arc(160,42,20,0,7);c.fill();
    c.strokeStyle='rgba(245,197,66,.8)';c.lineWidth=5;
    c.beginPath();c.arc(160,42,29,0,7);c.stroke();
  }else{
    c.fillStyle='#fff3c4';c.beginPath();c.arc(160,42,17,0,7);c.fill();
    c.fillStyle='#123b3f';c.beginPath();c.arc(169,36,14,0,7);c.fill();
    for(let i=0;i<26;i++){const x=(i*83)%320,y=(i*37)%120;
      c.globalAlpha=.35+((i*13)%10)/15;c.fillStyle='#fff3c4';
      c.beginPath();c.arc(x,y,1.5,0,7);c.fill()}
    c.globalAlpha=1;
  }
  /* luzes da tenda balançando com o vento */
  const balanco=cirVento*10+Math.sin(now/600)*3;
  c.strokeStyle=dia?'#b8860b':'#f5c542';c.lineWidth=2.5;
  c.beginPath();c.moveTo(6,86);c.quadraticCurveTo(160,132+balanco,314,86);c.stroke();
  const cores=['#ffe066','#37c8d9','#ff9a5a','#ff7aa8','#5de28c'];
  for(let i=0;i<9;i++){
    const u=i/8,x=6+u*308,y=86+Math.sin(u*Math.PI)*(40+balanco);
    c.fillStyle=cores[i%5];c.beginPath();c.arc(x,y,5.5,0,7);c.fill();
    if(!dia){c.globalAlpha=.3;c.beginPath();c.arc(x,y,11,0,7);c.fill();c.globalAlpha=1}
  }
  /* focos de luz */
  [[26,120],[294,120]].forEach(p=>{
    const g=c.createLinearGradient(p[0],p[1],160,258);
    g.addColorStop(0,dia?'rgba(255,240,170,.35)':'rgba(255,224,102,.4)');
    g.addColorStop(1,'rgba(255,224,102,0)');
    c.fillStyle=g;c.beginPath();c.moveTo(p[0],p[1]);
    c.lineTo(104,266);c.lineTo(216,266);c.closePath();c.fill();
  });
  /* rede de segurança e plateia */
  c.strokeStyle=dia?'rgba(90,58,20,.65)':'rgba(255,246,221,.55)';c.lineWidth=2;
  for(let x=18;x<320;x+=24){c.beginPath();c.moveTo(x,318);c.quadraticCurveTo(x+12,336,x+24,318);c.stroke()}
  c.beginPath();c.moveTo(14,318);c.quadraticCurveTo(160,352,306,318);c.stroke();
  c.fillStyle=dia?'#8a5a2b':'#0d2b2e';c.fillRect(0,356,320,47);
  for(let i=0;i<10;i++){
    const x=18+i*32,pula=Math.abs(Math.sin(now/300+i*1.3))*4;
    c.fillStyle=dia?'#5a3a14':'#081c1e';
    c.beginPath();c.arc(x,372-pula,11,0,7);c.fill();
    c.beginPath();c.ellipse(x,398-pula,15,13,0,Math.PI,0);c.fill();
  }
  /* plataformas de partida e de chegada: ela sai de uma e pisa na outra
     ao completar cada travessia (8px por metro, 40m por travessia) */
  const naTravessia=cirDist%40,platIdx=Math.floor(cirDist/40);
  [[160-naTravessia*8,platIdx],[160+(40-naTravessia)*8,platIdx+1]].forEach(([x,idx])=>{
    if(x<-60||x>380)return;
    const chegada=idx>0; /* toda plataforma depois da primeira é chegada */
    /* torre de apoio com escadinha */
    c.fillStyle='#6e451f';c.fillRect(x-5,248,10,74);
    c.strokeStyle='#8a5a2b';c.lineWidth=3;
    for(let dgr=0;dgr<4;dgr++){c.beginPath();
      c.moveTo(x-14,262+dgr*16);c.lineTo(x+14,262+dgr*16);c.stroke()}
    c.beginPath();c.moveTo(x-14,254);c.lineTo(x-14,322);
    c.moveTo(x+14,254);c.lineTo(x+14,322);c.stroke();
    /* tampo da plataforma, na altura da corda */
    c.fillStyle='#a06a35';c.fillRect(x-30,238,60,10);
    c.fillStyle='#c98f5a';c.fillRect(x-30,238,60,4);
    c.strokeStyle='#6e451f';c.lineWidth=2;c.strokeRect(x-30,238,60,10);
    /* bandeirinha: vermelha na partida, dourada na chegada */
    c.strokeStyle='#5a3a14';c.lineWidth=3;
    c.beginPath();c.moveTo(x+24,238);c.lineTo(x+24,204);c.stroke();
    c.fillStyle=chegada?'#f5c542':'#e2543e';
    c.beginPath();c.moveTo(x+24,204);c.lineTo(x+48,212);c.lineTo(x+24,220);
    c.closePath();c.fill();
    if(chegada){c.fillStyle='#ffe066';
      c.beginPath();c.arc(x+24,201,4,0,7);c.fill()}
  });
  /* corda bamba, vergando sob os pés */
  const verga=Math.sin(now/240)*1.5+Math.abs(cirAng)*7;
  c.strokeStyle=dia?'#5a3a14':'#ffe9b0';c.lineWidth=3.5;
  c.beginPath();c.moveTo(0,246);c.quadraticCurveTo(160,246+verga*2,320,246);c.stroke();
  /* argolas douradas a caminho */
  cirArgolas.forEach(a=>{
    const x=160+(a.dist-cirDist)*26;
    if(x<-30||x>350)return;
    c.strokeStyle='#f5c542';c.lineWidth=5;
    c.beginPath();c.arc(x,168,17,0,7);c.stroke();
    c.fillStyle='#ffe066';c.beginPath();c.arc(x,151,4,0,7);c.fill();
  });
  /* equilibrista com a vara */
  const queda=cirCaindo>0?(1-cirCaindo/0.95):0;
  const pesY=246+verga+queda*66;
  c.save();c.translate(160,pesY);c.rotate(cirAng+queda*Math.sign(cirAng||1)*1.1);
  const passoPerna=cirOn&&!cirCaindo?Math.sin(now/170)*7:0;
  c.strokeStyle='#f2c49b';c.lineWidth=6;c.lineCap='round';
  c.beginPath();c.moveTo(0,-34);c.lineTo(passoPerna,-2);c.stroke();
  c.beginPath();c.moveTo(0,-34);c.lineTo(-passoPerna,-2);c.stroke();
  c.fillStyle='#e2543e';
  c.beginPath();c.ellipse(passoPerna,0,7,3.5,0,0,7);c.ellipse(-passoPerna,0,7,3.5,0,0,7);c.fill();
  /* vestido */
  c.fillStyle='#7b2ff7';
  c.beginPath();c.moveTo(0,-76);c.lineTo(17,-30);c.quadraticCurveTo(0,-22,-17,-30);c.closePath();c.fill();
  c.fillStyle='#f5c542';c.fillRect(-8,-58,16,5);
  /* vara de equilíbrio com pesos */
  const varaY=-66;
  c.strokeStyle='#8a5a2b';c.lineWidth=4;
  c.beginPath();c.moveTo(-86,varaY+8);c.quadraticCurveTo(0,varaY-8,86,varaY+8);c.stroke();
  c.fillStyle='#37c8d9';
  c.beginPath();c.arc(-88,varaY+10,9,0,7);c.arc(88,varaY+10,9,0,7);c.fill();
  c.strokeStyle='#f2c49b';c.lineWidth=5.5;
  c.beginPath();c.moveTo(0,-70);c.lineTo(-34,varaY+2);c.stroke();
  c.beginPath();c.moveTo(0,-70);c.lineTo(34,varaY+2);c.stroke();
  /* cabeça anime com coque e laço */
  c.fillStyle='#f2c49b';c.beginPath();c.arc(0,-90,14,0,7);c.fill();
  c.fillStyle='#3a1c5e';c.beginPath();c.arc(0,-96,14.5,Math.PI,0);c.fill();
  c.beginPath();c.arc(0,-108,7,0,7);c.fill();
  c.fillStyle='#ff7aa8';
  c.beginPath();c.moveTo(0,-110);c.lineTo(-13,-118);c.lineTo(-12,-103);c.closePath();c.fill();
  c.beginPath();c.moveTo(0,-110);c.lineTo(13,-118);c.lineTo(12,-103);c.closePath();c.fill();
  c.fillStyle='#3a2a08';
  c.beginPath();c.arc(-5,-89,1.8,0,7);c.arc(5,-89,1.8,0,7);c.fill();
  c.strokeStyle='#3a2a08';c.lineWidth=1.6;
  c.beginPath();c.arc(0,-84,4,0.25,Math.PI-0.25);c.stroke();
  c.fillStyle='rgba(255,122,168,.65)';
  c.beginPath();c.ellipse(-9,-84,3.4,2.2,0,0,7);c.ellipse(9,-84,3.4,2.2,0,0,7);c.fill();
  c.restore();
  /* indicador de equilíbrio */
  if(cirOn&&!cirCaindo){
    c.fillStyle=dia?'rgba(58,42,8,.25)':'rgba(255,255,255,.25)';
    c.beginPath();c.roundRect(92,384,136,9,5);c.fill();
    c.fillStyle='#5de28c';c.beginPath();c.roundRect(146,384,28,9,5);c.fill();
    const mx=160+Math.max(-1,Math.min(1,cirAng/CIR_LIMITE))*64;
    c.fillStyle=Math.abs(cirAng)>0.45?'#e2543e':'#f5c542';
    c.beginPath();c.arc(mx,388.5,7,0,7);c.fill();
  }
  cirFx.forEach(f=>{
    const age=(performance.now()-f.at)/800;
    if(age<1){c.fillStyle=f.cor||(dia?'#8a5a00':'#ffe066');
      c.font='900 18px Cinzel,Georgia,serif';c.textAlign='center';
      c.fillText(f.txt,f.x,f.y-age*34)}
  });
  cirFx=cirFx.filter(f=>performance.now()-f.at<800);
  if(cirOn&&cirMsgT>0&&cirMsg){
    c.fillStyle=dia?'#3a2a08':'#fff3c4';
    c.font='900 16px Cinzel,Georgia,serif';c.textAlign='center';
    c.fillText(cirMsg,160,30);
  }
}
function cirFim(vitoria){
  cirOn=false;
  const r=store.saveScore('circo',cirPts);
  showEnd(vitoria?'Travessia completa!':'A rede salvou!',cirPts,r,()=>$('cirStart').click(),
    vitoria?'Você completou as 3 travessias da tenda!':
    'Você andou '+Math.floor(cirDist)+' metros na corda bamba.','circo');
  drawCir(performance.now());
}
function cirLoop(t,gen){
  if(!cirOn||cirPaused||gen!==cirGen)return;
  const dt=Math.min(0.05,(t-cirLast)/1000||0.016);cirLast=t;
  if(cirMsgT>0)cirMsgT-=dt;
  if(cirCaindo>0){
    cirCaindo-=dt;
    if(cirCaindo<=0){
      if(cirVidas<=0){cirFim();return}
      cirAng=0;cirVel=0;cirVento=0;cirVentoT=1.6;cirInput=0;
      cirMsg='De volta à corda!';cirMsgT=1.4;
    }
    drawCir(t);requestAnimationFrame(tt=>cirLoop(tt,gen));return;
  }
  /* rajadas de vento cada vez mais fortes */
  cirVentoT-=dt;
  if(cirVentoT<=0){
    cirVentoT=2.2+Math.random()*1.8;
    const forca=Math.min(1.15,0.45+cirTravessia*0.12+cirDist*0.0012);
    cirVento=(Math.random()*2-1)*forca;
    if(Math.abs(cirVento)>0.62){cirMsg=cirVento>0?'Vento para a direita!':'Vento para a esquerda!';cirMsgT=1.2}
  }
  let entrada=cirInput;
  if(cirTeclas.esq)entrada-=1;
  if(cirTeclas.dir)entrada+=1;
  entrada=Math.max(-1,Math.min(1,entrada));
  const acc=Math.sin(cirAng)*1.75+cirVento*0.62+entrada*2.5;
  cirVel+=acc*dt;
  cirVel*=Math.pow(0.35,dt);
  cirAng+=cirVel*dt;
  const vel=2.3+cirTravessia*0.22;
  cirDist+=vel*dt;
  while(Math.floor(cirDist)>cirMetro){cirMetro++;cirPts+=20}
  if(cirDist>=cirProxArgola){
    cirArgolas.push({dist:cirDist+7});
    cirProxArgola=cirDist+9+Math.random()*5;
  }
  cirArgolas=cirArgolas.filter(a=>{
    if(a.dist>cirDist)return true;
    if(Math.abs(cirAng)<0.2){
      cirPts+=200;som.fx('gema');
      cirFx.push({at:performance.now(),txt:'+200',x:160,y:140});
    }else{
      cirFx.push({at:performance.now(),txt:'Passou!',x:160,y:140,cor:'#e2543e'});
    }
    return false;
  });
  const trav=Math.floor(cirDist/40);
  if(trav>cirTravessia){
    cirTravessia=trav;cirPts+=1000;som.fx('perfeito');
    cirFx.push({at:performance.now(),txt:'Travessia +1000',x:160,y:120});
    cirMsg='Travessia completa!';cirMsgT=1.6;
    if(cirTravessia>=CIR_TRAVESSIAS){cirHud();cirFim(true);return}
  }
  cirHud();
  if(Math.abs(cirAng)>=CIR_LIMITE){
    cirVidas--;cirCaindo=0.95;som.fx('queda');
    cirMsg='Caiu na rede!';cirMsgT=1.4;cirHud();
  }
  drawCir(t);
  requestAnimationFrame(tt=>cirLoop(tt,gen));
}
function startCir(){
  cirPts=0;cirDist=0;cirVidas=3;cirOn=true;cirPaused=false;cirFx=[];
  cirAng=0;cirVel=0;cirVento=0;cirVentoT=2;cirInput=0;cirMetro=0;
  cirTravessia=0;cirArgolas=[];cirProxArgola=10;cirCaindo=0;
  cirMsg='Arraste para equilibrar!';cirMsgT=2.2;
  $('cirOverlay').classList.add('hide');
  cirHud();cirLast=performance.now();
  const gen=++cirGen;
  requestAnimationFrame(t=>cirLoop(t,gen));
}
cirHud();drawCir(0);
$('cirStart').addEventListener('click',startCir);
function cirApontar(e){
  const r=cirCv.getBoundingClientRect();
  const x=(e.clientX-r.left)/r.width*320;
  cirInput=Math.max(-1,Math.min(1,(x-160)/90));
}
cirCv.addEventListener('pointerdown',e=>{e.preventDefault();cirApontar(e)});
cirCv.addEventListener('pointermove',e=>{if(e.buttons)cirApontar(e)});
addEventListener('pointerup',()=>{cirInput=0});
addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='a')cirTeclas.esq=true;
  if(e.key==='ArrowRight'||e.key==='d')cirTeclas.dir=true;
});
addEventListener('keyup',e=>{
  if(e.key==='ArrowLeft'||e.key==='a')cirTeclas.esq=false;
  if(e.key==='ArrowRight'||e.key==='d')cirTeclas.dir=false;
});
