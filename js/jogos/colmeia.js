/* Colmeia — a abelha da guilda atira gotas de pólen coloridas nos
   favos pendurados no galho: junte 3 ou mais da mesma cor para
   estourar, e os favos que ficarem soltos caem nas flores. São 20
   gotas para limpar a colmeia antes que os favos desçam demais. */
const colCv=$('colCanvas'),colCtx=colCv.getContext('2d');
const COL_GOTAS=20,COL_R=18,COL_DX=38,COL_DY=33,COL_X0=27,COL_Y0=54;
const COL_LINHA=9; /* fileira que fecha a colmeia */
const COL_CORES=[
  {nome:'mel',cor:'#f5c542',clara:'#ffe066',escura:'#b8860b'},
  {nome:'rosa',cor:'#ff7aa8',clara:'#ffb3cd',escura:'#c2437a'},
  {nome:'azul',cor:'#37c8d9',clara:'#8fe8f2',escura:'#1b7f8f'},
  {nome:'roxo',cor:'#9d5cff',clara:'#c9a3ff',escura:'#6a2fd0'}];
let colPts=0,colGotas=COL_GOTAS,colOn=false,colPaused=false,colGen=0,colLast=0;
let colGrade={},colAtual=0,colProxima=1,colAngulo=0,colMirando=false,colTrocou=false;
let colVoo=null,colCaindo=[],colFx=[],colFlutua=[],colMsg='',colMsgT=0;
let colFim=false,colFimT=0,colVenceu=false,colMotivo='';
const colCols=r=>r%2?7:8;
const colCentro=(c,r)=>({x:COL_X0+c*COL_DX+(r%2?COL_DX/2:0),y:COL_Y0+r*COL_DY});
const colChave=(c,r)=>c+','+r;
function colVizinhos(c,r){
  const d=[[-1,0],[1,0]].concat(r%2===0?[[-1,-1],[0,-1],[-1,1],[0,1]]
    :[[0,-1],[1,-1],[0,1],[1,1]]);
  return d.map(([dc,dr])=>[c+dc,r+dr])
    .filter(([x,y])=>y>=0&&y<=10&&x>=0&&x<colCols(y));
}
function colGrupo(c,r){
  const cor=colGrade[colChave(c,r)],vistos=new Set([colChave(c,r)]),
    pilha=[[c,r]],grupo=[];
  while(pilha.length){
    const [x,y]=pilha.pop();grupo.push([x,y]);
    colVizinhos(x,y).forEach(([nx,ny])=>{
      const k=colChave(nx,ny);
      if(!vistos.has(k)&&colGrade[k]===cor){vistos.add(k);pilha.push([nx,ny])}});
  }
  return grupo;
}
function colPresos(){
  const vistos=new Set(),pilha=[];
  for(let c=0;c<colCols(0);c++)if(colGrade[colChave(c,0)]!==undefined){
    vistos.add(colChave(c,0));pilha.push([c,0])}
  while(pilha.length){
    const [x,y]=pilha.pop();
    colVizinhos(x,y).forEach(([nx,ny])=>{
      const k=colChave(nx,ny);
      if(!vistos.has(k)&&colGrade[k]!==undefined){
        vistos.add(k);pilha.push([nx,ny])}});
  }
  return vistos;
}
function colSorteiaCor(){
  const presentes=[...new Set(Object.values(colGrade))];
  if(!presentes.length)return Math.floor(Math.random()*4);
  return presentes[Math.floor(Math.random()*presentes.length)];
}
function colGerar(){
  colGrade={};
  for(let r=0;r<5;r++)for(let c=0;c<colCols(r);c++){
    const cores=[0,1,2,3].sort(()=>Math.random()-.5);
    const viz=colVizinhos(c,r).map(([x,y])=>colGrade[colChave(x,y)])
      .filter(v=>v!==undefined);
    if(viz.length&&Math.random()<.55){
      const pref=viz[Math.floor(Math.random()*viz.length)];
      cores.splice(cores.indexOf(pref),1);cores.unshift(pref);
    }
    for(const cor of cores){
      colGrade[colChave(c,r)]=cor;
      if(colGrupo(c,r).length>=3){delete colGrade[colChave(c,r)];continue}
      break;
    }
    if(colGrade[colChave(c,r)]===undefined)
      colGrade[colChave(c,r)]=Math.floor(Math.random()*4);
  }
  colAtual=colSorteiaCor();colProxima=colSorteiaCor();
}
function colHud(){
  $('colPoints').textContent=colPts;
  $('colGotas').textContent=colGotas;
  $('colFavos').textContent=Object.keys(colGrade).length;
}
function colParticulas(x,y,cor,n){
  for(let i=0;i<n;i++)colFx.push({x:x,y:y,
    vx:(Math.random()-.5)*150,vy:-30-Math.random()*120,
    vida:.5+Math.random()*0.35,cor:cor,r:2+Math.random()*3});
}
function colAtirar(){
  if(!colOn||colPaused||colFim||colVoo||colGotas<=0)return;
  colGotas--;
  colVoo={x:160,y:356,cor:colAtual,
    vx:Math.sin(colAngulo)*560,vy:-Math.cos(colAngulo)*560};
  colAtual=colProxima;colProxima=colSorteiaCor();
  som.fx('flecha');colHud();
}
function colEncaixar(x,y,cor){
  let melhor=null,menor=1e9;
  for(let r=0;r<=10;r++)for(let c=0;c<colCols(r);c++){
    if(colGrade[colChave(c,r)]!==undefined)continue;
    if(r>0&&!colVizinhos(c,r).some(([nx,ny])=>
      colGrade[colChave(nx,ny)]!==undefined))continue;
    const p=colCentro(c,r),d=(p.x-x)*(p.x-x)+(p.y-y)*(p.y-y);
    if(d<menor){menor=d;melhor=[c,r]}
  }
  if(!melhor)return;
  const [c,r]=melhor;
  colGrade[colChave(c,r)]=cor;
  const grupo=colGrupo(c,r);
  if(grupo.length>=3){
    let ganho=grupo.length*10;
    grupo.forEach(([gx,gy])=>{
      const p=colCentro(gx,gy);
      colParticulas(p.x,p.y,COL_CORES[cor].clara,7);
      delete colGrade[colChave(gx,gy)]});
    const presos=colPresos();let soltos=0;
    Object.keys(colGrade).forEach(k=>{
      if(!presos.has(k)){
        const [sx,sy]=k.split(',').map(Number),p=colCentro(sx,sy);
        colCaindo.push({x:p.x,y:p.y,vy:40,cor:colGrade[k]});
        delete colGrade[k];soltos++}});
    ganho+=soltos*20;colPts+=ganho;
    const p=colCentro(c,r);
    colFlutua.push({x:p.x,y:p.y-14,t:'+'+ganho,vida:1.1});
    colMsg='Estourou '+grupo.length+' favos! +'+ganho;
    som.fx(grupo.length>=6?'perfeito':'par');
    if(soltos)setTimeout(()=>{if(colOn)som.fx('queda')},160);
  }else{
    colMsg='Favo grudado. Junte 3 da mesma cor!';
    som.fx('clique');
  }
  colMsgT=2.2;
  const restantes=Object.keys(colGrade).length;
  if(restantes===0){
    const bonus=colGotas*5;colPts+=bonus;
    colMsg='Colmeia limpa! Bônus de gotas: +'+bonus;colMsgT=2.4;
    colFim=true;colVenceu=true;colMotivo='limpou';colFimT=1.3;
  }else if(Object.keys(colGrade).some(k=>+k.split(',')[1]>=COL_LINHA)){
    colMsg='Os favos desceram até as flores...';colMsgT=2.4;
    colFim=true;colVenceu=false;colMotivo='cheia';colFimT=1.3;
  }else if(colGotas<=0){
    colMsg='As gotas acabaram...';colMsgT=2.4;
    colFim=true;colVenceu=false;colMotivo='gotas';colFimT=1.3;
  }
  colHud();
}
function colTerminar(){
  colOn=false;
  const restantes=Object.keys(colGrade).length;
  const r=store.saveScore('colmeia',colPts);
  showEnd(colVenceu?'Colmeia dourada!':colMotivo==='cheia'?'Colmeia cheia!':'Fim das gotas!',
    colPts,r,()=>$('colStart').click(),
    colVenceu?'Você estourou todos os favos e encheu a colmeia de mel!'
      :colMotivo==='cheia'?'Os favos desceram até as flores e a colmeia fechou.'
      :'Restaram '+restantes+(restantes===1?' favo':' favos')+' na colmeia.',
    'colmeia');
}
function colDesenharFavo(c,x,y,cor,raio){
  const info=COL_CORES[cor];
  c.fillStyle=info.cor;c.beginPath();c.arc(x,y,raio,0,7);c.fill();
  c.strokeStyle=info.escura;c.lineWidth=2.4;c.stroke();
  c.fillStyle='rgba(255,255,255,.55)';
  c.beginPath();c.ellipse(x-raio*.36,y-raio*.42,raio*.3,raio*.17,-.6,0,7);c.fill();
  c.save();c.translate(x,y);
  c.fillStyle=cor===0?'rgba(122,82,0,.8)':'rgba(255,255,255,.88)';
  c.strokeStyle=c.fillStyle;
  if(cor===0){ /* favo hexagonal */
    c.lineWidth=2.2;c.beginPath();
    for(let i=0;i<6;i++){const a=i*Math.PI/3+Math.PI/6;
      const px=Math.cos(a)*raio*.42,py=Math.sin(a)*raio*.42;
      i?c.lineTo(px,py):c.moveTo(px,py)}
    c.closePath();c.stroke();
  }else if(cor===1){ /* flor */
    for(let i=0;i<5;i++){const a=i*Math.PI*2/5-Math.PI/2;
      c.beginPath();c.arc(Math.cos(a)*raio*.3,Math.sin(a)*raio*.3,raio*.21,0,7);c.fill()}
    c.fillStyle='#ffe066';c.beginPath();c.arc(0,0,raio*.18,0,7);c.fill();
  }else if(cor===2){ /* gota */
    c.beginPath();c.moveTo(0,-raio*.48);
    c.quadraticCurveTo(raio*.4,raio*.05,raio*.3,raio*.28);
    c.quadraticCurveTo(0,raio*.55,-raio*.3,raio*.28);
    c.quadraticCurveTo(-raio*.4,raio*.05,0,-raio*.48);c.fill();
  }else{ /* estrela */
    c.beginPath();
    for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,
      rr=i%2?raio*.2:raio*.46;
      const px=Math.cos(a)*rr,py=Math.sin(a)*rr;
      i?c.lineTo(px,py):c.moveTo(px,py)}
    c.closePath();c.fill();
  }
  c.restore();
}
function colDesenharAbelha(c,x,y,now,esc){
  c.save();c.translate(x,y);c.scale(esc,esc);
  const bate=Math.sin(now/45)*.5;
  c.fillStyle='rgba(189,243,250,.85)';
  c.beginPath();c.ellipse(-9,-17,13,6,-.6-bate*.4,0,7);c.fill();
  c.beginPath();c.ellipse(9,-17,13,6,.6+bate*.4,0,7);c.fill();
  c.fillStyle='#ffe066';c.beginPath();c.ellipse(0,0,21,16,0,0,7);c.fill();
  c.strokeStyle='#b8860b';c.lineWidth=2;c.stroke();
  c.strokeStyle='#3a2a08';c.lineWidth=5;c.lineCap='round';
  c.beginPath();c.moveTo(-8,-13);c.quadraticCurveTo(-5,0,-8,13);c.stroke();
  c.beginPath();c.moveTo(4,-15);c.quadraticCurveTo(7,0,4,15);c.stroke();
  c.fillStyle='#3a2a08';c.beginPath();c.arc(14,-4,2.6,0,7);c.fill();
  c.strokeStyle='#3a2a08';c.lineWidth=2.4;
  c.beginPath();c.moveTo(10,-13);c.quadraticCurveTo(14,-22,20,-23);c.stroke();
  c.beginPath();c.moveTo(4,-15);c.quadraticCurveTo(6,-24,12,-26);c.stroke();
  c.fillStyle='#3a2a08';
  c.beginPath();c.arc(20,-23,2.6,0,7);c.arc(12,-26,2.6,0,7);c.fill();
  c.beginPath();c.moveTo(-21,-3);c.lineTo(-29,1);c.lineTo(-21,5);c.closePath();c.fill();
  c.restore();
}
function drawCol(t){
  const dia=window.temaDia,now=t||0,c=colCtx;
  const g=c.createLinearGradient(0,0,0,403);
  if(dia){g.addColorStop(0,'#aee1ff');g.addColorStop(.55,'#dff3ff');
    g.addColorStop(1,'#cdeec9')}
  else{g.addColorStop(0,'#0e2e2a');g.addColorStop(.55,'#123f36');
    g.addColorStop(1,'#1a4a3a')}
  c.fillStyle=g;c.fillRect(0,0,320,403);
  if(dia){c.fillStyle='#ffe066';c.beginPath();c.arc(286,36,19,0,7);c.fill();
    c.strokeStyle='#f5c542';c.lineWidth=4;c.lineCap='round';
    for(let i=0;i<8;i++){const a=i*Math.PI/4+now/7000;
      c.beginPath();c.moveTo(286+Math.cos(a)*26,36+Math.sin(a)*26);
      c.lineTo(286+Math.cos(a)*34,36+Math.sin(a)*34);c.stroke()}
    c.fillStyle='rgba(255,255,255,.9)';
    [[52,30,30],[120,20,20]].forEach(n=>{
      c.beginPath();c.ellipse(n[0],n[1],n[2],9,0,0,7);c.fill()});
  }else{c.fillStyle='#bdf3fa';
    for(let i=0;i<30;i++){c.beginPath();
      c.arc((i*67)%320,(i*41)%120,1.6,0,7);c.fill()}
    c.beginPath();c.arc(34,36,15,0,7);c.fillStyle='#fff3c4';c.fill();
    c.fillStyle='#0e2e2a';c.beginPath();c.arc(42,30,12,0,7);c.fill();
    /* vaga-lumes na clareira */
    c.fillStyle='#ffe066';
    for(let i=0;i<7;i++){
      const fx=(i*47+30+Math.sin(now/900+i*2)*10)%320,
        fy=250+((i*53)%110)+Math.cos(now/1100+i)*6;
      c.globalAlpha=.45+.4*Math.sin(now/500+i*3);
      c.beginPath();c.arc(fx,fy,2.4,0,7);c.fill()}
    c.globalAlpha=1}
  /* árvores ao fundo nas bordas */
  [[-6,190],[326,170]].forEach(([x,y],i)=>{
    c.fillStyle=dia?'#8a5a2b':'#4a3319';c.fillRect(x-7,y,14,403-y);
    c.fillStyle=dia?'#57a64b':'#1e6b52';
    [[0,-30,44],[-26,6,34],[26,2,36],[0,26,40]].forEach(([dx,dy,r])=>{
      c.beginPath();c.arc(x+dx,y+dy,r,0,7);c.fill()});
  });
  /* galho de onde a colmeia pende */
  c.strokeStyle=dia?'#8a5a2b':'#5a3a14';c.lineCap='round';
  c.lineWidth=15;c.beginPath();c.moveTo(-8,26);
  c.quadraticCurveTo(160,44,328,22);c.stroke();
  c.lineWidth=7;c.beginPath();c.moveTo(46,32);
  c.quadraticCurveTo(30,8,8,4);c.stroke();
  c.beginPath();c.moveTo(276,30);c.quadraticCurveTo(296,8,318,6);c.stroke();
  c.fillStyle=dia?'#57a64b':'#1e6b52';
  [[18,14,22],[64,8,18],[258,8,18],[304,14,22],[160,6,16]].forEach(([x,y,r])=>{
    c.beginPath();c.arc(x,y,r,0,7);c.fill()});
  /* favos pendurados */
  Object.keys(colGrade).forEach(k=>{
    const [cx,ry]=k.split(',').map(Number),p=colCentro(cx,ry);
    colDesenharFavo(c,p.x,p.y,colGrade[k],COL_R)});
  /* linha das flores: até onde os favos podem descer */
  const ly=COL_Y0+COL_LINHA*COL_DY-COL_R-4;
  c.strokeStyle=dia?'rgba(194,67,122,.75)':'rgba(255,122,168,.8)';
  c.lineWidth=2.4;c.setLineDash([8,7]);
  c.beginPath();c.moveTo(10,ly);c.lineTo(310,ly);c.stroke();c.setLineDash([]);
  /* favos soltos caindo nas flores */
  colCaindo.forEach(f=>colDesenharFavo(c,f.x,f.y,f.cor,COL_R));
  /* guia de mira com uma quicada na parede */
  if(colOn&&!colFim&&!colVoo&&colGotas>0){
    let gx=160,gy=356,vx=Math.sin(colAngulo),vy=-Math.cos(colAngulo);
    c.fillStyle=dia?'rgba(110,69,31,.75)':'rgba(255,233,168,.85)';
    for(let i=0;i<34;i++){
      gx+=vx*9;gy+=vy*9;
      if(gx<26){gx=26+(26-gx);vx=-vx}
      if(gx>294){gx=294-(gx-294);vx=-vx}
      if(gy<COL_Y0)break;
      let perto=false;
      for(const k in colGrade){
        const [cx,ry]=k.split(',').map(Number),p=colCentro(cx,ry);
        if((p.x-gx)*(p.x-gx)+(p.y-gy)*(p.y-gy)<42*42){perto=true;break}}
      if(perto)break;
      if(i%2===0){c.beginPath();c.arc(gx,gy,3,0,7);c.fill()}
    }
  }
  /* canteiro de flores embaixo */
  c.fillStyle=dia?'#7ab86a':'#1e5d3a';
  c.beginPath();c.moveTo(0,403);c.lineTo(0,382);
  c.quadraticCurveTo(160,368,320,382);c.lineTo(320,403);c.closePath();c.fill();
  const flores=['#ff7aa8','#ffe066','#9d5cff','#ffffff','#37c8d9'];
  for(let i=0;i<16;i++){
    const fx=12+i*20+((i*29)%9),fy=388+((i*37)%11);
    c.strokeStyle=dia?'#2e7d46':'#57a64b';c.lineWidth=2.4;
    c.beginPath();c.moveTo(fx,403);c.lineTo(fx,fy+4);c.stroke();
    c.fillStyle=flores[i%5];
    for(let p=0;p<5;p++){const a=p*Math.PI*2/5;
      c.beginPath();c.arc(fx+Math.cos(a)*4.4,fy+Math.sin(a)*4.4,3.4,0,7);c.fill()}
    c.fillStyle='#f5c542';c.beginPath();c.arc(fx,fy,2.8,0,7);c.fill();
  }
  /* próxima gota na florzinha da esquerda (toque para trocar) */
  c.strokeStyle=dia?'#2e7d46':'#57a64b';c.lineWidth=3.4;
  c.beginPath();c.moveTo(46,403);c.quadraticCurveTo(42,388,46,376);c.stroke();
  c.fillStyle='#ff7aa8';
  for(let p=0;p<6;p++){const a=p*Math.PI/3;
    c.beginPath();c.arc(46+Math.cos(a)*11,372+Math.sin(a)*11,7,0,7);c.fill()}
  if(colOn&&!colFim)colDesenharFavo(c,46,372,colProxima,12);
  /* abelha atiradora e a gota da vez */
  colDesenharAbelha(c,160,384+Math.sin(now/480)*2,now,1);
  if(colVoo)colDesenharFavo(c,colVoo.x,colVoo.y,colVoo.cor,COL_R);
  else if(colOn&&!colFim&&colGotas>0)
    colDesenharFavo(c,160,356,colAtual,COL_R);
  /* mensagem (uma de cada vez) */
  if(colMsg&&colMsgT>0){
    c.font='bold 15px Georgia';const larg=c.measureText(colMsg).width+26;
    c.fillStyle=dia?'rgba(255,246,221,.94)':'rgba(14,46,42,.9)';
    c.beginPath();c.roundRect(160-larg/2,318-13,larg,26,13);c.fill();
    c.strokeStyle='#f5c542';c.lineWidth=2;c.stroke();
    c.fillStyle=dia?'#6e451f':'#ffe9a8';c.textAlign='center';
    c.textBaseline='middle';c.fillText(colMsg,160,319);
  }
  colFx.forEach(f=>{c.globalAlpha=Math.max(0,Math.min(1,f.vida*2));
    c.fillStyle=f.cor;c.beginPath();c.arc(f.x,f.y,f.r,0,7);c.fill()});
  c.globalAlpha=1;
  colFlutua.forEach(f=>{c.globalAlpha=Math.max(0,Math.min(1,f.vida*1.6));
    c.font='bold 17px Georgia';c.textAlign='center';
    c.fillStyle='#ffe066';c.strokeStyle='#6e451f';c.lineWidth=3;
    c.strokeText(f.t,f.x,f.y);c.fillText(f.t,f.x,f.y)});
  c.globalAlpha=1;
}
function colLoop(t,gen){
  if(!colOn||colPaused||gen!==colGen)return;
  const dt=Math.min(.05,(t-colLast)/1000||0);colLast=t;
  if(colMsgT>0)colMsgT-=dt;
  if(colVoo){
    let resto=dt;
    while(resto>0&&colVoo){
      const passo=Math.min(resto,6/560);resto-=passo;
      colVoo.x+=colVoo.vx*passo;colVoo.y+=colVoo.vy*passo;
      if(colVoo.x<26){colVoo.x=26+(26-colVoo.x);colVoo.vx=-colVoo.vx}
      if(colVoo.x>294){colVoo.x=294-(colVoo.x-294);colVoo.vx=-colVoo.vx}
      let bateu=colVoo.y<=COL_Y0;
      if(!bateu)for(const k in colGrade){
        const [cx,ry]=k.split(',').map(Number),p=colCentro(cx,ry);
        if((p.x-colVoo.x)*(p.x-colVoo.x)+(p.y-colVoo.y)*(p.y-colVoo.y)<35*35){
          bateu=true;break}}
      if(bateu){const v=colVoo;colVoo=null;colEncaixar(v.x,v.y,v.cor)}
    }
  }
  colCaindo=colCaindo.filter(f=>{
    f.vy+=620*dt;f.y+=f.vy*dt;
    if(f.y>392){colParticulas(f.x,392,COL_CORES[f.cor].clara,6);return false}
    return true});
  colFx=colFx.filter(f=>{f.vida-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;
    f.vy+=420*dt;return f.vida>0});
  colFlutua=colFlutua.filter(f=>{f.vida-=dt;f.y-=34*dt;return f.vida>0});
  drawCol(t);
  if(colFim){colFimT-=dt;if(colFimT<=0){colTerminar();return}}
  requestAnimationFrame(tt=>colLoop(tt,gen));
}
function colComecar(){
  colPts=0;colGotas=COL_GOTAS;colAngulo=0;colVoo=null;
  colCaindo=[];colFx=[];colFlutua=[];colFim=false;colVenceu=false;
  colMsg='Mire e solte para atirar a gota!';colMsgT=2.6;
  colGerar();colHud();
  colOn=true;colPaused=false;colGen++;colLast=performance.now();
  const gen=colGen;requestAnimationFrame(t=>colLoop(t,gen));
}
function colMirar(e){
  const r=colCv.getBoundingClientRect();
  const x=(e.clientX-r.left)*320/r.width,y=(e.clientY-r.top)*403/r.height;
  if(y>366)return;
  colAngulo=Math.max(-1.25,Math.min(1.25,Math.atan2(x-160,356-y)));
}
colCv.addEventListener('pointerdown',e=>{
  if(!colOn||colPaused||colFim||colVoo)return;
  const r=colCv.getBoundingClientRect();
  const x=(e.clientX-r.left)*320/r.width,y=(e.clientY-r.top)*403/r.height;
  colTrocou=false;
  if((x-46)*(x-46)+(y-372)*(y-372)<30*30){
    const tmp=colAtual;colAtual=colProxima;colProxima=tmp;
    colTrocou=true;som.fx('virar');drawCol(performance.now());return;
  }
  colMirando=true;colMirar(e);drawCol(performance.now());
});
colCv.addEventListener('pointermove',e=>{
  if(!colMirando||!colOn||colPaused||colFim)return;
  colMirar(e);drawCol(performance.now());
});
colCv.addEventListener('pointerup',e=>{
  if(colTrocou){colTrocou=false;return}
  if(!colMirando)return;
  colMirando=false;
  if(!colOn||colPaused||colFim||colVoo)return;
  colMirar(e);colAtirar();
});
colCv.addEventListener('pointercancel',()=>{colMirando=false;colTrocou=false});
addEventListener('keydown',e=>{
  if(!colOn||colPaused||colFim)return;
  const painel=document.querySelector('[data-panel="colmeia"]');
  if(!painel||!painel.classList.contains('active'))return;
  if(e.key==='ArrowLeft')colAngulo=Math.max(-1.25,colAngulo-.06);
  else if(e.key==='ArrowRight')colAngulo=Math.min(1.25,colAngulo+.06);
  else if(e.key==='Enter'||e.key===' '){e.preventDefault();colAtirar();return}
  else return;
  e.preventDefault();drawCol(performance.now());
});
$('colStart').addEventListener('click',()=>{
  $('colOverlay').classList.add('hide');colComecar()});
colGerar();colHud();drawCol(0);
