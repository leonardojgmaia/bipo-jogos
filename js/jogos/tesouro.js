/* Tesouro — cave nos montinhos de terra do monte da guilda seguindo as
   pistas de quente e frio: 3 tesouros escondidos (baú, coroa e cálice),
   4 moedas de ouro e só 14 pás antes de a noite fechar a escavação. */
const tesCv=$('tesCanvas'),tesCtx=tesCv.getContext('2d');
const TES_PAS=14,TES_COLS=5,TES_ROWS=5;
const TES_X=22,TES_Y=118,TES_CEL=52,TES_GAP=4;
let tesPts=0,tesPas=TES_PAS,tesOn=false,tesPaused=false,tesGen=0,tesLast=0;
let tesCelulas=[],tesAchados=0,tesMoedas=0,tesMsg='',tesMsgT=0,tesFx=[],tesFlutua=[];
let tesCursor={c:2,r:2},tesFim=false,tesFimT=0,tesVenceu=false;
function tesHud(){$('tesPoints').textContent=tesPts;
  $('tesPas').textContent=tesPas;$('tesAchados').textContent=tesAchados+'/3'}
function tesCentro(c,r){return{x:TES_X+c*(TES_CEL+TES_GAP)+TES_CEL/2,
  y:TES_Y+r*(TES_CEL+TES_GAP)+TES_CEL/2}}
