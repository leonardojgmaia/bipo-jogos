/* Draquinho */
const cv=$('snakeCanvas'),ctx=cv.getContext('2d'),N=16,C=cv.width/N;
let snake,dir,food,snakePts=0,snakeTimer=null,gemFx=null;
function drawSnake(){
  ctx.fillStyle=window.temaDia?'#a8d8f0':'#1c1433';ctx.fillRect(0,0,cv.width,cv.height);
  ctx.fillStyle=window.temaDia?'#e53935':'#37c8d9';ctx.beginPath();ctx.moveTo(food.x*C+C/2,food.y*C+2);ctx.lineTo(food.x*C+C-3,food.y*C+C/2);ctx.lineTo(food.x*C+C/2,food.y*C+C-2);ctx.lineTo(food.x*C+3,food.y*C+C/2);ctx.closePath();ctx.fill();ctx.strokeStyle=window.temaDia?'#ffd0d0':'#bdf3fa';ctx.lineWidth=1.6;ctx.stroke();ctx.strokeStyle='#8a5a2b';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(food.x*C+C/2,food.y*C+4);ctx.lineTo(food.x*C+C/2+2,food.y*C);ctx.stroke();ctx.fillStyle='#22e6a8';ctx.beginPath();ctx.ellipse(food.x*C+C/2+5,food.y*C+3,4,2.5,-.6,0,7);ctx.fill();
  // asinhas roxas no pescoço, batendo, sem alargar muito o desenho
  if(snake.length>1){
    const n=snake[1],cx=n.x*C+C/2,cy=n.y*C+C/2;
    const flap=0.75+Math.sin(performance.now()/130)*0.25;
    const px=-dir.y,py=dir.x; // perpendicular à direção
    ctx.fillStyle='#9d5cff';
    [1,-1].forEach(side=>{
      const tx=cx+px*side*C*0.85*flap-dir.x*C*0.55, ty=cy+py*side*C*0.85*flap-dir.y*C*0.55;
      ctx.beginPath();
      ctx.moveTo(cx,cy);
      ctx.quadraticCurveTo(cx+px*side*C*0.55,cy+py*side*C*0.55,tx,ty);
      ctx.quadraticCurveTo(cx+px*side*C*0.35-dir.x*C*0.5,cy+py*side*C*0.35-dir.y*C*0.5,cx-dir.x*C*0.45,cy-dir.y*C*0.45);
      ctx.closePath();ctx.fill();
    });
  }
  snake.forEach((s,i)=>{ctx.fillStyle=i?'#27ae70':'#f5c542';ctx.fillRect(s.x*C+1,s.y*C+1,C-2,C-2)});
  // chifrinhos e olhinhos na cabeça
  const h=snake[0],hx=h.x*C+C/2,hy=h.y*C+C/2,px2=-dir.y,py2=dir.x;
  ctx.fillStyle='#e08a1e';
  [1,-1].forEach(side=>{
    ctx.beginPath();
    ctx.moveTo(hx+px2*side*5-dir.x*4,hy+py2*side*5-dir.y*4);
    ctx.lineTo(hx+px2*side*8-dir.x*11,hy+py2*side*8-dir.y*11);
    ctx.lineTo(hx+px2*side*2-dir.x*7,hy+py2*side*2-dir.y*7);
    ctx.closePath();ctx.fill();
  });
  ctx.fillStyle='#26200a';
  [1,-1].forEach(side=>{ctx.beginPath();ctx.arc(hx+px2*side*4+dir.x*3,hy+py2*side*4+dir.y*3,2,0,7);ctx.fill()});
  if(gemFx){const age=(performance.now()-gemFx.at)/450;if(age<1){ctx.strokeStyle='rgba(245,197,66,'+(1-age)+')';ctx.lineWidth=3;ctx.beginPath();ctx.arc(gemFx.x,gemFx.y,6+age*26,0,7);ctx.stroke()}else gemFx=null}
}
function newFood(){
  if(snake.length>=N*N)return; /* tabuleiro cheio: sem casa livre para a gema */
  do{food={x:Math.floor(Math.random()*N),y:Math.floor(Math.random()*N)}}
  while(snake.some(s=>s.x===food.x&&s.y===food.y))}
function snakeFim(titulo,extra){
  clearInterval(snakeTimer);snakeTimer=null;
  const r=store.saveScore('cobrinha-neon',snakePts);
  showEnd(titulo,snakePts,r,()=>$('snakeStart').click(),extra,'cobrinha');
}
function stepSnake(){
  const head={x:snake[0].x+dir.x,y:snake[0].y+dir.y};
  if(head.x<0||head.y<0||head.x>=N||head.y>=N||snake.some(s=>s.x===head.x&&s.y===head.y)){
    snakeFim('Fim da missão!','');return;
  }
  snake.unshift(head);
  if(head.x===food.x&&head.y===food.y){gemFx={x:food.x*C+C/2,y:food.y*C+C/2,at:performance.now()};som.fx('gema');snakePts+=10;$('snakePoints').textContent=snakePts;
    if(snake.length>=N*N){drawSnake();snakeFim('Tabuleiro completo!','O Draquinho preencheu todo o tabuleiro!');return}
    newFood()}
  else snake.pop();
  drawSnake();
}
$('snakeStart').onclick=()=>{$('snakeOverlay').classList.add('hide');
  snake=[{x:8,y:8},{x:7,y:8},{x:6,y:8}];dir={x:1,y:0};snakePts=0;
  $('snakePoints').textContent=0;newFood();drawSnake();
  clearInterval(snakeTimer);snakeTimer=setInterval(stepSnake,160);
  (function fx(){drawSnake();if(snakeTimer)requestAnimationFrame(fx)})();
};
document.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>{
  const [x,y]=b.dataset.dir.split(',').map(Number);
  if(dir&&!(x===-dir.x&&y===-dir.y))dir={x,y};
});
addEventListener('keydown',e=>{
  const m={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
  if(m&&dir&&!(m[0]===-dir.x&&m[1]===-dir.y))dir={x:m[0],y:m[1]};
});

