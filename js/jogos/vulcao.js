/* Vulcão — suba a encosta pulando de saliência em saliência, fugindo
   da lava que enche a base e sobe sem parar e das brasas que caem,
   pegando os cristais no arco do pulo até fincar a bandeira na cratera.
   Cada degrau tem 2 ou 3 saliências alternativas bem espaçadas:
   toque à esquerda, no meio ou à direita para escolher o caminho.
   O cristal fica no arco de uma das rotas e é coletado por proximidade. */
const vulCv=$('vulCanvas'),vulCtx=vulCv.getContext('2d');
const VUL_META=40,VUL_BASE_Y=310;
let vulPts=0,vulDegrau=0,vulVidas=3,vulOn=false,vulPaused=false;
let vulGen=0,vulLast=0,vulInvuln=0,vulBrasas=[],vulBrasaT=2.2;
let vulFx=[],vulMsg='',vulMsgT=0,vulPulo=null,vulFimT=0;
let vulPlats=[],vulCristais={},vulLava=-85,vulCam=0,vulPx=160,vulPy=0;
/* gerador com semente: a encosta muda a cada partida, mas é estável nela */
function vulRand(seed){let s=seed>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
function vulGerar(){
  const rnd=vulRand((Math.random()*1e9)|0);
  /* vulPlats[i] = lista de saliências alternativas do degrau i */
  vulPlats=[[{x:160,y:0,w:104}]];vulCristais={};
  let y=0;
  for(let i=1;i<=VUL_META;i++){
    y+=48+rnd()*12;                       /* degraus bem espaçados: 48 a 60 */
    if(i===VUL_META){vulPlats.push([{x:160,y,w:170}]);break}
    /* 2 ou 3 caminhos por degrau, um em cada faixa da tela e bem
       separados entre si; a combinação de faixas muda a cada degrau */
    const padroes=[[-1,0,1],[-1,1],[-1,0],[0,1],[-1,0,1],[-1,1]];
    const faixas=padroes[Math.floor(rnd()*padroes.length)];
    const centros={ '-1':58+rnd()*34, '0':146+rnd()*28, '1':228+rnd()*34 };
    const opcoes=faixas.map(f=>({
      x:centros[f],y:y+(rnd()*10-5),       /* alturas levemente diferentes */
      w:faixas.length===3?50+rnd()*14:58+rnd()*18}));
    vulPlats.push(opcoes);
    if(i%4===0)                            /* cristal numa das rotas */
      vulCristais[i]={alvo:Math.floor(rnd()*opcoes.length),pego:false};
  }
}
function vulHud(){$('vulPoints').textContent=vulPts;
  $('vulAltura').textContent=vulDegrau;$('vulVidas').textContent=vulVidas}
function vulTelaY(wy){return VUL_BASE_Y-(wy-vulCam)}
/* posição do cristal: sobre a saliência da rota premiada do degrau i,
   no arco de chegada a ela vindo de qualquer caminho anterior */
function vulCristalPos(i){
  const b=vulPlats[i][vulCristais[i].alvo];
  return{x:b.x,y:b.y+46};
}
function vulPontoPulo(p,t){
  const u=1-t;
  return{x:u*u*p.x0+2*u*t*p.cx+t*t*p.x1,
         y:u*u*p.y0+2*u*t*p.cy+t*t*p.y1};
}
function drawVul(t){
  const dia=window.temaDia,now=t||0,c=vulCtx;
  if(!vulPlats.length)vulGerar();
  const g=c.createLinearGradient(0,0,0,403);
  if(dia){g.addColorStop(0,'#7ec8ee');g.addColorStop(.55,'#bfe8f2');g.addColorStop(1,'#f7e3b0')}
  else{g.addColorStop(0,'#160a26');g.addColorStop(.6,'#33163a');g.addColorStop(1,'#571f1f')}
  c.fillStyle=g;c.fillRect(0,0,320,403);
  if(dia){c.fillStyle='#ffe066';c.beginPath();c.arc(280,44,21,0,7);c.fill();
    c.fillStyle='rgba(255,224,102,.35)';c.beginPath();c.arc(280,44,30,0,7);c.fill();
    c.fillStyle='rgba(255,255,255,.94)';
    [[58,54],[238,86],[120,30]].forEach(([x,y])=>{
      c.beginPath();c.ellipse(x,y,34,12,0,0,7);c.ellipse(x+24,y-8,24,10,0,0,7);c.fill()});
  }else{c.fillStyle='#fff3c4';
    for(let i=0;i<30;i++){c.beginPath();c.arc((i*71)%320,(i*29)%150,1.6,0,7);c.fill()}
    c.beginPath();c.arc(42,42,15,0,7);c.fill();
    c.fillStyle='#160a26';c.beginPath();c.arc(50,37,12,0,7);c.fill()}
  /* montanhas ao fundo, com parallax suave */
  const par=(vulCam*0.12)%90;
  c.fillStyle=dia?'rgba(110,140,190,.55)':'rgba(58,42,90,.8)';
  for(let i=-1;i<4;i++){const bx=i*118-par;
    c.beginPath();c.moveTo(bx,403);c.lineTo(bx+58,238+(i%2)*26);
    c.lineTo(bx+118,403);c.closePath();c.fill()}
  /* cone do vulcão: a cratera desce na tela conforme o jogador sobe */
  const topo=vulPlats[VUL_META][0],crateraY=vulTelaY(topo.y+34);
  const coneTopo=Math.max(-70,crateraY),largTopo=74;
  const largBase=largTopo+(403-coneTopo)*0.62;
  c.fillStyle=dia?'#7d86b8':'#453058';
  c.beginPath();c.moveTo(160-largTopo,coneTopo);c.lineTo(160+largTopo,coneTopo);
  c.lineTo(160+largBase,403);c.lineTo(160-largBase,403);c.closePath();c.fill();
  c.fillStyle=dia?'rgba(255,255,255,.20)':'rgba(255,243,196,.10)';
  c.beginPath();c.moveTo(160-largTopo,coneTopo);c.lineTo(160,coneTopo);
  c.lineTo(160-largBase*0.35,403);c.lineTo(160-largBase,403);c.closePath();c.fill();
  c.fillStyle=dia?'rgba(40,30,80,.20)':'rgba(0,0,0,.28)';
  c.beginPath();c.moveTo(160,coneTopo);c.lineTo(160+largTopo,coneTopo);
  c.lineTo(160+largBase,403);c.lineTo(160+largBase*0.3,403);c.closePath();c.fill();
  /* textura de pedra rolando com a subida */
  c.fillStyle=dia?'rgba(58,42,106,.30)':'rgba(0,0,0,.32)';
  for(let i=0;i<24;i++){
    const wy=i*74+((i*37)%50),sy=vulTelaY(wy);
    if(sy<-12||sy>415)continue;
    const x=52+((i*97)%216);
    c.beginPath();c.moveTo(x-14,sy);c.lineTo(x,sy-6);c.lineTo(x+14,sy);
    c.lineTo(x,sy+6);c.closePath();c.fill()}
  /* rios de lava descendo pela encosta */
  [-52,52].forEach(dx=>{
    c.lineCap='round';
    [[10,'#c93a24'],[5,'#f5762e'],[2,'#ffc53d']].forEach(([lw,cor])=>{
      c.strokeStyle=cor;c.lineWidth=lw;c.beginPath();
      for(let sy=Math.max(-10,coneTopo);sy<=403;sy+=34){
        const abre=(sy-coneTopo)*0.30;
        const x=160+dx+Math.sign(dx)*abre+Math.sin(sy/40+now/800+dx)*5;
        sy===Math.max(-10,coneTopo)?c.moveTo(x,sy):c.lineTo(x,sy)}
      c.stroke()})});
  /* cratera fumegante (cresce na tela ao aproximar) */
  if(crateraY>-90){
    for(let i=0;i<5;i++){
      const f=((now/1400)+i/5)%1;
      c.fillStyle=dia?'rgba(255,255,255,.75)':'rgba(190,180,210,.5)';
      c.beginPath();c.ellipse(160+Math.sin(f*5+i)*16-f*22,crateraY-14-f*54,
        15+f*22,8+f*9,0,0,7);c.fill()}
    c.fillStyle=dia?'#5d679c':'#2e1f42';
    c.beginPath();c.ellipse(160,crateraY,80,17,0,0,7);c.fill();
    c.fillStyle='#f5762e';
    c.beginPath();c.ellipse(160,crateraY-1,60,12,0,0,7);c.fill();
    c.fillStyle='#ffc53d';
    c.beginPath();c.ellipse(160,crateraY-2,34,7,0,0,7);c.fill();
    /* bandeira da guilda fincada na borda */
    const fy=vulTelaY(topo.y);
    c.strokeStyle='#5a3a14';c.lineWidth=4;c.lineCap='round';
    c.beginPath();c.moveTo(238,fy);c.lineTo(238,fy-44);c.stroke();
    c.fillStyle='#7b2ff7';
    c.beginPath();c.moveTo(238,fy-44);c.lineTo(266,fy-35);c.lineTo(238,fy-26);
    c.closePath();c.fill();
    c.fillStyle='#f5c542';c.beginPath();c.arc(238,fy-46,4,0,7);c.fill()}
  /* base verde com árvores, só no comecinho */
  if(vulCam<150){
    const by=vulTelaY(-6);
    c.fillStyle=dia?'#4da35c':'#1d5c33';
    c.beginPath();c.ellipse(30,by+16,90,26,0,0,7);
    c.ellipse(296,by+18,90,26,0,0,7);c.fill();
    [[34,1],[66,.7],[262,.8],[292,1.1]].forEach(([x,s])=>{
      c.fillStyle='#6b4423';c.fillRect(x-2.5*s,by-12*s,5*s,13*s);
      c.fillStyle=dia?'#2e8b4a':'#14532d';
      c.beginPath();c.moveTo(x-15*s,by-10*s);c.lineTo(x,by-42*s);
      c.lineTo(x+15*s,by-10*s);c.closePath();c.fill()});
    /* acampamento */
    c.fillStyle='#e2543e';
    c.beginPath();c.moveTo(96,by);c.lineTo(114,by-26);c.lineTo(132,by);
    c.closePath();c.fill();
    c.fillStyle='#8f2d1d';
    c.beginPath();c.moveTo(114,by-26);c.lineTo(132,by);c.lineTo(114,by);
    c.closePath();c.fill()}
  /* arcos pontilhados para cada caminho do próximo degrau */
  if(vulOn&&!vulPulo&&vulDegrau<VUL_META){
    vulPlats[vulDegrau+1].forEach((alvo,idx)=>{
      const p=vulArco(vulPx,vulPy,alvo.x,alvo.y,vulDegrau+1,idx);
      c.fillStyle=dia?'rgba(58,42,106,.45)':'rgba(255,243,196,.5)';
      for(let k=1;k<7;k++){const q=vulPontoPulo(p,k/7);
        c.beginPath();c.arc(q.x,vulTelaY(q.y),2.1,0,7);c.fill()}})}
  /* saliências de pedra variadas seguindo a encosta; as do próximo
     degrau ganham borda dourada para mostrar os caminhos possíveis */
  vulPlats.forEach((opcoes,i)=>opcoes.forEach(p=>{
    const sy=vulTelaY(p.y);
    if(sy<-24||sy>430)return;
    const hw=p.w/2;
    c.fillStyle=dia?'#5d679c':'#3d2a55';
    c.beginPath();c.moveTo(p.x-hw,sy);c.lineTo(p.x+hw,sy);
    c.lineTo(p.x+hw*0.55,sy+15);c.lineTo(p.x,sy+21);c.lineTo(p.x-hw*0.55,sy+15);
    c.closePath();c.fill();
    c.fillStyle=dia?'#aab4cc':'#7a5c96';
    c.beginPath();c.ellipse(p.x,sy,hw,6.5,0,0,7);c.fill();
    c.fillStyle=dia?'#c7cfe8':'#9a7ab8';
    c.beginPath();c.ellipse(p.x-hw*0.25,sy-2,hw*0.55,3.6,0,0,7);c.fill();
    /* musgo e rachadura */
    c.fillStyle=dia?'#3f9e57':'#2e7d46';
    c.beginPath();c.ellipse(p.x-hw*0.55,sy-2.5,10,3.4,0,0,7);c.fill();
    c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=1.8;
    c.beginPath();c.moveTo(p.x+hw*0.3,sy+3);c.lineTo(p.x+hw*0.18,sy+11);c.stroke();
    if(vulOn&&i===vulDegrau+1){
      c.strokeStyle='#f5c542';c.lineWidth=2.6;
      c.beginPath();c.ellipse(p.x,sy,hw,6.5,0,0,7);c.stroke()}
  }));
  /* cristais por último, sempre na frente das saliências: o cristal
     fica no arco de chegada e nenhuma plataforma pode cobri-lo */
  vulPlats.forEach((opcoes,i)=>{
    /* cristal no arco de chegada à rota premiada deste degrau */
    const cr=vulCristais[i];
    if(cr&&!cr.pego&&i>vulDegrau-1){
      const pos=vulCristalPos(i),cy=vulTelaY(pos.y);
      if(cy>-30&&cy<430){
        const pulso=1+Math.sin(now/240+i)*0.1;
        c.fillStyle='rgba(55,200,217,.28)';
        c.beginPath();c.arc(pos.x,cy,21*pulso,0,7);c.fill();
        c.save();c.translate(pos.x,cy);c.scale(pulso,pulso);
        c.fillStyle='#37c8d9';
        c.beginPath();c.moveTo(0,-17);c.lineTo(10,-4);c.lineTo(6,14);
        c.lineTo(-6,14);c.lineTo(-10,-4);c.closePath();c.fill();
        c.fillStyle='#bdf3fa';
        c.beginPath();c.moveTo(0,-17);c.lineTo(10,-4);c.lineTo(0,-2);
        c.closePath();c.fill();
        c.strokeStyle='#e8fbff';c.lineWidth=2;c.lineCap='round';
        [[-16,-12],[15,-16],[17,6]].forEach(([x,y])=>{
          c.beginPath();c.moveTo(x-4,y);c.lineTo(x+4,y);
          c.moveTo(x,y-4);c.lineTo(x,y+4);c.stroke()});
        c.restore()}}
  });
  /* cinzas leves flutuando */
  c.fillStyle=dia?'rgba(90,80,90,.5)':'rgba(220,210,230,.55)';
  for(let i=0;i<16;i++){
    const x=(i*83+now/46*(1+i%3))%330-5;
    const y=(i*61+now/30*(1+(i%4)*.4))%420-8;
    c.beginPath();c.arc(x,y,1.6+(i%3)*.6,0,7);c.fill()}
  /* brasas alongadas com rastro de fagulhas */
  vulBrasas.forEach(b=>{
    const sy=vulTelaY(b.y);
    /* sombra avisando onde vai cair */
    const chao=vulTelaY(vulPy);
    if(sy<chao){c.fillStyle='rgba(0,0,0,.35)';
      c.beginPath();c.ellipse(b.x,chao+7,14,4.4,0,0,7);c.fill()}
    b.rastro.forEach((r,k)=>{
      c.fillStyle='rgba(245,118,46,'+(0.16+k*0.09)+')';
      c.beginPath();c.arc(r.x,vulTelaY(r.y),2+k*0.7,0,7);c.fill()});
    c.save();c.translate(b.x,sy);c.rotate(b.vx*0.004);
    const bg=c.createLinearGradient(0,-16,0,10);
    bg.addColorStop(0,'#ffe066');bg.addColorStop(.55,'#f5762e');
    bg.addColorStop(1,'#c93a24');
    c.fillStyle=bg;
    c.beginPath();c.moveTo(0,-17);
    c.quadraticCurveTo(7,-4,5.5,4);c.quadraticCurveTo(3,10,0,10);
    c.quadraticCurveTo(-3,10,-5.5,4);c.quadraticCurveTo(-7,-4,0,-17);
    c.closePath();c.fill();
    c.fillStyle='#fff3c4';
    c.beginPath();c.ellipse(0,1,2.6,5.5,0,0,7);c.fill();
    c.restore()});
  /* aventureiro escalando */
  const py=vulTelaY(vulPy);
  if(!(vulInvuln>0&&Math.floor(now/110)%2===0)){
    c.save();c.translate(vulPx,py);
    const voando=!!vulPulo,balanco=voando?Math.sin(now/70)*4:Math.sin(now/420)*1.2;
    /* pernas e botas */
    c.strokeStyle='#3a2a5e';c.lineWidth=5;c.lineCap='round';
    c.beginPath();c.moveTo(-4,-12);c.lineTo(-8+balanco,0);
    c.moveTo(4,-12);c.lineTo(8-balanco,0);c.stroke();
    /* manto roxo */
    c.fillStyle='#7b2ff7';
    c.beginPath();c.moveTo(-13,-6);c.quadraticCurveTo(-16,-32,0,-38);
    c.quadraticCurveTo(16,-32,13,-6);c.quadraticCurveTo(0,-1,-13,-6);
    c.closePath();c.fill();
    c.fillStyle='#5b21c4';c.fillRect(-12,-13,24,6);
    c.fillStyle='#f5c542';c.fillRect(-3.5,-13,7,6);
    /* mochila */
    c.fillStyle='#e2543e';
    c.beginPath();c.roundRect(-20,-34,9,19,4);c.fill();
    c.fillStyle='#f5a542';c.fillRect(-20,-29,9,4);
    /* cabeça e chapéu */
    c.fillStyle='#f2c49b';c.beginPath();c.arc(0,-46,11,0,7);c.fill();
    c.fillStyle='#8a5a2b';
    c.beginPath();c.ellipse(0,-54,16,5,0,0,7);c.fill();
    c.beginPath();c.arc(0,-54,9.5,Math.PI,0);c.fill();
    c.fillStyle='#6b4423';c.fillRect(-9.5,-56,19,4);
    c.fillStyle='#241457';
    c.beginPath();c.arc(-4,-46,1.8,0,7);c.arc(4,-46,1.8,0,7);c.fill();
    c.strokeStyle='#b06a3a';c.lineWidth=2;
    c.beginPath();c.arc(0,-41,4,0.15*Math.PI,0.85*Math.PI);c.stroke();
    /* braço com picareta */
    c.strokeStyle='#f2c49b';c.lineWidth=4.4;
    c.beginPath();c.moveTo(10,-30);c.lineTo(21,-42+balanco*.6);c.stroke();
    c.strokeStyle='#8a5a2b';c.lineWidth=3.4;
    c.beginPath();c.moveTo(14,-36+balanco*.6);c.lineTo(27,-50+balanco*.6);c.stroke();
    c.strokeStyle='#aab4cc';c.lineWidth=4;
    c.beginPath();c.moveTo(18,-52+balanco*.6);
    c.quadraticCurveTo(30,-54+balanco*.6,34,-44+balanco*.6);c.stroke();
    c.restore();
  }
  /* lava enchendo a base: superfície ondulada, borda brilhante, bolhas e rochas */
  const lavaY=vulTelaY(vulLava);
  if(lavaY<412){
    const lg=c.createLinearGradient(0,lavaY,0,403);
    lg.addColorStop(0,'#f5762e');lg.addColorStop(.35,'#e2543e');
    lg.addColorStop(1,'#a52a1a');
    c.fillStyle=lg;
    c.beginPath();c.moveTo(0,403);c.lineTo(0,lavaY+4);
    for(let x=0;x<320;x+=26)
      c.quadraticCurveTo(x+13,lavaY-5+Math.sin(now/260+x/22)*3.4,x+26,lavaY+3);
    c.lineTo(320,403);c.closePath();c.fill();
    c.strokeStyle='#ffc53d';c.lineWidth=3.4;c.lineCap='round';
    c.beginPath();
    for(let x=0;x<320;x+=26){
      const y0=lavaY+3+Math.sin(now/260+x/22)*2;
      x===0?c.moveTo(x,y0):c.quadraticCurveTo(x-13,lavaY-4+Math.sin(now/260+(x-13)/22)*3.4,x,y0)}
    c.stroke();
    for(let i=0;i<11;i++){
      const x=16+i*30+Math.sin(now/340+i*2.1)*6;
      const sobe=((now/26+i*23)%44);
      const y=lavaY+38-sobe;
      if(y>lavaY+7&&y<400){
        c.fillStyle='rgba(255,197,61,.85)';
        c.beginPath();c.arc(x,y,2.6+(i%3)*1.5,0,7);c.fill()}}
    c.fillStyle=dia?'#4a4468':'#241736';
    [[44,0],[150,1],[258,0]].forEach(([x,k])=>{
      const y=lavaY+9+Math.sin(now/300+k*2+x)*2.4;
      if(y<402){c.beginPath();c.moveTo(x-19,y);c.lineTo(x-6,y-8);
        c.lineTo(x+12,y-6);c.lineTo(x+20,y+2);c.lineTo(x,y+6);
        c.closePath();c.fill()}});
  }
  vulFx.forEach(f=>{const age=(performance.now()-f.at)/900;
    if(age<1){c.fillStyle=f.cor||(dia?'#8a5a00':'#ffe066');
      c.font='900 19px Cinzel,Georgia,serif';c.textAlign='center';
      c.fillText(f.txt,f.x,vulTelaY(f.y)-age*36)}});
  vulFx=vulFx.filter(f=>performance.now()-f.at<900);
  if(vulOn&&vulMsgT>0&&vulMsg){c.fillStyle=dia?'#3a2a08':'#fff3c4';
    c.font='900 16px Cinzel,Georgia,serif';c.textAlign='center';
    c.fillText(vulMsg,160,26)}
}
/* caminho escolhido pelo lado tocado: a saliência do próximo degrau
   mais perto da faixa tocada (esquerda, meio ou direita) */
function vulAlvo(lane){
  const opcoes=vulPlats[vulDegrau+1],centro=160+lane*107;
  let idx=0;
  opcoes.forEach((o,k)=>{
    if(Math.abs(o.x-centro)<Math.abs(opcoes[idx].x-centro))idx=k});
  return{idx,x:opcoes[idx].x,y:opcoes[idx].y};
}
/* arco do pulo; se o cristal está nesta rota, o voo passa por ele */
function vulArco(x0,y0,x1,y1,passo,idx){
  let cx=(x0+x1)/2,cy=Math.max(y0,y1)+66;
  const cr=vulCristais[passo];
  if(cr&&!cr.pego&&cr.alvo===idx){
    const pos=vulCristalPos(passo);
    cx=2*pos.x-(x0+x1)/2;cy=2*pos.y-(y0+y1)/2;
  }
  return{x0,y0,x1,y1,cx,cy};
}
function vulFim(venceu){
  vulOn=false;vulPulo=null;
  const r=store.saveScore('vulcao',vulPts);
  showEnd(venceu?'Cratera conquistada!':'A lava venceu!',vulPts,r,
    ()=>$('vulStart').click(),
    venceu?'Você fincou a bandeira da guilda no topo do vulcão!':
      'Você subiu '+vulDegrau+' saliências da encosta!','vulcao');
  drawVul(performance.now());
}
function vulPerderVida(motivo){
  if(vulInvuln>0||!vulOn)return;
  vulVidas--;vulHud();som.fx('erro');
  if(vulVidas<=0){vulFim(false);return}
  vulInvuln=1.7;vulMsg=motivo;vulMsgT=1.5;
  /* atingido: pula automaticamente para a próxima saliência e a lava
     continua subindo de onde está — nunca reinicia nem desce */
  if(!vulPulo&&vulDegrau<VUL_META){
    const cr=vulCristais[vulDegrau+1];
    if(cr&&!cr.pego){
      const tx=vulPlats[vulDegrau+1][cr.alvo].x;
      vulPular(tx<107?-1:(tx>213?1:0));
    }else vulPular(0);
  }
}
function vulPular(lane){
  if(!vulOn||vulPaused||vulPulo||vulDegrau>=VUL_META)return;
  const passo=vulDegrau+1,alvo=vulAlvo(lane);
  vulPulo=Object.assign(vulArco(vulPx,vulPy,alvo.x,alvo.y,passo,alvo.idx),
    {prog:0,passo});
  som.fx('virar');
}
function vulPousar(){
  vulDegrau=vulPulo.passo;vulPx=vulPulo.x1;vulPy=vulPulo.y1;vulPulo=null;
  vulPts+=10;som.fx('pedra');
  if(vulDegrau>=VUL_META){
    vulPts+=250;vulHud();som.fx('perfeito');
    vulFx.push({at:performance.now(),txt:'Topo +250',x:160,y:vulPy+70});
    vulMsg='Bandeira fincada!';vulMsgT=1.2;vulFimT=0.85;
  }
  vulHud();
}
function vulLoop(t,gen){
  if(!vulOn||vulPaused||gen!==vulGen)return;
  const dt=Math.min(0.05,(t-vulLast)/1000||0.016);vulLast=t;
  if(vulMsgT>0)vulMsgT-=dt;
  if(vulInvuln>0)vulInvuln-=dt;
  if(vulFimT>0){vulFimT-=dt;if(vulFimT<=0){vulFim(true);return}}
  if(vulPulo){
    vulPulo.prog+=dt/0.34;
    const q=vulPontoPulo(vulPulo,Math.min(1,vulPulo.prog));
    vulPx=q.x;vulPy=q.y;
    /* cristal coletado por proximidade durante o voo */
    const cr=vulCristais[vulPulo.passo];
    if(cr&&!cr.pego){
      const pos=vulCristalPos(vulPulo.passo);
      if(Math.hypot(vulPx-pos.x,vulPy-pos.y)<27){
        cr.pego=true;vulPts+=50;som.fx('gema');vulHud();
        vulFx.push({at:performance.now(),txt:'+50',x:pos.x,y:pos.y+24});
      }
    }
    if(vulPulo.prog>=1)vulPousar();
  }
  /* a lava sobe continuamente e rápido; pular NÃO empurra ela para
     baixo e ser alcançado NÃO faz ela descer/reiniciar */
  if(vulDegrau<VUL_META){
    vulLava+=(27+vulDegrau*0.45)*dt;
    if(vulLava>=vulPy-4&&!vulPulo){
      vulPerderVida('A lava te alcançou!');
      if(!vulOn)return;
    }
    /* brasas caem da cratera, com sombra avisando onde vão cair */
    vulBrasaT-=dt;
    if(vulBrasaT<=0){
      vulBrasaT=Math.max(1.15,2.05-vulDegrau*0.02)+Math.random()*0.5;
      vulBrasas.push({x:36+Math.random()*248,y:vulCam+430,
        vx:(Math.random()*2-1)*26,vy:225+vulDegrau*3.4+Math.random()*40,
        rastro:[]});
    }
  }
  vulBrasas.forEach(b=>{
    b.rastro.push({x:b.x,y:b.y+12});
    if(b.rastro.length>6)b.rastro.shift();
    b.x+=b.vx*dt;b.y-=b.vy*dt;
  });
  vulBrasas=vulBrasas.filter(b=>{
    if(Math.hypot(b.x-vulPx,b.y-(vulPy+30))<17){
      vulPerderVida('Brasa na cabeça!');
      return false;
    }
    if(b.y<vulLava+4||b.y<vulCam-70){if(b.y>vulCam-70)som.fx('pedra');return false}
    return true;
  });
  if(!vulOn)return;
  /* câmera acompanha a subida com suavidade */
  const alvoCam=Math.max(0,vulPy);
  vulCam+=(alvoCam-vulCam)*Math.min(1,dt*5);
  drawVul(t);
  requestAnimationFrame(tt=>vulLoop(tt,gen));
}
function startVul(){
  vulGerar();
  vulPts=0;vulDegrau=0;vulVidas=3;vulOn=true;vulPaused=false;
  vulPx=vulPlats[0][0].x;vulPy=vulPlats[0][0].y;vulCam=0;vulLava=-85;
  vulInvuln=0;vulBrasas=[];vulBrasaT=2.4;vulFx=[];vulPulo=null;vulFimT=0;
  vulMsg='Suba a encosta!';vulMsgT=2;
  $('vulOverlay').classList.add('hide');
  vulHud();vulLast=performance.now();
  const gen=++vulGen;
  requestAnimationFrame(t=>vulLoop(t,gen));
}
vulGerar();vulPx=vulPlats[0][0].x;vulPy=vulPlats[0][0].y;
vulHud();drawVul(0);
$('vulStart').addEventListener('click',startVul);
/* tocar à esquerda/direita escolhe aquele arco; no meio, o arco central */
vulCv.addEventListener('pointerdown',e=>{e.preventDefault();
  if(!vulOn||vulPaused)return;
  const r=vulCv.getBoundingClientRect();
  const x=(e.clientX-r.left)*320/r.width;
  vulPular(x<107?-1:(x>213?1:0));
});
addEventListener('keydown',e=>{
  if(!vulOn||vulPaused)return;
  if(e.code==='ArrowLeft'){e.preventDefault();vulPular(-1)}
  else if(e.code==='ArrowRight'){e.preventDefault();vulPular(1)}
  else if(e.code==='ArrowUp'||e.code==='Space'){e.preventDefault();vulPular(0)}});
