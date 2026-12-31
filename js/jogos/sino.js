/* Sino — os cinco sinos da torre da guilda tocam a canção da
   festa e o sineiro repete a melodia tocando nos sinos certos.
   São 10 canções, cada uma mais longa e mais rápida, com a
   melodia sorteada a cada partida (nunca repete a anterior).
   Nota certa +30 (50 notas no total) e canção sem erro +50,
   então o máximo é 50×30 + 10×50 = 2000. Errar tira 1 das
   3 vidas e a canção toca de novo; nota já pontuada não
   pontua outra vez. */
const sinCv=$('sinCanvas'),sinCtx=sinCv.getContext('2d');
const SIN_Cancoes=[3,3,4,4,5,5,6,6,7,7];
const SIN_NOTA=30,SIN_BONUS=50;
const SIN_SINOS=[
  {x:52,y:150,r:34,freq:523,cor:'#f5c542',escuro:'#b8860b'},
  {x:106,y:118,r:30,freq:587,cor:'#37c8d9',escuro:'#1b7f96'},
  {x:160,y:102,r:27,freq:659,cor:'#ff8fab',escuro:'#c94f78'},
  {x:214,y:118,r:30,freq:784,cor:'#9d5cff',escuro:'#6a2fd6'},
  {x:268,y:150,r:34,freq:880,cor:'#57d977',escuro:'#2e9e4f'}];
