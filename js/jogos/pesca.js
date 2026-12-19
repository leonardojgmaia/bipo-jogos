/* Pesca — jogue a isca, espere o peixe e fisgue na hora certa */
const pesCv=$('pesCanvas'),pesCx=pesCv.getContext('2d');
let pesPts=0,pesPeixes=0,pesOn=false,pesPaused=false,pesGen=0,pesLast=0,pesFase='pronto',pesMsg='',pesMsgT=0;
let boiaX=200,boiaY=260,peixeSombra=[],pesForca=0,pesForcaDir=1,pesProgresso=0,pesPeixeAlvo=null;
function pesHud(){$('pesPoints').textContent=pesPts;$('pesCount').textContent=pesPeixes+'/10'}
function pesNovoPeixe(){peixeSombra=[];for(let i=0;i<4;i++)peixeSombra.push({x:40+Math.random()*240,y:215+Math.random()*120,v:(Math.random()<.5?-1:1)*(16+Math.random()*18),vy:(Math.random()-.5)*22,s:.7+Math.random()*.8,assustado:0})}
function drawPes(t){
  const dia=window.temaDia,c=pesCx;
  c.fillStyle=dia?'#7cc7ff':'#241743';c.fillRect(0,0,320,403);
  if(dia){c.fillStyle='#ffe066';c.beginPath();c.arc(272,48,24,0,7);c.fill()}
  else{c.fillStyle='#f7ead0';c.beginPath();c.arc(272,48,20,0,7);c.fill();
    c.fillStyle='#fff6dd';[[40,36],[90,60],[150,30],[210,66]].forEach(s=>{c.beginPath();c.arc(s[0],s[1],2.4,0,7);c.fill()})}
  c.fillStyle=dia?'#5da244':'#1c4d33';c.beginPath();c.ellipse(60,178,130,42,0,Math.PI,0);c.fill();
  c.beginPath();c.ellipse(280,182,120,38,0,Math.PI,0);c.fill();
  const g=c.createLinearGradient(0,170,0,403);
  g.addColorStop(0,dia?'#37a8d9':'#1d4a7a');g.addColorStop(1,dia?'#1d6a9a':'#122c4d');
  c.fillStyle=g;c.fillRect(0,170,320,233);
  c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=2;
  for(let i=0;i<5;i++){c.beginPath();c.arc(50+i*58,205+(i%3)*52,16,0.15*Math.PI,0.85*Math.PI);c.stroke()}
  peixeSombra.forEach(p=>{c.save();c.translate(p.x,p.y);c.scale((p.v>0?1:-1)*p.s,p.s);
    c.fillStyle=p===pesPeixeAlvo?'rgba(255,180,40,.75)':'rgba(10,30,60,.45)';
    c.beginPath();c.ellipse(0,0,22,9,0,0,7);c.fill();
    c.beginPath();c.moveTo(-20,0);c.lineTo(-34,-10);c.lineTo(-34,10);c.closePath();c.fill();c.restore()});
  c.fillStyle='#8a5a2b';c.fillRect(0,330,96,14);c.fillRect(10,344,12,40);c.fillRect(70,344,12,40);
  c.strokeStyle='#5a3a14';c.lineWidth=5;c.beginPath();c.moveTo(58,332);c.quadraticCurveTo(110,220,boiaX,boiaY-46);c.stroke();
  c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=1.6;c.beginPath();c.moveTo(boiaX,boiaY-46);c.lineTo(boiaX,boiaY);c.stroke();
  if(pesFase!=='pronto'){
    c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=2.5;
    const onda=(t/600)%1;
    c.beginPath();c.ellipse(boiaX,boiaY+9,14+onda*22,4+onda*7,0,0,7);c.stroke();
    c.strokeStyle='rgba(255,255,255,.4)';
    c.beginPath();c.ellipse(boiaX,boiaY+9,26+onda*22,8+onda*7,0,0,7);c.stroke();
  }
  const mergulho=pesFase==='mordida'?7:Math.sin(t/280)*2.5;
  c.fillStyle='#e2543e';c.beginPath();c.arc(boiaX,boiaY+mergulho,9,Math.PI,0);c.fill();
  c.fillStyle='#fff6dd';c.beginPath();c.arc(boiaX,boiaY+mergulho,9,0,Math.PI);c.fill();
  if(pesFase==='pronto'&&pesOn&&performance.now()>=pesMsgT){
    c.fillStyle='#ffd94d';c.font='bold 20px Georgia';c.textAlign='center';
    c.fillText('Toque para jogar a isca',160,120);
  }
  if(pesFase==='mordida'){
    c.fillStyle='#ffd94d';c.font='bold 44px Georgia';c.textAlign='center';c.fillText('!',boiaX,boiaY-58);
    c.strokeStyle='rgba(255,217,77,.8)';c.lineWidth=3;c.beginPath();c.ellipse(boiaX,boiaY+8,26,8,0,0,7);c.stroke();
  }
  if(pesFase==='fisgando'){
    c.fillStyle='rgba(29,17,64,.9)';c.beginPath();c.roundRect(35,96,250,74,14);c.fill();
    c.fillStyle='#fff6dd';c.font='bold 17px Georgia';c.textAlign='center';
    c.fillText('Toque no verde! ('+pesProgresso+'/3)',160,120);
    c.fillStyle='#e2543e';c.fillRect(55,132,210,18);
    c.fillStyle='#f5c542';c.fillRect(105,132,110,18);
    c.fillStyle='#3f9e57';c.fillRect(138,132,44,18);
    c.fillStyle='#fff';c.fillRect(55+pesForca*210-3,128,6,26);
  }
  if(pesMsg&&performance.now()<pesMsgT){
    c.fillStyle='#ffd94d';c.font='bold 20px Georgia';c.textAlign='center';c.fillText(pesMsg,160,120);
  }
}
function pesLoop(t,gen){
  if(gen!==pesGen||!pesOn||pesPaused)return;
  const dt=Math.min(.05,(t-pesLast)/1000||0);pesLast=t;
  peixeSombra.forEach(p=>{
    if(p.assustado>0){p.assustado-=dt;p.x+=(p.x<boiaX?-1:1)*90*dt;p.y+=(p.y<boiaY?-1:1)*40*dt}
    else if(pesFase==='espera'){
      const dx=boiaX-p.x,dy=boiaY-p.y,d=Math.hypot(dx,dy)||1;
      const atrai=p===peixeSombra[0]?26:10;
      p.x+=dx/d*atrai*dt;p.y+=dy/d*atrai*dt;
      p.v=dx>=0?Math.abs(p.v):-Math.abs(p.v);
    }else{
      if(Math.random()<.01){p.v*=-1;p.vy=(Math.random()-.5)*26}
      p.x+=p.v*dt;p.y+=p.vy*dt;
    }
    if(p.x<26){p.x=26;p.v=Math.abs(p.v)}if(p.x>298){p.x=298;p.v=-Math.abs(p.v)}
    if(p.y<195)p.y=195;if(p.y>380)p.y=380;
  });
  if(pesFase==='espera'){
    const perto=peixeSombra.find(p=>p.assustado<=0&&Math.hypot(p.x-boiaX,p.y-boiaY)<34);
    if(perto){pesFase='mordida';pesPeixeAlvo=perto;som.fx('clique')}
  }else if(pesFase==='mordida'){
    if(!pesPeixeAlvo||Math.hypot(pesPeixeAlvo.x-boiaX,pesPeixeAlvo.y-boiaY)>58){
      pesFase='espera';pesPeixeAlvo=null}
  }else if(pesFase==='fisgando'){
    pesForca+=pesForcaDir*dt*1.7;
    if(pesForca>1){pesForca=1;pesForcaDir=-1}if(pesForca<0){pesForca=0;pesForcaDir=1}
  }
  drawPes(t);
  requestAnimationFrame(tt=>pesLoop(tt,gen));
}
function pesCapturar(){
  const pts=40+Math.floor(Math.random()*61);
  pesPts+=pts;pesPeixes++;pesHud();som.fx('perfeito');
  pesMsg='Peixe! +'+pts;pesMsgT=performance.now()+1300;
  pesPeixeAlvo=null;
  if(pesPeixes>=10){pesOn=false;const r=store.saveScore('pesca',pesPts);
    showEnd('Balde cheio!',pesPts,r,()=>$('pesStart').click(),
    'O lago da guilda descansa até a próxima pescaria.','pesca');return}
  pesFase='pronto';
}
function startPesca(){
  pesPts=0;pesPeixes=0;pesOn=true;pesPaused=false;pesFase='pronto';pesPeixeAlvo=null;
  boiaX=200;boiaY=260;pesNovoPeixe();pesHud();
  $('pesOverlay').classList.add('hide');
  pesGen++;pesLast=performance.now();const gen=pesGen;
  requestAnimationFrame(t=>pesLoop(t,gen));
}
pesNovoPeixe();drawPes(0);
$('pesStart').addEventListener('click',startPesca);
pesCv.addEventListener('pointerdown',e=>{
  if(!pesOn||pesPaused)return;
  const r=pesCv.getBoundingClientRect();
  const x=(e.clientX-r.left)/r.width*320,y=(e.clientY-r.top)/r.height*403;
  if(pesFase==='pronto'||pesFase==='espera'){
    boiaX=Math.max(115,Math.min(300,x));boiaY=Math.max(195,Math.min(365,y));
    peixeSombra.forEach(p=>{if(Math.hypot(p.x-boiaX,p.y-boiaY)<110)p.assustado=1.1});
    pesFase='espera';som.fx('virar');
    pesMsg='Esperando...';pesMsgT=performance.now()+1000;
  }else if(pesFase==='mordida'){
    pesFase='fisgando';pesProgresso=0;pesForca=0;pesForcaDir=1;som.fx('clique');
  }else if(pesFase==='fisgando'){
    if(pesForca>.395&&pesForca<.605){pesProgresso++;som.fx('par');
      if(pesProgresso>=3)pesCapturar()}
    else if(pesForca>.24&&pesForca<.76){som.fx('clique')}
    else{pesMsg='Escapou!';pesMsgT=performance.now()+1200;som.fx('pedra');
      pesPeixeAlvo=null;pesFase='pronto'}
  }
});