function tesGerar(){
  const livres=[];
  for(let r=0;r<TES_ROWS;r++)for(let c=0;c<TES_COLS;c++)livres.push({c:c,r:r});
  for(let i=livres.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));
    const t=livres[i];livres[i]=livres[j];livres[j]=t}
  tesCelulas=[];
  for(let r=0;r<TES_ROWS;r++)for(let c=0;c<TES_COLS;c++)
    tesCelulas.push({c:c,r:r,cavado:false,tipo:'',valor:0,pista:0,pop:0,
      semente:(c*7+r*13)%5});
  const em=(c,r)=>tesCelulas[r*TES_COLS+c];
  const premios=[['bau',300],['coroa',250],['calice',200]];
  const colocados=[];
  for(const p of premios){
    const pos=livres.find(q=>!em(q.c,q.r).tipo&&
      colocados.every(o=>Math.abs(o.c-q.c)+Math.abs(o.r-q.r)>=2));
    em(pos.c,pos.r).tipo=p[0];em(pos.c,pos.r).valor=p[1];colocados.push(pos);
  }
  let moedas=0;
  for(const q of livres){if(moedas>=4)break;
    if(!em(q.c,q.r).tipo){em(q.c,q.r).tipo='moeda';
      em(q.c,q.r).valor=30;moedas++}}
}
function tesDistancia(c,r){
  let menor=99;
  tesCelulas.forEach(q=>{const alvo=tesAchados<3?q.valor>=200:q.tipo==='moeda';
    if(alvo&&!q.cavado)
    menor=Math.min(menor,Math.abs(q.c-c)+Math.abs(q.r-r))});
  return menor;
}
function tesPista(d){
  if(d<=1)return{t:'Quentíssimo! Está do lado!',cor:'#e2543e'};
  if(d===2)return{t:'Morno... você está perto.',cor:'#f59e42'};
  if(d===3)return{t:'Frio. Afaste-se daí.',cor:'#37c8d9'};
  return{t:'Gelado! Longe de tudo.',cor:'#bdf3fa'};
}
function tesParticulas(x,y,cor,n){
  for(let i=0;i<n;i++)tesFx.push({x:x,y:y,
    vx:(Math.random()-.5)*130,vy:-40-Math.random()*110,
    vida:.55+Math.random()*.35,cor:cor,r:2+Math.random()*3});
}
function tesCavar(c,r){
  if(!tesOn||tesPaused||tesFim||tesPas<=0)return;
  const cel=tesCelulas[r*TES_COLS+c];
  if(!cel||cel.cavado)return;
  cel.cavado=true;cel.pop=1;tesPas--;tesCursor={c:c,r:r};
  const p=tesCentro(c,r);
  tesParticulas(p.x,p.y+8,'#8a5a2b',16);
  if(cel.valor>=200){
    tesAchados++;tesPts+=cel.valor;
    tesParticulas(p.x,p.y,'#ffe066',22);
    tesFlutua.push({x:p.x,y:p.y-16,t:'+'+cel.valor,vida:1.1});
    som.fx('perfeito');
    tesMsg={bau:'O baú do tesouro! +300',coroa:'A coroa antiga! +250',
      calice:'O cálice de ouro! +200'}[cel.tipo];
    if(tesAchados>=3&&tesMoedas<4)
      tesMsg='Todos os tesouros! Continue pelas moedas!';
  }else if(cel.tipo==='moeda'){
    tesMoedas++;tesPts+=30;tesParticulas(p.x,p.y,'#f5c542',12);
    tesFlutua.push({x:p.x,y:p.y-16,t:'+30',vida:1});
    som.fx('gema');tesMsg='Moeda de ouro! +30';
  }else{
    const pista=tesPista(tesDistancia(c,r));
    cel.pista=pista.cor;tesMsg=pista.t;som.fx('pedra');
  }
  /* achar os 3 tesouros NÃO encerra: o jogador usa todas as pás
     atrás das moedas; só acaba sem pás ou com tudo desenterrado */
  if(tesAchados>=3&&tesMoedas>=4){const bonus=tesPas*20;tesPts+=bonus;
    tesMsg='Tudo desenterrado! Bônus de pás: +'+bonus;
    tesFim=true;tesVenceu=true;tesFimT=1.15}
  else if(tesPas<=0){tesFim=true;tesVenceu=tesAchados>=3;tesFimT=1.15;
    tesMsg='As pás acabaram...'}
  tesMsgT=2.2;tesHud();
}
function tesTerminar(){
  tesOn=false;
  const r=store.saveScore('tesouro',tesPts);
  showEnd(tesVenceu?'Tesouro encontrado!':'Fim das pás!',tesPts,r,
    ()=>$('tesStart').click(),
    tesAchados>=3&&tesMoedas>=4
      ?'Você desenterrou os 3 tesouros e as 4 moedas do monte!'
      :tesVenceu?'Você desenterrou o baú, a coroa e o cálice do monte!'
      :'Você achou '+tesAchados+' de 3 tesouros no monte.','tesouro');
}
function tesDesenharPremio(c,tipo,x,y,esc){
  c.save();c.translate(x,y);c.scale(esc,esc);
  if(tipo==='bau'){
    c.fillStyle='#6e451f';c.fillRect(-17,-2,34,17);
    c.fillStyle='#8a5a2b';c.beginPath();c.arc(0,-2,17,Math.PI,0);c.fill();
    c.fillStyle='#f5c542';c.fillRect(-17,-5,34,5);c.fillRect(-4,-5,8,13);
    c.fillStyle='#ffe066';c.beginPath();c.arc(0,3,4,0,7);c.fill();
    c.fillStyle='#37c8d9';c.beginPath();c.moveTo(-11,-13);c.lineTo(-7,-7);
    c.lineTo(-13,-6);c.closePath();c.fill();
    c.fillStyle='#ff7aa8';c.beginPath();c.moveTo(11,-14);c.lineTo(14,-7);
    c.lineTo(8,-7);c.closePath();c.fill();
  }else if(tipo==='coroa'){
    c.fillStyle='#f5c542';c.beginPath();c.moveTo(-16,11);c.lineTo(-18,-9);
    c.lineTo(-7,1);c.lineTo(0,-15);c.lineTo(7,1);c.lineTo(18,-9);
    c.lineTo(16,11);c.closePath();c.fill();
    c.strokeStyle='#b8860b';c.lineWidth=2;c.stroke();
    c.fillStyle='#e2543e';c.beginPath();c.arc(0,5,4,0,7);c.fill();
    c.fillStyle='#37c8d9';c.beginPath();c.arc(-10,6,3,0,7);
    c.arc(10,6,3,0,7);c.fill();
  }else if(tipo==='calice'){
    c.fillStyle='#f5c542';c.beginPath();c.moveTo(-13,-14);c.lineTo(13,-14);
    c.quadraticCurveTo(12,4,0,6);c.quadraticCurveTo(-12,4,-13,-14);c.fill();
    c.strokeStyle='#b8860b';c.lineWidth=2.4;
    c.beginPath();c.arc(-15,-8,6,1.2,4.4);c.stroke();
    c.beginPath();c.arc(15,-8,6,-1.3,1.9);c.stroke();
    c.fillRect(-3,6,6,7);c.fillRect(-11,13,22,4);
    c.fillStyle='#7b2ff7';c.beginPath();c.arc(0,-5,4,0,7);c.fill();
  }else if(tipo==='moeda'){
    c.fillStyle='#f5c542';c.beginPath();c.arc(0,0,12,0,7);c.fill();
    c.strokeStyle='#b8860b';c.lineWidth=3;c.stroke();
    c.fillStyle='#ffe066';c.beginPath();c.arc(0,0,7,0,7);c.fill();
    c.fillStyle='#b8860b';c.font='bold 10px Georgia';
    c.textAlign='center';c.textBaseline='middle';c.fillText('G',0,1);
  }
  c.restore();
}
function drawTes(t){
  const dia=window.temaDia,now=t||0,c=tesCtx;
  const g=c.createLinearGradient(0,0,0,403);
  if(dia){g.addColorStop(0,'#aee1ff');g.addColorStop(.45,'#dff3ff');
    g.addColorStop(1,'#cdeec9')}
  else{g.addColorStop(0,'#160b26');g.addColorStop(.5,'#2b1a4e');
    g.addColorStop(1,'#3a2766')}
  c.fillStyle=g;c.fillRect(0,0,320,403);
  if(dia){c.fillStyle='#ffe066';c.beginPath();c.arc(42,38,20,0,7);c.fill();
    c.strokeStyle='#f5c542';c.lineWidth=4;c.lineCap='round';
    for(let i=0;i<8;i++){const a=i*Math.PI/4+now/6000;
      c.beginPath();c.moveTo(42+Math.cos(a)*27,38+Math.sin(a)*27);
      c.lineTo(42+Math.cos(a)*36,38+Math.sin(a)*36);c.stroke()}
    c.fillStyle='rgba(255,255,255,.9)';
    [[238,34,34],[282,44,24],[150,26,22]].forEach(n=>{
      c.beginPath();c.ellipse(n[0],n[1],n[2],10,0,0,7);c.fill()});
  }else{c.fillStyle='#fff3c4';
    for(let i=0;i<36;i++){c.beginPath();
      c.arc((i*61)%320,(i*37)%105,1.6,0,7);c.fill()}
    c.beginPath();c.arc(284,38,16,0,7);c.fill();
    c.fillStyle='#221244';c.beginPath();c.arc(293,32,13,0,7);c.fill()}
  /* montanhas e o monte da guilda */
  c.fillStyle=dia?'#8fb8d8':'#2b1d4e';
  c.beginPath();c.moveTo(0,122);c.lineTo(58,58);c.lineTo(112,110);
  c.lineTo(172,48);c.lineTo(238,106);c.lineTo(320,66);c.lineTo(320,150);
  c.lineTo(0,150);c.closePath();c.fill();
  c.fillStyle=dia?'#ffffff':'#c9c2e8';
  [[58,58],[172,48]].forEach(p=>{c.beginPath();c.moveTo(p[0]-13,p[1]+17);
    c.lineTo(p[0],p[1]);c.lineTo(p[0]+13,p[1]+17);
    c.lineTo(p[0]+4,p[1]+12);c.lineTo(p[0]-3,p[1]+17);c.closePath();c.fill()});
  c.fillStyle=dia?'#7ab86a':'#2e5d46';
  c.beginPath();c.moveTo(0,403);c.lineTo(0,132);
  c.quadraticCurveTo(160,96,320,132);c.lineTo(320,403);c.closePath();c.fill();
  /* pinheiros nas bordas */
  [8,306].forEach((x,i)=>{const y=150+i*16;
    c.fillStyle='#5a3a14';c.fillRect(x-3,y+26,6,16);
    c.fillStyle=dia?'#2e7d46':'#1e5d3a';
    c.beginPath();c.moveTo(x,y-26);c.lineTo(x+15,y+8);c.lineTo(x-15,y+8);
    c.closePath();c.fill();
    c.beginPath();c.moveTo(x,y-8);c.lineTo(x+18,y+30);c.lineTo(x-18,y+30);
    c.closePath();c.fill()});
  /* aventureiro com a pá, esperando no topo do monte */
  const ax=160,ay=84+Math.sin(now/520)*2;
  c.fillStyle='#37c8d9';c.beginPath();c.moveTo(ax-13,ay+24);
  c.quadraticCurveTo(ax,ay-2,ax+13,ay+24);c.closePath();c.fill();
  c.fillStyle='#f2c49b';c.beginPath();c.arc(ax,ay-8,11,0,7);c.fill();
  c.fillStyle='#8a5a2b';c.beginPath();c.ellipse(ax,ay-16,17,5,0,0,7);c.fill();
  c.fillRect(ax-9,ay-26,18,11);
  c.fillStyle='#241457';c.beginPath();c.arc(ax-4,ay-8,1.8,0,7);
  c.arc(ax+4,ay-8,1.8,0,7);c.fill();
  c.strokeStyle='#8a5a2b';c.lineWidth=4;c.lineCap='round';
  c.beginPath();c.moveTo(ax+12,ay+6);c.lineTo(ax+30,ay+30);c.stroke();
  c.fillStyle='#8d99c9';c.beginPath();c.moveTo(ax+24,ay+28);
  c.quadraticCurveTo(ax+40,ay+30,ax+34,ay+44);
  c.quadraticCurveTo(ax+24,ay+40,ax+24,ay+28);c.fill();
  /* mensagem (uma de cada vez) */
  if(tesMsg&&tesMsgT>0){
    c.font='bold 15px Georgia';const larg=c.measureText(tesMsg).width+26;
    c.fillStyle=dia?'rgba(255,246,221,.94)':'rgba(24,12,48,.88)';
    c.beginPath();c.roundRect(160-larg/2,100-13,larg,26,13);c.fill();
    c.strokeStyle='#f5c542';c.lineWidth=2;c.stroke();
    c.fillStyle=dia?'#6e451f':'#ffe9a8';c.textAlign='center';
    c.textBaseline='middle';c.fillText(tesMsg,160,101);
  }
  /* canteiro de escavação */
  c.fillStyle=dia?'#a06a35':'#4a3319';
  c.beginPath();c.roundRect(14,110,292,284,16);c.fill();
  c.strokeStyle=dia?'#7c4f22':'#6e451f';c.lineWidth=3;c.stroke();
  tesCelulas.forEach(cel=>{
    const p=tesCentro(cel.c,cel.r);
    if(!cel.cavado){
      c.fillStyle=['#8a5a2b','#96652f','#7c4f22','#a06a35','#8f5f2c'][cel.semente];
      c.beginPath();c.ellipse(p.x,p.y+9,24,17,0,Math.PI,0);c.fill();
      c.fillStyle=dia?'#57a64b':'#2e7d46';
      for(let i=0;i<3;i++){const gx=p.x-12+i*11+cel.semente;
        c.beginPath();c.moveTo(gx,p.y-4);c.lineTo(gx+3,p.y-15-cel.semente);
        c.lineTo(gx+6,p.y-4);c.closePath();c.fill()}
      c.fillStyle='rgba(255,233,168,.5)';
      c.beginPath();c.ellipse(p.x-7,p.y-2,7,3.4,-.5,0,7);c.fill();
    }else{
      c.fillStyle='#2b1a0c';
      c.beginPath();c.ellipse(p.x,p.y+7,23,15,0,0,7);c.fill();
      c.fillStyle='#1d1106';
      c.beginPath();c.ellipse(p.x,p.y+6,16,10,0,0,7);c.fill();
      if(cel.pista){c.strokeStyle=cel.pista;c.lineWidth=3.4;
        c.beginPath();c.ellipse(p.x,p.y+7,23,15,0,0,7);c.stroke()}
      if(cel.tipo){const esc=cel.pop>0?1+cel.pop*.45:1;
        tesDesenharPremio(c,cel.tipo,p.x,p.y-2,esc)}
    }
  });
  /* cursor do teclado */
  if(tesOn&&!tesFim){const p=tesCentro(tesCursor.c,tesCursor.r);
    c.strokeStyle='#ffe066';c.lineWidth=2.6;c.setLineDash([6,5]);
    c.beginPath();c.roundRect(p.x-26,p.y-24,52,50,10);c.stroke();
    c.setLineDash([])}
  tesFx.forEach(f=>{c.globalAlpha=Math.max(0,Math.min(1,f.vida*2));
    c.fillStyle=f.cor;c.beginPath();c.arc(f.x,f.y,f.r,0,7);c.fill()});
  c.globalAlpha=1;
  tesFlutua.forEach(f=>{c.globalAlpha=Math.max(0,Math.min(1,f.vida*1.6));
    c.font='bold 17px Georgia';c.textAlign='center';
    c.fillStyle='#ffe066';c.strokeStyle='#6e451f';c.lineWidth=3;
    c.strokeText(f.t,f.x,f.y);c.fillText(f.t,f.x,f.y)});
  c.globalAlpha=1;
}
function tesLoop(t,gen){
  if(!tesOn||tesPaused||gen!==tesGen)return;
  const dt=Math.min(.05,(t-tesLast)/1000||0);tesLast=t;
  if(tesMsgT>0)tesMsgT-=dt;
  tesCelulas.forEach(cel=>{if(cel.pop>0)cel.pop=Math.max(0,cel.pop-dt*2.4)});
  tesFx=tesFx.filter(f=>{f.vida-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;
    f.vy+=420*dt;return f.vida>0});
  tesFlutua=tesFlutua.filter(f=>{f.vida-=dt;f.y-=34*dt;return f.vida>0});
  drawTes(t);
  if(tesFim){tesFimT-=dt;if(tesFimT<=0){tesTerminar();return}}
  requestAnimationFrame(tt=>tesLoop(tt,gen));
}
function tesComecar(){
  tesPts=0;tesPas=TES_PAS;tesAchados=0;tesMoedas=0;tesMsg='Cave um montinho!';
  tesMsgT=2.4;tesFx=[];tesFlutua=[];tesFim=false;tesVenceu=false;
  tesCursor={c:2,r:2};tesGerar();tesHud();
  tesOn=true;tesPaused=false;tesGen++;tesLast=performance.now();
  const gen=tesGen;requestAnimationFrame(t=>tesLoop(t,gen));
}
tesCv.addEventListener('pointerdown',e=>{
  if(!tesOn||tesPaused||tesFim)return;
  const r=tesCv.getBoundingClientRect();
  const x=(e.clientX-r.left)*320/r.width,y=(e.clientY-r.top)*403/r.height;
  const col=Math.floor((x-TES_X)/(TES_CEL+TES_GAP));
  const row=Math.floor((y-TES_Y)/(TES_CEL+TES_GAP));
  if(col<0||col>=TES_COLS||row<0||row>=TES_ROWS)return;
  if(x>TES_X+col*(TES_CEL+TES_GAP)+TES_CEL)return;
  if(y>TES_Y+row*(TES_CEL+TES_GAP)+TES_CEL)return;
  tesCavar(col,row);
});
addEventListener('keydown',e=>{
  if(!tesOn||tesPaused||tesFim)return;
  const painel=document.querySelector('[data-panel="tesouro"]');
  if(!painel||!painel.classList.contains('active'))return;
  if(e.key==='ArrowLeft')tesCursor.c=Math.max(0,tesCursor.c-1);
  else if(e.key==='ArrowRight')tesCursor.c=Math.min(TES_COLS-1,tesCursor.c+1);
  else if(e.key==='ArrowUp')tesCursor.r=Math.max(0,tesCursor.r-1);
  else if(e.key==='ArrowDown')tesCursor.r=Math.min(TES_ROWS-1,tesCursor.r+1);
  else if(e.key==='Enter'||e.key===' '){e.preventDefault();
    tesCavar(tesCursor.c,tesCursor.r);return}
  else return;
  e.preventDefault();drawTes(performance.now());
});
$('tesStart').addEventListener('click',()=>{
  $('tesOverlay').classList.add('hide');tesComecar()});
tesGerar();tesHud();drawTes(0);
