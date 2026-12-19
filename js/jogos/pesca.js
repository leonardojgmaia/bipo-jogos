/* Pesca — pesque no lago da guilda na hora certa */
const pesCv=$('pesCanvas'),pesCx=pesCv.getContext('2d');
let pesPts=0,pesPeixes=0,pesOn=false,pesPaused=false,pesGen=0,pesLast=0,pesFase='espera',pesTimer=0,pesMsg='',pesMsgT=0;
let boiaX=200,boiaY=250,peixeSombra=[];
function pesHud(){$('pesPoints').textContent=pesPts;$('pesCount').textContent=pesPeixes+'/10'}
function pesNovoPeixe(){peixeSombra=[];for(let i=0;i<4;i++)peixeSombra.push({x:40+Math.random()*240,y:210+Math.random()*130,v:(Math.random()<.5?-1:1)*(14+Math.random()*20),s:.7+Math.random()*.8})}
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
    c.fillStyle='rgba(10,30,60,.45)';c.beginPath();c.ellipse(0,0,22,9,0,0,7);c.fill();
    c.beginPath();c.moveTo(-20,0);c.lineTo(-34,-10);c.lineTo(-34,10);c.closePath();c.fill();c.restore()});
  c.fillStyle='#8a5a2b';c.fillRect(0,330,96,14);c.fillRect(10,344,12,40);c.fillRect(70,344,12,40);
  c.strokeStyle='#5a3a14';c.lineWidth=5;c.beginPath();c.moveTo(58,332);c.quadraticCurveTo(110,220,boiaX,boiaY-46);c.stroke();
  c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=1.6;c.beginPath();c.moveTo(boiaX,boiaY-46);c.lineTo(boiaX,boiaY);c.stroke();
  const mergulho=pesFase==='mordida'?7:Math.sin(t/280)*2.5;
  c.fillStyle='#e2543e';c.beginPath();c.arc(boiaX,boiaY+mergulho,9,Math.PI,0);c.fill();
  c.fillStyle='#fff6dd';c.beginPath();c.arc(boiaX,boiaY+mergulho,9,0,Math.PI);c.fill();
  if(pesFase==='mordida'){
    c.fillStyle='#ffd94d';c.font='bold 44px Georgia';c.textAlign='center';c.fillText('!',boiaX,boiaY-58);
    c.strokeStyle='rgba(255,217,77,.8)';c.lineWidth=3;c.beginPath();c.ellipse(boiaX,boiaY+8,26,8,0,0,7);c.stroke();
  }
  if(pesMsg&&performance.now()<pesMsgT){
    c.fillStyle='rgba(29,17,64,.88)';c.beginPath();c.roundRect(55,120,210,46,14);c.fill();
    c.fillStyle='#ffd94d';c.font='bold 21px Georgia';c.textAlign='center';c.fillText(pesMsg,160,150);
  }
}
function pesLoop(t,gen){
  if(gen!==pesGen||!pesOn||pesPaused)return;
  const dt=Math.min(.05,(t-pesLast)/1000||0);pesLast=t;
  peixeSombra.forEach(p=>{p.x+=p.v*dt;if(p.x<30||p.x>295)p.v*=-1});
  if(pesFase==='espera'){pesTimer-=dt;if(pesTimer<=0){pesFase='mordida';pesTimer=.85;som.fx('clique')}}
  else if(pesFase==='mordida'){pesTimer-=dt;if(pesTimer<=0){pesFase='espera';pesTimer=1.4+Math.random()*2.6;
    pesMsg='Escapou...';pesMsgT=performance.now()+1100}}
  drawPes(t);
  requestAnimationFrame(tt=>pesLoop(tt,gen));
}
function startPesca(){
  pesPts=0;pesPeixes=0;pesOn=true;pesPaused=false;pesFase='espera';pesTimer=1.6+Math.random()*2;
  boiaX=170+Math.random()*90;boiaY=235+Math.random()*60;pesNovoPeixe();pesHud();
  $('pesOverlay').classList.add('hide');
  pesGen++;pesLast=performance.now();const gen=pesGen;
  requestAnimationFrame(t=>pesLoop(t,gen));
}
pesNovoPeixe();drawPes(0);
$('pesStart').addEventListener('click',startPesca);
pesCv.addEventListener('pointerdown',()=>{
  if(!pesOn||pesPaused)return;
  if(pesFase==='mordida'){
    const pts=40+Math.floor(Math.random()*61);
    pesPts+=pts;pesPeixes++;pesHud();som.fx('perfeito');
    pesMsg='Peixe! +'+pts;pesMsgT=performance.now()+1300;
    if(pesPeixes>=10){pesOn=false;const r=store.saveScore('pesca',pesPts);
      showEnd('Balde cheio!',pesPts,r,()=>$('pesStart').click(),
      'O lago da guilda descansa até a próxima pescaria.','pesca');return}
    pesFase='espera';pesTimer=1.4+Math.random()*2.6;
    boiaX=150+Math.random()*120;boiaY=225+Math.random()*80;
  }else{
    pesMsg='Cedo demais!';pesMsgT=performance.now()+900;som.fx('clique');
    pesTimer=Math.max(pesTimer,1.2);
  }
});
