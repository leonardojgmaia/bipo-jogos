/* Forja — martele a espada no ritmo certo */
const fcv=$('forgeCanvas'),fctx=fcv.getContext('2d');
let forjaPts=0,forjaHits=0,forjaPos=0,forjaDir=1,forjaAlvo=0.5,forjaOn=false,forjaPaused=false,forjaGen=0,forjaLast=0,forjaFx=null,forjaSpark=[];
const FORJA_TOTAL=10;
function drawForge(t){
  const dia=window.temaDia;
  const g=fctx.createLinearGradient(0,0,0,403);
  if(dia){g.addColorStop(0,'#a9713f');g.addColorStop(1,'#6e451f')}
  else{g.addColorStop(0,'#3a2110');g.addColorStop(1,'#241305')}
  fctx.fillStyle=g;fctx.fillRect(0,0,320,403);
  /* fornalha */
  fctx.fillStyle=dia?'#8a5a2b':'#4a2c14';
  fctx.beginPath();fctx.moveTo(36,403);fctx.lineTo(36,250);fctx.quadraticCurveTo(36,180,110,180);
  fctx.lineTo(210,180);fctx.quadraticCurveTo(284,180,284,250);fctx.lineTo(284,403);fctx.closePath();fctx.fill();
  const chama=0.85+Math.sin((t||0)/140)*0.15;
  fctx.fillStyle='#e2543e';
  fctx.beginPath();fctx.ellipse(160,300,66,58*chama,0,0,7);fctx.fill();
  fctx.fillStyle='#f59e42';
  fctx.beginPath();fctx.ellipse(160,312,44,40*chama,0,0,7);fctx.fill();
  fctx.fillStyle='#ffe066';
  fctx.beginPath();fctx.ellipse(160,326,24,24*chama,0,0,7);fctx.fill();
  /* bigorna */
  fctx.fillStyle=dia?'#8d99c9':'#5b6aa8';
  fctx.beginPath();fctx.moveTo(70,238);fctx.lineTo(250,238);fctx.lineTo(228,262);fctx.lineTo(190,262);
  fctx.lineTo(190,292);fctx.lineTo(130,292);fctx.lineTo(130,262);fctx.lineTo(92,262);fctx.closePath();fctx.fill();
  fctx.fillStyle=dia?'#6b7ab0':'#39477a';fctx.fillRect(108,292,104,16);
  /* espada em brasa: brilho conforme o progresso */
  const prog=forjaHits/FORJA_TOTAL;
  const quente=forjaOn?1:0.55;
  fctx.save();fctx.translate(160,228);fctx.rotate(-0.06);
  fctx.fillStyle='rgba(255,'+Math.floor(120+prog*100)+',40,'+quente+')';
  fctx.beginPath();fctx.moveTo(-92,0);fctx.lineTo(58,-7);fctx.lineTo(84,0);fctx.lineTo(58,7);fctx.lineTo(-92,5);fctx.closePath();fctx.fill();
  fctx.fillStyle='#f5c542';fctx.fillRect(-102,-13,10,26);
  fctx.fillStyle='#6e451f';fctx.fillRect(-132,-5,32,10);
  fctx.fillStyle='#e2543e';fctx.beginPath();fctx.arc(-138,0,8,0,7);fctx.fill();
  fctx.restore();
  /* martelo */
  const batida=forjaFx?Math.max(0,1-(performance.now()-forjaFx.at)/220):0;
  fctx.save();fctx.translate(196,150+batida*44);fctx.rotate(-0.5+batida*0.45);
  fctx.fillStyle='#8a5a2b';fctx.fillRect(-5,-66,10,72);
  fctx.fillStyle=dia?'#8d99c9':'#5b6aa8';fctx.fillRect(-30,-92,60,30);
  fctx.restore();
  /* faiscas */
  forjaSpark.forEach(p=>{
    fctx.fillStyle='rgba(255,224,102,'+Math.max(0,p.vida)+')';
    fctx.beginPath();fctx.arc(p.x,p.y,p.r,0,7);fctx.fill();
  });
  /* barra do ritmo */
  fctx.fillStyle=dia?'rgba(255,246,221,.9)':'rgba(23,16,43,.85)';
  fctx.beginPath();fctx.roundRect(24,336,272,34,17);fctx.fill();
  fctx.fillStyle='#f59e42';fctx.fillRect(24+272*(forjaAlvo-0.14),336,272*0.28,34);
  fctx.fillStyle='#2f9e5f';fctx.fillRect(24+272*(forjaAlvo-0.045),336,272*0.09,34);
  const mx=24+forjaPos*272;
  fctx.fillStyle='#e2543e';
  fctx.beginPath();fctx.moveTo(mx,328);fctx.lineTo(mx+11,344);fctx.lineTo(mx-11,344);fctx.closePath();fctx.fill();
  fctx.fillRect(mx-3,344,6,30);
  /* progresso da lamina */
  fctx.fillStyle=dia?'rgba(255,246,221,.9)':'rgba(23,16,43,.85)';
  fctx.beginPath();fctx.roundRect(24,380,272,16,8);fctx.fill();
  fctx.fillStyle='#ffd94d';
  if(prog>0){fctx.beginPath();fctx.roundRect(24,380,272*prog,16,8);fctx.fill()}
  if(forjaFx){
    const age=(performance.now()-forjaFx.at)/550;
    if(age<1){
      fctx.fillStyle=dia?'#fff6dd':'#fff3c4';
      fctx.font='900 19px Cinzel,Georgia,serif';fctx.textAlign='center';
      fctx.fillText(forjaFx.txt,160,150-age*26);
    }else forjaFx=null;
  }
}
function forjaHud(){
  $('forjaPoints').textContent=forjaPts;
  $('forjaHits').textContent=forjaHits+'/'+FORJA_TOTAL;
}
function forjaFim(){
  forjaOn=false;
  const r=store.saveScore('forja',forjaPts);
  showEnd('Espada forjada!',forjaPts,r,()=>$('forjaStart').click(),
    'A lâmina da guilda ficou pronta em '+FORJA_TOTAL+' marteladas.','forja');
  drawForge(performance.now());
}
function forjaLoop(t,gen){
  if(!forjaOn||forjaPaused||gen!==forjaGen)return;
  const dt=Math.min(0.05,(t-forjaLast)/1000||0.016);forjaLast=t;
  const vel=0.75+forjaHits*0.09;
  forjaPos+=forjaDir*vel*dt;
  if(forjaPos>=1){forjaPos=1;forjaDir=-1}
  if(forjaPos<=0){forjaPos=0;forjaDir=1}
  forjaSpark.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=420*dt;p.vida-=dt*1.8});
  forjaSpark=forjaSpark.filter(p=>p.vida>0);
  drawForge(t);
  requestAnimationFrame(tt=>forjaLoop(tt,gen));
}
function martela(){
  if(!forjaOn||forjaPaused)return;
  const dist=Math.abs(forjaPos-forjaAlvo);
  let ganho,txt;
  if(dist<=0.045){ganho=50;txt='Perfeito! +50';som.fx('perfeito')}
  else if(dist<=0.14){ganho=25;txt='Bom! +25';som.fx('pedra')}
  else if(dist<=0.28){ganho=10;txt='+10';som.fx('pedra')}
  else{ganho=0;txt='Fora do ritmo!';som.fx('erro')}
  forjaPts+=ganho;forjaHits++;
  forjaAlvo=0.28+Math.random()*0.44; /* zona sorteada a cada martelada */
  forjaFx={at:performance.now(),txt};
  for(let i=0;i<16;i++)forjaSpark.push({x:150+Math.random()*40,y:222,
    vx:(Math.random()-0.5)*260,vy:-60-Math.random()*180,r:1.6+Math.random()*2.6,vida:0.9});
  forjaHud();
  if(forjaHits>=FORJA_TOTAL){
    const gen=forjaGen;
    setTimeout(()=>{if(gen===forjaGen&&forjaOn)forjaFim()},600);
  }
}
function startForja(){
  forjaPts=0;forjaHits=0;forjaPos=Math.random();forjaDir=Math.random()<.5?-1:1;forjaAlvo=0.28+Math.random()*0.44;forjaOn=true;forjaPaused=false;forjaFx=null;forjaSpark=[];
  $('forjaOverlay').classList.add('hide');
  forjaHud();forjaLast=performance.now();
  const gen=++forjaGen;
  requestAnimationFrame(t=>forjaLoop(t,gen));
}
drawForge(0);
$('forjaStart').addEventListener('click',startForja);
fcv.addEventListener('pointerdown',e=>{e.preventDefault();martela()});
addEventListener('keydown',e=>{
  if((e.key===' '||e.key==='Enter')&&forjaOn&&document.querySelector('[data-panel="forja"]').classList.contains('active')){
    e.preventDefault();martela();}
});