let sinPts=0,sinVidas=3,sinOn=false,sinPaused=false,sinGen=0,sinLast=0;
let sinRodada=0,sinMelodia=[],sinProgresso=0,sinPontuadas=0;
let sinFase='ouvindo',sinTimer=0,sinIndice=0,sinErrou=false;
let sinBalanco=[0,0,0,0,0],sinBrilho=[0,0,0,0,0],sinFx=[],sinFlutua=[];
let sinRepetir=false;
let sinMsg='',sinMsgT=0,sinFim=false,sinFimT=0,sinVenceu=false;
let sinAssinatura='';
function sinSortear(){
  for(let t=0;t<200;t++){
    const todas=SIN_Cancoes.map(n=>{
      const m=[];let anterior=-1;
      for(let i=0;i<n;i++){
        let s;do{s=Math.floor(Math.random()*5)}while(s===anterior);
        anterior=s;m.push(s);
      }
      return m;
    });
    const assinatura=todas.map(m=>m.join('')).join(';');
    if(assinatura===sinAssinatura)continue;
    sinAssinatura=assinatura;return todas;
  }
}
let sinTodas=[];
function sinHud(){
  $('sinPoints').textContent=sinPts;
  $('sinCancao').textContent=Math.min(sinRodada+1,10)+'/10';
  $('sinNotas').textContent=sinProgresso+'/'+
    (sinMelodia.length||SIN_Cancoes[0]);
  $('sinLives').textContent=sinVidas;
}
function sinAviso(txt){sinMsg=txt;sinMsgT=2.6}
function sinTocar(i){
  sinBalanco[i]=1;sinBrilho[i]=1;
  som.init();
  if(som.ctx&&!som.muted){
    const t=som.ctx.currentTime,f=SIN_SINOS[i].freq;
    som.nota(f,t,0.9,'sine',0.2);
    som.nota(f*2,t,0.5,'sine',0.07);
    som.nota(f*2.76,t,0.28,'sine',0.04);
  }
  const s=SIN_SINOS[i];
  for(let k=0;k<8;k++)sinFx.push({x:s.x,y:s.y+s.r*0.4,
    vx:(Math.random()-.5)*90,vy:-20-Math.random()*60,
    vida:.5+Math.random()*.4,r:1.4+Math.random()*2.2,cor:s.cor});
}
function sinOuvir(){
  sinFase='ouvindo';sinIndice=0;sinProgresso=0;
  sinTimer=0.7;sinHud();
  sinAviso('Ouça a canção '+(sinRodada+1)+' da torre...');
}
function sinNovaCancao(){
  sinMelodia=sinTodas[sinRodada];sinPontuadas=0;sinErrou=false;
  sinOuvir();
}
function sinTerminar(){
  sinOn=false;
  const r=store.saveScore('sino',sinPts);
  showEnd(sinVenceu?'A torre cantou!':'A canção parou!',
    sinPts,r,()=>$('sinStart').click(),
    sinVenceu?(sinPts===2000
      ?'As 10 canções sem um erro: a festa da guilda começou!'
      :'As 10 canções tocaram e a festa da guilda começou!')
      :'Os sinos silenciaram na canção '+(sinRodada+1)+
        '. A torre espera outra tentativa!',
    'sino');
}
function sinAcertouCancao(){
  let bonus=0;
  if(!sinErrou){bonus=SIN_BONUS;sinPts+=bonus}
  sinFlutua.push({x:160,y:250,t:bonus?'+'+bonus:'Canção completa!',
    vida:1.2});
  som.fx('par');sinHud();
  sinRodada++;
  if(sinRodada>=10){
    sinFim=true;sinVenceu=true;sinFimT=1.6;
    sinAviso('Feliz festa da guilda!');
    SIN_SINOS.forEach((s,i)=>setTimeout(()=>sinTocar(i),i*130));
  }else{
    sinFase='espera';sinTimer=1.1;sinRepetir=false;
    sinAviso('Canção '+(sinRodada)+' completa! Prepare-se...');
  }
}
function sinTocarJogador(i){
  if(!sinOn||sinPaused||sinFim)return;
  if(sinFase!=='jogando'){sinTocar(i);return}
  sinTocar(i);
  if(i===sinMelodia[sinProgresso]){
    sinProgresso++;
    if(sinProgresso>sinPontuadas){
      sinPontuadas=sinProgresso;sinPts+=SIN_NOTA;
      const s=SIN_SINOS[i];
      sinFlutua.push({x:s.x,y:s.y-46,t:'+'+SIN_NOTA,vida:0.9});
    }
    sinHud();
    if(sinProgresso>=sinMelodia.length)sinAcertouCancao();
  }else{
    sinVidas--;sinErrou=true;som.fx('erro');sinHud();
    if(sinVidas<=0){
      sinFim=true;sinVenceu=false;sinFimT=1.6;
      sinAviso('O sineiro se perdeu na melodia...');
    }else{
      sinAviso('Nota errada! Ouça a canção de novo.');
      sinFase='espera';sinTimer=1.0;sinRepetir=true;
    }
  }
}
function sinDesenharSino(c,s,i,now){
  const bal=Math.sin(now/90)*0.28*sinBalanco[i];
  c.save();c.translate(s.x,58);
  c.strokeStyle='#8a5a2b';c.lineWidth=5;c.lineCap='round';
  c.beginPath();c.moveTo(0,0);c.lineTo(0,s.y-58-s.r*0.72);c.stroke();
  c.translate(0,s.y-58);c.rotate(bal);
  if(sinBrilho[i]>0.05){
    c.fillStyle='rgba(255,233,168,'+(0.35*sinBrilho[i])+')';
    c.beginPath();c.arc(0,0,s.r*1.55,0,7);c.fill();
  }
  const g=c.createLinearGradient(-s.r,0,s.r,0);
  g.addColorStop(0,s.escuro);g.addColorStop(.45,s.cor);
  g.addColorStop(1,s.escuro);
  c.fillStyle=g;c.strokeStyle=s.escuro;c.lineWidth=2.4;
  c.beginPath();
  c.moveTo(-s.r*0.32,-s.r*0.78);
  c.quadraticCurveTo(0,-s.r*1.02,s.r*0.32,-s.r*0.78);
  c.quadraticCurveTo(s.r*0.52,-s.r*0.1,s.r*0.86,s.r*0.62);
  c.quadraticCurveTo(s.r*0.95,s.r*0.82,s.r*0.78,s.r*0.84);
  c.lineTo(-s.r*0.78,s.r*0.84);
  c.quadraticCurveTo(-s.r*0.95,s.r*0.82,-s.r*0.86,s.r*0.62);
  c.quadraticCurveTo(-s.r*0.52,-s.r*0.1,-s.r*0.32,-s.r*0.78);
  c.closePath();c.fill();c.stroke();
  c.fillStyle='rgba(255,255,255,.55)';
  c.beginPath();c.ellipse(-s.r*0.34,-s.r*0.25,s.r*0.16,s.r*0.42,
    .25,0,7);c.fill();
  c.fillStyle=s.escuro;
  c.fillRect(-s.r*0.82,s.r*0.52,s.r*1.64,4);
  c.beginPath();c.arc(0,s.r*0.98,6.5,0,7);c.fill();
  c.restore();
  /* número da tecla embaixo do sino */
  c.font='bold 13px Georgia';c.textAlign='center';
  c.fillStyle=window.temaDia?'#6e451f':'#ffe9a8';
  c.fillText(String(i+1),s.x,s.y+s.r+22);
}
function drawSin(t){
  const dia=window.temaDia,now=t||0,c=sinCtx;
  const g=c.createLinearGradient(0,0,0,403);
  if(dia){g.addColorStop(0,'#8fd0ff');g.addColorStop(.6,'#d8f2ff');
    g.addColorStop(1,'#eaf9e2')}
  else{g.addColorStop(0,'#0a2e3a');g.addColorStop(.6,'#123a4a');
    g.addColorStop(1,'#1a2a4a')}
  c.fillStyle=g;c.fillRect(0,0,320,403);
  if(dia){
    c.fillStyle='#ffe066';c.beginPath();c.arc(34,34,17,0,7);c.fill();
    c.strokeStyle='#f5c542';c.lineWidth=3.4;c.lineCap='round';
    for(let i=0;i<8;i++){const a=i*Math.PI/4+now/9000;
      c.beginPath();c.moveTo(34+Math.cos(a)*23,34+Math.sin(a)*23);
      c.lineTo(34+Math.cos(a)*30,34+Math.sin(a)*30);c.stroke()}
    c.fillStyle='rgba(255,255,255,.92)';
    [[252,36,32],[96,60,22]].forEach(n=>{
      c.beginPath();c.ellipse(n[0],n[1],n[2],9,0,0,7);c.fill()});
  }else{
    for(let i=0;i<60;i++){
      c.globalAlpha=.35+.65*Math.abs(Math.sin(now/1000+i*1.9));
      c.fillStyle='#dff4ff';
      c.beginPath();c.arc((i*61)%320,(i*47)%240,i%7===0?2:1.3,0,7);
      c.fill();
    }
    c.globalAlpha=1;
    c.beginPath();c.arc(290,36,14,0,7);c.fillStyle='#eef7ff';c.fill();
    c.fillStyle='#0a2e3a';c.beginPath();c.arc(297,31,11.5,0,7);c.fill();
  }
  /* telhados da vila embaixo */
  c.fillStyle=dia?'#7a9e57':'#14332e';
  c.fillRect(0,356,320,47);
  [[-10,330,90],[70,342,80],[150,328,96],[238,340,92]].forEach(casa=>{
    c.fillStyle=dia?'#e8dcc3':'#8a7a5e';
    c.fillRect(casa[0]+8,casa[1]+18,casa[2]-16,44);
    c.fillStyle=dia?'#b8574a':'#7a3a4a';
    c.beginPath();c.moveTo(casa[0],casa[1]+20);
    c.lineTo(casa[0]+casa[2]/2,casa[1]-8);
    c.lineTo(casa[0]+casa[2],casa[1]+20);c.closePath();c.fill();
    c.fillStyle=dia?'#8a5a2b':'#ffe9a8';
    c.fillRect(casa[0]+casa[2]/2-6,casa[1]+30,12,14);
  });
  /* torre da guilda atrás dos sinos */
  c.fillStyle=dia?'#cfc4ae':'#5e5a72';
  c.fillRect(118,64,84,292);
  c.strokeStyle=dia?'#9a8a6a':'#3a3650';c.lineWidth=2;
  c.strokeRect(118,64,84,292);
  c.fillStyle=dia?'#8a8f98':'#4a4664';
  for(let y=96;y<350;y+=34){
    c.beginPath();c.moveTo(118,y);c.lineTo(202,y);c.stroke();
  }
  c.fillStyle='#7b2ff7';
  c.beginPath();c.moveTo(106,66);c.lineTo(160,16);c.lineTo(214,66);
  c.closePath();c.fill();
  c.strokeStyle='#8a5a2b';c.lineWidth=3;c.lineCap='round';
  c.beginPath();c.moveTo(160,16);c.lineTo(160,4);c.stroke();
  c.fillStyle='#f5c542';
  c.beginPath();c.moveTo(160,4);c.lineTo(176,8);c.lineTo(160,12);
  c.closePath();c.fill();
  /* viga dos sinos */
  c.fillStyle='#8a5a2b';c.fillRect(14,50,292,10);
  c.fillStyle='#6e451f';c.fillRect(14,57,292,3);
  /* janela da torre com luz da festa */
  c.fillStyle=dia?'#8a5a2b':'#ffe9a8';
  c.beginPath();c.arc(160,300,15,Math.PI,0);c.lineTo(175,332);
  c.lineTo(145,332);c.closePath();c.fill();
  c.strokeStyle=dia?'#6e451f':'#b8860b';c.lineWidth=2.4;c.stroke();
  SIN_SINOS.forEach((s,i)=>sinDesenharSino(c,s,i,now));
  /* progresso da canção: bolinhas embaixo */
  if(sinMelodia.length){
    const total=sinMelodia.length,larg=total*22,x0=160-larg/2+11;
    for(let i=0;i<total;i++){
      c.beginPath();c.arc(x0+i*22,262,7,0,7);
      c.fillStyle=i<sinProgresso?'#57d977'
        :(dia?'rgba(110,69,31,.35)':'rgba(255,233,168,.35)');
      c.fill();
      c.strokeStyle=dia?'#6e451f':'#f5c542';c.lineWidth=1.8;c.stroke();
    }
  }
  sinFx.forEach(f=>{c.globalAlpha=Math.max(0,Math.min(1,f.vida*2));
    c.fillStyle=f.cor;c.beginPath();c.arc(f.x,f.y,f.r,0,7);c.fill()});
  c.globalAlpha=1;
  if(sinMsg&&sinMsgT>0){
    c.font='bold 13.5px Georgia';
    const larg=Math.min(306,c.measureText(sinMsg).width+26);
    c.fillStyle=dia?'rgba(255,246,221,.95)':'rgba(8,34,42,.92)';
    if(c.roundRect){c.beginPath();
      c.roundRect(160-larg/2,368,larg,26,13);c.fill()}
    else c.fillRect(160-larg/2,368,larg,26);
    c.strokeStyle='#f5c542';c.lineWidth=2;c.stroke();
    c.fillStyle=dia?'#6e451f':'#ffe9a8';c.textAlign='center';
    c.textBaseline='middle';c.fillText(sinMsg,160,382);
  }
  sinFlutua.forEach(f=>{c.globalAlpha=Math.max(0,Math.min(1,f.vida*1.6));
    c.font='bold 16px Georgia';c.textAlign='center';
    c.fillStyle='#ffe066';c.strokeStyle='#7a5a00';c.lineWidth=3;
    c.strokeText(f.t,f.x,f.y);c.fillText(f.t,f.x,f.y)});
  c.globalAlpha=1;
}
function sinLoop(t,gen){
  if(!sinOn||sinPaused||gen!==sinGen)return;
  const dt=Math.max(0,Math.min(.05,(t-sinLast)/1000||0));sinLast=t;
  if(sinMsgT>0)sinMsgT-=dt;
  for(let i=0;i<5;i++){
    sinBalanco[i]=Math.max(0,sinBalanco[i]-dt*0.9);
    sinBrilho[i]=Math.max(0,sinBrilho[i]-dt*1.6);
  }
  if(!sinFim){
    sinTimer-=dt;
    if(sinFase==='ouvindo'&&sinTimer<=0){
      if(sinIndice<sinMelodia.length){
        sinTocar(sinMelodia[sinIndice]);sinIndice++;
        sinTimer=Math.max(0.34,0.62-sinRodada*0.03);
      }else{
        sinFase='jogando';
        sinAviso('Sua vez: repita a canção nos sinos!');
      }
    }else if(sinFase==='espera'&&sinTimer<=0){
      if(sinRepetir)sinOuvir();else sinNovaCancao();
    }
  }
  sinFx=sinFx.filter(f=>{f.vida-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;
    f.vy+=130*dt;return f.vida>0});
  sinFlutua=sinFlutua.filter(f=>{f.vida-=dt;f.y-=30*dt;return f.vida>0});
  drawSin(t);
  if(sinFim){sinFimT-=dt;if(sinFimT<=0){sinTerminar();return}}
  requestAnimationFrame(tt=>sinLoop(tt,gen));
}
function sinComecar(){
  sinTodas=sinSortear();
  sinPts=0;sinVidas=3;sinRodada=0;sinFx=[];sinFlutua=[];
  sinBalanco=[0,0,0,0,0];sinBrilho=[0,0,0,0,0];
  sinFim=false;sinVenceu=false;
  sinNovaCancao();sinHud();
  sinOn=true;sinPaused=false;sinGen++;sinLast=performance.now();
  const gen=sinGen;requestAnimationFrame(t=>sinLoop(t,gen));
}
sinCv.addEventListener('pointerdown',e=>{
  if(!sinOn||sinPaused||sinFim)return;
  const r=sinCv.getBoundingClientRect();
  const x=(e.clientX-r.left)/r.width*320;
  const y=(e.clientY-r.top)/r.height*403;
  let melhor=-1,dist=1e9;
  SIN_SINOS.forEach((s,i)=>{
    const d=Math.hypot(x-s.x,y-s.y);
    if(d<dist){dist=d;melhor=i}
  });
  if(melhor>=0&&dist<SIN_SINOS[melhor].r+26)sinTocarJogador(melhor);
});
addEventListener('keydown',e=>{
  if(!sinOn||sinPaused||sinFim)return;
  const painel=document.querySelector('[data-panel="sino"]');
  if(!painel||!painel.classList.contains('active'))return;
  const n=parseInt(e.key,10);
  if(n>=1&&n<=5){e.preventDefault();sinTocarJogador(n-1)}
});
$('sinStart').addEventListener('click',()=>{
  $('sinOverlay').classList.add('hide');sinComecar()});
sinTodas=sinSortear();sinMelodia=sinTodas[0];sinHud();drawSin(0);
