/* Arqueira — tiro de precisão: você move a mira, o alvo se move (bem diferente do Estrela) */
const ac=$('archCanvas'),actx=ac.getContext('2d');
let archPts=0,arrows=10,archT=0,archAnim=null,shots=[],centers=0;
let cross={x:160,y:201},archPlaying=false,hitFx=null,archPh=0,archSpeed=1,archGen=0;
function targetPos(){
  return {x:160+Math.sin(archPh*1.3)*100,y:201+Math.sin(archPh*1.9)*130};
}
function drawArch(){
  actx.fillStyle=window.temaDia?'#a8d8f0':'#1c1433';actx.fillRect(0,0,ac.width,ac.height);
  const t=targetPos();
  [[56,'#f3e5c3'],[44,'#8a3324'],[33,'#f3e5c3'],[22,'#c0392b'],[11,'#f5c542']].forEach(([r,col])=>{
    actx.beginPath();actx.arc(t.x,t.y,r,0,7);actx.fillStyle=col;actx.fill();
  });
  shots.forEach(h=>{actx.fillStyle='rgba(10,6,24,.85)';actx.beginPath();actx.arc(t.x+h.dx,t.y+h.dy,4,0,7);actx.fill();actx.strokeStyle='rgba(10,6,24,.5)';actx.lineWidth=1.6;actx.beginPath();actx.moveTo(t.x+h.dx-7,t.y+h.dy-3);actx.lineTo(t.x+h.dx+7,t.y+h.dy+3);actx.moveTo(t.x+h.dx-3,t.y+h.dy+7);actx.lineTo(t.x+h.dx+3,t.y+h.dy-7);actx.stroke()});
  if(hitFx){const age=(performance.now()-hitFx.at)/450;if(age<1){actx.strokeStyle='rgba(245,197,66,'+(1-age)+')';actx.lineWidth=4;actx.beginPath();actx.arc(hitFx.x,hitFx.y,8+age*34,0,7);actx.stroke()}else hitFx=null}
  actx.strokeStyle='#ffd23f';actx.lineWidth=3;
  actx.beginPath();actx.arc(cross.x,cross.y,16,0,7);actx.stroke();
  actx.beginPath();actx.moveTo(cross.x-22,cross.y);actx.lineTo(cross.x+22,cross.y);
  actx.moveTo(cross.x,cross.y-22);actx.lineTo(cross.x,cross.y+22);actx.stroke();
  return t;
}
function archLoop(gen){
  if(gen!==archGen)return;
  archPh+=0.016*archSpeed;drawArch();
  if(archPlaying||hitFx)archAnim=requestAnimationFrame(()=>archLoop(gen));
}
function moveCross(e){
  const r=ac.getBoundingClientRect();
  cross.x=(e.clientX-r.left)*ac.width/r.width;
  cross.y=(e.clientY-r.top)*ac.height/r.height;
  if(!archPlaying)drawArch();
}
ac.addEventListener('pointermove',moveCross);
ac.addEventListener('pointerdown',e=>{moveCross(e);if(archPlaying)archShoot()});
$('archStart').onclick=()=>{$('archOverlay').classList.add('hide');
  archPts=0;arrows=10;shots=[];centers=0;archSpeed=1;archPh=Math.random()*10;archPlaying=true;
  $('archPoints').textContent=0;$('archArrows').textContent=arrows;
  cancelAnimationFrame(archAnim);archLoop(++archGen);
};
function archShoot(){
  if(!archPlaying||arrows<=0)return;
  const t=targetPos();
  const d=Math.hypot(cross.x-t.x,cross.y-t.y);
  const pts=d<=11?50:d<=22?30:d<=33?20:d<=44?10:d<=56?5:0;
  if(pts===50)centers++;
  som.fx('flecha');if(pts>0)setTimeout(()=>som.fx('alvo'),90);archPts+=pts;arrows--;archSpeed=1+(10-arrows)*0.12;if(pts>0)shots.push({dx:cross.x-t.x,dy:cross.y-t.y});hitFx={x:cross.x,y:cross.y,at:performance.now()};
  $('archPoints').textContent=archPts;$('archArrows').textContent=arrows;
  
  if(arrows===0){
    archPlaying=false;archLoop(archGen);
    const r=store.saveScore('acerte-o-alvo',archPts);
    
    showEnd('Fim das flechas!',archPts,r,()=>$('archStart').click(),centers?'Centros acertados: '+centers+'.':'','alvo');
  }
};
drawArch();

