/* Masmorra — labirinto: pegue as gemas e a chave, fuja do fantasma e saia pela porta */
const mcv=$('dungeonCanvas'),mctx=mcv.getContext('2d');
const MC=11,MS=320/MC;
let maze=[],hero={x:0,y:0},ghost={x:10,y:10},gems=[],chave=null,porta={x:10,y:0};
let dunPassos=0,dunPts=0,dunVidas=3,dunTempo=90,dunOn=false,dunPaused=false,dunTimer=null,dunFx=null,temChave=false;
function geraLabirinto(){
  maze=Array.from({length:MC},()=>Array.from({length:MC},()=>({v:false,p:[1,1,1,1]})));
  const pilha=[[0,0]];maze[0][0].v=true;
  const dirs=[[0,-1,0,2],[1,0,1,3],[0,1,2,0],[-1,0,3,1]];
  while(pilha.length){
    const [x,y]=pilha[pilha.length-1];
    const livres=dirs.filter(([dx,dy])=>{const nx=x+dx,ny=y+dy;return nx>=0&&ny>=0&&nx<MC&&ny<MC&&!maze[ny][nx].v});
    if(!livres.length){pilha.pop();continue}
    const [dx,dy,lado,oposto]=livres[Math.floor(Math.random()*livres.length)];
    maze[y][x].p[lado]=0;maze[y+dy][x+dx].p[oposto]=0;maze[y+dy][x+dx].v=true;
    pilha.push([x+dx,y+dy]);
  }
  /* abre alguns atalhos para o labirinto respirar */
  for(let i=0;i<10;i++){
    const x=1+Math.floor(Math.random()*(MC-2)),y=1+Math.floor(Math.random()*(MC-2));
    const [dx,dy,lado,oposto]=dirs[Math.floor(Math.random()*4)];
    maze[y][x].p[lado]=0;maze[y+dy][x+dx].p[oposto]=0;
  }
}
function celulaLivre(minDist){
  let x,y,t=0;
  do{x=Math.floor(Math.random()*MC);y=Math.floor(Math.random()*MC);t++}
  while(t<200&&((Math.abs(x-hero.x)+Math.abs(y-hero.y))<minDist||
    gems.some(g=>g.x===x&&g.y===y)||(chave&&chave.x===x&&chave.y===y)||
    (porta.x===x&&porta.y===y)||(ghost.x===x&&ghost.y===y)));
  return {x,y};
}
function drawDungeon(){
  const dia=window.temaDia;
  mctx.fillStyle=dia?'#9aa48f':'#241743';mctx.fillRect(0,0,320,320);
  for(let y=0;y<MC;y++)for(let x=0;x<MC;x++){
    mctx.fillStyle=(x+y)%2?(dia?'#aebba2':'#2c1f57'):(dia?'#9aa48f':'#241743');
    mctx.fillRect(x*MS,y*MS,MS,MS);
  }
  /* porta de saida */
  const px=porta.x*MS,py=porta.y*MS;
  mctx.fillStyle=temChave?'#ffe066':'#6e451f';
  mctx.beginPath();mctx.moveTo(px+5,py+MS-3);mctx.lineTo(px+5,py+11);
  mctx.quadraticCurveTo(px+MS/2,py-2,px+MS-5,py+11);mctx.lineTo(px+MS-5,py+MS-3);mctx.closePath();mctx.fill();
  mctx.strokeStyle=dia?'#4a3319':'#f5c542';mctx.lineWidth=2;mctx.stroke();
  mctx.fillStyle=dia?'#4a3319':'#17102b';mctx.beginPath();mctx.arc(px+MS/2,py+MS/2+3,3,0,7);mctx.fill();
  /* gemas */
  gems.forEach(g=>{
    const cx=g.x*MS+MS/2,cy=g.y*MS+MS/2;
    mctx.fillStyle='#37c8d9';mctx.strokeStyle='#bdf3fa';mctx.lineWidth=1.6;
    mctx.beginPath();mctx.moveTo(cx,cy-9);mctx.lineTo(cx+7,cy);mctx.lineTo(cx,cy+9);mctx.lineTo(cx-7,cy);mctx.closePath();mctx.fill();mctx.stroke();
  });
  /* chave */
  if(chave){
    const cx=chave.x*MS+MS/2,cy=chave.y*MS+MS/2;
    mctx.strokeStyle='#7b2ff7';mctx.lineWidth=4;mctx.lineCap='round';
    mctx.beginPath();mctx.arc(cx-5,cy-5,5.5,0,7);mctx.stroke();
    mctx.beginPath();mctx.moveTo(cx-1,cy-1);mctx.lineTo(cx+9,cy+9);mctx.moveTo(cx+5,cy+5);mctx.lineTo(cx+10,cy);mctx.stroke();
  }
  /* paredes de pedra */
  mctx.strokeStyle=dia?'#5c6b57':'#8d99c9';mctx.lineWidth=4;mctx.lineCap='round';
  for(let y=0;y<MC;y++)for(let x=0;x<MC;x++){
    const p=maze[y][x].p,X=x*MS,Y=y*MS;
    mctx.beginPath();
    if(p[0]){mctx.moveTo(X,Y);mctx.lineTo(X+MS,Y)}
    if(p[1]){mctx.moveTo(X+MS,Y);mctx.lineTo(X+MS,Y+MS)}
    if(p[2]){mctx.moveTo(X,Y+MS);mctx.lineTo(X+MS,Y+MS)}
    if(p[3]){mctx.moveTo(X,Y);mctx.lineTo(X,Y+MS)}
    mctx.stroke();
  }
  /* fantasma */
  const gx=ghost.x*MS+MS/2,gy=ghost.y*MS+MS/2;
  mctx.fillStyle=dia?'#ffffff':'#d8c9ff';
  mctx.beginPath();mctx.arc(gx,gy-2,10,Math.PI,0);mctx.lineTo(gx+10,gy+10);
  mctx.lineTo(gx+5,gy+6);mctx.lineTo(gx,gy+10);mctx.lineTo(gx-5,gy+6);mctx.lineTo(gx-10,gy+10);mctx.closePath();mctx.fill();
  mctx.fillStyle='#26200a';
  mctx.beginPath();mctx.arc(gx-3.6,gy-3,1.9,0,7);mctx.arc(gx+3.6,gy-3,1.9,0,7);mctx.fill();
  mctx.beginPath();mctx.arc(gx,gy+2.6,2.4,0,7);mctx.fill();
  /* heroi de capacete */
  const hx=hero.x*MS+MS/2,hy=hero.y*MS+MS/2;
  mctx.fillStyle='#4a7fb5';mctx.beginPath();mctx.arc(hx,hy+3,9.5,0,7);mctx.fill();
  mctx.fillStyle='#ffe3d3';mctx.beginPath();mctx.arc(hx,hy-4,7.6,0,7);mctx.fill();
  mctx.fillStyle='#c9a227';mctx.beginPath();mctx.arc(hx,hy-6,8,Math.PI,0);mctx.fill();
  mctx.fillRect(hx-8,hy-7,16,3.4);
  mctx.fillStyle='#e2543e';mctx.fillRect(hx-1.8,hy-17,3.6,6);
  mctx.fillStyle='#26200a';
  mctx.beginPath();mctx.arc(hx-2.8,hy-3.4,1.5,0,7);mctx.arc(hx+2.8,hy-3.4,1.5,0,7);mctx.fill();
  mctx.strokeStyle='#26200a';mctx.lineWidth=1.6;
  mctx.beginPath();mctx.arc(hx,hy+0.6,3,0.25,Math.PI-0.25);mctx.stroke();
  if(dunFx){
    const age=(performance.now()-dunFx.at)/500;
    if(age<1){mctx.strokeStyle='rgba(245,197,66,'+(1-age)+')';mctx.lineWidth=4;
      mctx.beginPath();mctx.arc(dunFx.x,dunFx.y,8+age*26,0,7);mctx.stroke();
      mctx.fillStyle=dia?'#8a5a00':'#fff3c4';mctx.font='900 15px Cinzel,Georgia,serif';mctx.textAlign='center';
      mctx.fillText(dunFx.txt,dunFx.x,dunFx.y-16-age*18);
      requestAnimationFrame(()=>{if(dunOn)drawDungeon()});
    }else dunFx=null;
  }
}
function dunHud(){
  $('dunPoints').textContent=dunPts;
  $('dunTime').textContent=dunTempo;
  $('dunLives').textContent=dunVidas;
}
function dunFim(titulo,msg){
  dunOn=false;clearInterval(dunTimer);dunTimer=null;
  const r=store.saveScore('masmorra',dunPts);
  showEnd(titulo,dunPts,r,()=>$('dunStart').click(),msg,'masmorra');
  drawDungeon();
}
function fantasmaAnda(){
  /* o fantasma persegue pelo caminho mais curto (BFS), um passo por vez */
  const dirs=[[0,-1,0],[1,0,1],[0,1,2],[-1,0,3]];
  const visto=Array.from({length:MC},()=>Array(MC).fill(null));
  const fila=[[ghost.x,ghost.y]];visto[ghost.y][ghost.x]=[ghost.x,ghost.y];
  while(fila.length){
    const [x,y]=fila.shift();
    if(x===hero.x&&y===hero.y)break;
    dirs.forEach(([dx,dy,lado])=>{
      const nx=x+dx,ny=y+dy;
      if(nx<0||ny<0||nx>=MC||ny>=MC||maze[y][x].p[lado]||visto[ny][nx])return;
      visto[ny][nx]=[x,y];fila.push([nx,ny]);
    });
  }
  if(!visto[hero.y][hero.x])return;
  let [x,y]=[hero.x,hero.y];
  while(!(visto[y][x][0]===ghost.x&&visto[y][x][1]===ghost.y)){const p=visto[y][x];x=p[0];y=p[1]}
  ghost={x,y};
}
function dunMove(dx,dy){
  if(!dunOn||dunPaused)return;
  const lado=dy<0?0:dx>0?1:dy>0?2:3;
  if(maze[hero.y][hero.x].p[lado]){som.fx('erro');return}
  hero={x:hero.x+dx,y:hero.y+dy};
  som.fx('clique');
  const gi=gems.findIndex(g=>g.x===hero.x&&g.y===hero.y);
  if(gi>=0){gems.splice(gi,1);dunPts+=50;som.fx('gema');
    dunFx={x:hero.x*MS+MS/2,y:hero.y*MS+MS/2,at:performance.now(),txt:'+50'}}
  if(chave&&chave.x===hero.x&&chave.y===hero.y){
    chave=null;temChave=true;dunPts+=100;som.fx('perfeito');
    dunFx={x:hero.x*MS+MS/2,y:hero.y*MS+MS/2,at:performance.now(),txt:'Chave! +100'};
  }
  if(temChave&&hero.x===porta.x&&hero.y===porta.y){
    dunPts+=dunTempo*5;dunHud();som.fx('recorde');
    dunFim('Você escapou da masmorra!','Pegou o tesouro e saiu com '+dunTempo+'s de sobra. Bônus de tempo incluído!');
    return;
  }
  dunPassos++;if(dunPassos>6&&dunPassos%2===0)fantasmaAnda();
  if(ghost.x===hero.x&&ghost.y===hero.y){
    dunVidas--;som.fx('queda');
    dunFx={x:hero.x*MS+MS/2,y:hero.y*MS+MS/2,at:performance.now(),txt:'Ai! -1 vida'};
    hero={x:0,y:0};ghost={x:10,y:10};
    if(dunVidas<=0){dunHud();dunFim('O fantasma te pegou!','A masmorra venceu desta vez. Tente de novo, aventureiro!');return}
  }
  dunHud();drawDungeon();
}
function startDungeon(){
  geraLabirinto();
  hero={x:0,y:0};ghost={x:10,y:10};porta={x:10,y:0};
  gems=[];chave=null;temChave=false;
  for(let i=0;i<5;i++)gems.push(celulaLivre(4));
  chave=celulaLivre(6);
  dunPts=0;dunPassos=0;dunVidas=3;dunTempo=90;dunOn=true;dunPaused=false;dunFx=null;
  $('dunOverlay').classList.add('hide');
  dunHud();drawDungeon();
  clearInterval(dunTimer);
  dunTimer=setInterval(()=>{
    if(!dunOn||dunPaused)return;
    dunTempo--;dunHud();
    if(dunTempo<=0)dunFim('O tempo acabou!','A porta da masmorra se fechou. Seja mais rápido na próxima!');
  },1000);
}
geraLabirinto();gems=[{x:3,y:2},{x:7,y:5},{x:2,y:8}];chave={x:8,y:8};
drawDungeon();
$('dunStart').addEventListener('click',startDungeon);
document.querySelectorAll('[data-ddir]').forEach(b=>{
  b.addEventListener('pointerdown',e=>{e.preventDefault();
    const [dx,dy]=b.dataset.ddir.split(',').map(Number);dunMove(dx,dy)});
});
let dunTouch=null;
mcv.addEventListener('pointerdown',e=>{dunTouch=[e.clientX,e.clientY]});
mcv.addEventListener('pointerup',e=>{
  if(!dunTouch)return;
  const dx=e.clientX-dunTouch[0],dy=e.clientY-dunTouch[1];dunTouch=null;
  if(Math.max(Math.abs(dx),Math.abs(dy))<18)return;
  if(Math.abs(dx)>Math.abs(dy))dunMove(dx>0?1:-1,0);else dunMove(0,dy>0?1:-1);
});
addEventListener('keydown',e=>{
  if(!dunOn||!document.querySelector('[data-panel="masmorra"]').classList.contains('active'))return;
  const mapa={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],
    w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]};
  const m=mapa[e.key];
  if(m){e.preventDefault();dunMove(m[0],m[1])}
});
