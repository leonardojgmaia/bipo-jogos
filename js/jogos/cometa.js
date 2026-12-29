/* Cometa — o cometa da guilda gira em órbita ao redor do planeta do
   observatório: são 3 anéis de órbita e ele não para de girar.
   Toque dentro da órbita para aproximar e fora dela para afastar
   (ou deslize para cima/baixo, ou setas), coletando a poeira de
   estrela do anel certo e desviando dos asteroides. São 3 voltas
   completas, cada uma mais rápida, até voltar ao observatório.
   Poeiras e asteroides sorteados a cada partida (nunca repete a
   anterior), sempre com espaço para trocar de anel a tempo. O
   asteroide fica na órbita volta após volta: só some se o cometa
   bater nele (perdendo 1 vida); desviou, ele continua lá na
   próxima volta. Entram 5 na 1ª volta, +1 na 2ª e +1 na 3ª
   (5/6/7 ativos por volta). A poeira não coletada também fica na
   órbita nas voltas seguintes, até ser coletada.
   Máximo: 40 poeiras × 35 + 3 voltas × 150 + chegada 150 = 2000. */
const cmtCv=$('cmtCanvas'),cmtCtx=cmtCv.getContext('2d');
const CMT_CX=160,CMT_CY=215,CMT_ANEIS=[78,104,130];
const CMT_VOLTAS=3,CMT_POEIRA=35,CMT_VOLTA_PTS=150,CMT_CHEGADA=150;
const CMT_POR_VOLTA=[13,13,14],CMT_ROCHAS=[5,6,7];
const CMT_VEL=[0.46,0.55,0.65]; /* radianos por segundo, por volta */
let cmtPts=0,cmtVidas=3,cmtOn=false,cmtPaused=false,cmtGen=0,cmtLast=0;
let cmtAng=0,cmtAnel=1,cmtRaio=CMT_ANEIS[1],cmtItens=[],cmtPoeiras=0;
let cmtMsg='',cmtMsgT=0,cmtFim=false,cmtFimT=0,cmtVenceu=false;
let cmtFx=[],cmtFlutua=[],cmtToque=null,cmtInvuln=0,cmtAssinatura='';
let cmtUltimoToque=0;
const cmtVoltaAtual=()=>Math.min(CMT_VOLTAS,
  Math.floor(cmtAng/(Math.PI*2))+1);
const cmtPos=(ang,raio)=>({x:CMT_CX+Math.cos(ang-Math.PI/2)*raio,
  y:CMT_CY+Math.sin(ang-Math.PI/2)*raio});

/* Sorteio da partida: poeiras de cada volta com ângulos espaçados
   (poeira vizinha em anel distante exige ângulo maior para dar
   tempo de trocar duas vezes) e sem sobrepor poeira de outra volta,
   porque a não coletada PERMANECE na órbita até ser coletada;
   asteroides cumulativos — 5 entram na 1ª volta, +1 na 2ª e +1 na
   3ª, e cada um também permanece até o cometa bater nele. Por isso
   todo asteroide confere distância de TODAS as poeiras: nunca a
   menos de 0,30 rad de uma poeira do mesmo anel (tempo de sobra
   para trocar de anel entre coletar e desviar, mesmo na volta mais
   rápida). A rota de coletar cada poeira na volta em que ela entra
   continua existindo, então o máximo de 2000 segue garantido. */
function cmtSortear(){
  const TAU=Math.PI*2;
  const dist=(a,b)=>{const d=Math.abs(a-b);return Math.min(d,TAU-d)};
  for(let tentativa=0;tentativa<300;tentativa++){
    /* asteroides primeiro: assim toda poeira já nasce longe deles */
    const rochas=[];
    let ok=true;
    for(let v=0;v<CMT_VOLTAS&&ok;v++){
      const novas=CMT_ROCHAS[v]-(v?CMT_ROCHAS[v-1]:0);
      let colocadas=0;
      for(let t=0;t<600&&colocadas<novas;t++){
        const ang=0.7+Math.random()*(TAU-1.0);
        const anel=Math.floor(Math.random()*3);
        if(rochas.some(r=>dist(r.ang,ang)<0.5))continue;
        rochas.push({ang:ang,anel:anel,voltaInicio:v});
        colocadas++;
      }
      if(colocadas<novas)ok=false;
    }
    if(!ok)continue;
    /* As 40 poeiras ocupam casas distintas ao redor da órbita
       (13 entram na 1ª volta, 13 na 2ª e 14 na 3ª, sorteadas):
       a não coletada fica lá sem sobrepor poeira de outra volta.
       Anéis vizinhos diferem no máximo 1 e nenhuma poeira nasce a
       menos de 0,30 rad de asteroide do mesmo anel. */
    const voltas=[];
    CMT_POR_VOLTA.forEach((qtd,v)=>{
      for(let i=0;i<qtd;i++)voltas.push(v)});
    voltas.sort(()=>Math.random()-0.5);
    let poeiras=null;
    for(let t=0;t<80&&!poeiras;t++){
      const inicio=0.55+Math.random()*0.2;
      const passo=(TAU-0.85-(inicio-0.55))/39;
      const angs=[];
      for(let i=0;i<40;i++)
        angs.push(inicio+i*passo+(Math.random()-0.5)*0.036);
      if(angs.some(ang=>rochas.some(r=>dist(r.ang,ang)<0.025)))
        continue;
      /* programação dinâmica: anéis alcançáveis casa a casa */
      const alcPorCasa=[];
      let alc=[0,1,2].filter(anel=>!rochas.some(r=>
        r.anel===anel&&dist(r.ang,angs[0])<0.30));
      alcPorCasa[0]=alc;
      for(let i=1;i<40&&alc.length;i++){
        alc=[0,1,2].filter(anel=>
          !rochas.some(r=>r.anel===anel&&dist(r.ang,angs[i])<0.30)&&
          alcPorCasa[i-1].some(a=>Math.abs(a-anel)<=1));
        alcPorCasa[i]=alc;
      }
      if(alcPorCasa.length<40||!alc.length)continue;
      const aneis=new Array(40);
      aneis[39]=alc[Math.floor(Math.random()*alc.length)];
      for(let i=39;i>0;i--){
        const de=alcPorCasa[i-1].filter(a=>
          Math.abs(a-aneis[i])<=1);
        aneis[i-1]=de[Math.floor(Math.random()*de.length)];
      }
      poeiras=angs.map((ang,i)=>({ang:ang,anel:aneis[i],
        voltaInicio:voltas[i]}));
    }
    if(!poeiras)continue;
    const itens=poeiras.map(p=>({total:p.voltaInicio*TAU+p.ang,
      ang:p.ang,voltaInicio:p.voltaInicio,anel:p.anel,
      tipo:'poeira',feito:false,giro:Math.random()*TAU}));
    rochas.forEach(r=>itens.push({total:r.voltaInicio*TAU+r.ang,
      ang:r.ang,voltaInicio:r.voltaInicio,anel:r.anel,tipo:'rocha',
      feito:false,giro:Math.random()*TAU,
      tam:0.85+Math.random()*0.4}));
    itens.sort((a,b)=>a.total-b.total);
    const assinatura=itens.map(i=>i.tipo[0]+i.anel+':'+
      i.total.toFixed(2)).join(';');
    if(assinatura===cmtAssinatura)continue;
    cmtAssinatura=assinatura;cmtItens=itens;return;
  }
}
function cmtHud(){
  $('cmtPoints').textContent=cmtPts;
  $('cmtPoeira').textContent=cmtPoeiras+'/40';
  $('cmtVolta').textContent=cmtVoltaAtual()+'/'+CMT_VOLTAS;
  $('cmtLives').textContent=cmtVidas;
}
function cmtTrocarAnel(dir){
  if(!cmtOn||cmtPaused||cmtFim)return;
  const novo=Math.max(0,Math.min(2,cmtAnel+dir));
  if(novo===cmtAnel){som.fx('clique');return}
  cmtAnel=novo;som.fx('orbita');
  const p=cmtPos(cmtAng,cmtRaio);
  for(let i=0;i<6;i++)cmtFx.push({x:p.x,y:p.y,
    vx:(Math.random()-.5)*70,vy:(Math.random()-.5)*70,
    vida:.4+Math.random()*.3,r:1.4+Math.random()*2});
}
function cmtAviso(txt){cmtMsg=txt;cmtMsgT=2.2}
function cmtCruzar(item){
  const anelAgora=Math.round((cmtRaio-CMT_ANEIS[0])/26);
  const p=cmtPos(item.ang,CMT_ANEIS[item.anel]);
  if(item.tipo==='poeira'){
    if(anelAgora!==item.anel)return;
    item.feito=true;cmtPoeiras++;cmtPts+=CMT_POEIRA;
    cmtFlutua.push({x:p.x,y:p.y-16,t:'+'+CMT_POEIRA,vida:1.1});
    for(let i=0;i<9;i++)cmtFx.push({x:p.x,y:p.y,
      vx:(Math.random()-.5)*110,vy:(Math.random()-.5)*110,
      vida:.45+Math.random()*.35,r:1.5+Math.random()*2.4});
    som.fx('estrela');cmtHud();
  }else{
    if(anelAgora!==item.anel||cmtInvuln>0)return;
    item.feito=true;cmtVidas--;cmtInvuln=1.3;
    for(let i=0;i<12;i++)cmtFx.push({x:p.x,y:p.y,
      vx:(Math.random()-.5)*150,vy:(Math.random()-.5)*150,
      vida:.5+Math.random()*.4,r:1.8+Math.random()*3});
    som.fx('pedra');
    if(cmtVidas<=0){
      cmtAviso('O cometa bateu e se apagou...');
      cmtFim=true;cmtVenceu=false;cmtFimT=1.5;
    }else cmtAviso('Bateu num asteroide! Restam '+cmtVidas+
      (cmtVidas===1?' vida.':' vidas.'));
    cmtHud();
  }
}
function cmtTerminar(){
  cmtOn=false;
  const r=store.saveScore('cometa',cmtPts);
  showEnd(cmtVenceu?'Voltou ao observatório!':'O cometa se apagou!',
    cmtPts,r,()=>$('cmtStart').click(),
    cmtVenceu?(cmtPoeiras===40
      ?'As 40 poeiras de estrela e as 3 voltas: órbita perfeita!'
      :'O cometa completou as 3 voltas com '+cmtPoeiras+
        ' poeiras de estrela na cauda.')
      :'O cometa se apagou na volta '+cmtVoltaAtual()+
        ' com '+cmtPoeiras+' poeiras de estrela coletadas.',
    'cometa');
}
function cmtDesenharPoeira(c,x,y,now,i){
  const pulsa=1+Math.sin(now/280+i*1.9)*0.16;
  c.save();c.translate(x,y);c.rotate(now/1400+i);
  c.fillStyle='rgba(255,224,102,.28)';
  c.beginPath();c.arc(0,0,13*pulsa,0,7);c.fill();
  c.fillStyle='#ffe066';c.strokeStyle='#e8a400';c.lineWidth=1.6;
  c.beginPath();
  for(let k=0;k<8;k++){
    const a=k*Math.PI/4,rr=(k%2?4.2:10.5)*pulsa;
    const px=Math.cos(a)*rr,py=Math.sin(a)*rr;
    if(k===0)c.moveTo(px,py);else c.lineTo(px,py);
  }
  c.closePath();c.fill();c.stroke();
  c.fillStyle='#fff6dd';c.beginPath();c.arc(0,0,3,0,7);c.fill();
  c.restore();
}
function cmtDesenharRocha(c,x,y,now,item){
  c.save();c.translate(x,y);c.rotate(item.giro+now/9000);
  c.scale(item.tam,item.tam);
  c.fillStyle='#8a7a68';c.strokeStyle='#5c4f3d';c.lineWidth=2;
  c.beginPath();
  const pontos=[[13,-4],[8,-12],[-3,-14],[-13,-6],[-14,5],[-6,13],
    [6,12],[14,4]];
  pontos.forEach((p,i)=>{if(i===0)c.moveTo(p[0],p[1]);
    else c.lineTo(p[0],p[1])});
  c.closePath();c.fill();c.stroke();
  c.fillStyle='#6e5f4c';
  c.beginPath();c.arc(-4,-3,4.4,0,7);c.fill();
  c.beginPath();c.arc(6,5,3.4,0,7);c.fill();
  c.beginPath();c.arc(5,-8,2.6,0,7);c.fill();
  c.fillStyle='rgba(255,246,221,.5)';
  c.beginPath();c.ellipse(-5,-9,6,3,-.6,0,7);c.fill();
  c.restore();
}
function cmtDesenharPlaneta(c,dia,now){
  /* planeta com continentes, calota e o observatório da guilda */
  const g=c.createRadialGradient(CMT_CX-18,CMT_CY-20,8,
    CMT_CX,CMT_CY,54);
  if(dia){g.addColorStop(0,'#9fe8c9');g.addColorStop(.55,'#4fc98a');
    g.addColorStop(1,'#2e8f66')}
  else{g.addColorStop(0,'#57b8a2');g.addColorStop(.55,'#2e7d74');
    g.addColorStop(1,'#1b4f5e')}
  c.fillStyle=g;c.beginPath();c.arc(CMT_CX,CMT_CY,52,0,7);c.fill();
  c.save();c.beginPath();c.arc(CMT_CX,CMT_CY,52,0,7);c.clip();
  c.fillStyle=dia?'rgba(64,145,220,.75)':'rgba(43,110,180,.8)';
  [[-28,14,24,15],[24,26,28,16],[30,-22,20,12],[-34,-18,17,11]]
    .forEach(m=>{c.beginPath();
      c.ellipse(CMT_CX+m[0],CMT_CY+m[1],m[2],m[3],.4,0,7);c.fill()});
  c.fillStyle='rgba(255,255,255,.9)';
  c.beginPath();c.ellipse(CMT_CX,CMT_CY-48,20,8,0,0,7);c.fill();
  c.beginPath();c.ellipse(CMT_CX+6,CMT_CY+49,24,8,0,0,7);c.fill();
  c.fillStyle=dia?'rgba(255,255,255,.55)':'rgba(255,255,255,.35)';
  const deriva=(now/90)%70;
  [[-40+deriva,-8],[10+deriva,18]].forEach(n=>{
    c.beginPath();c.ellipse(CMT_CX+n[0]-35,CMT_CY+n[1],17,5,0,0,7);
    c.fill()});
  c.restore();
  c.strokeStyle=dia?'rgba(46,143,102,.8)':'rgba(126,232,199,.55)';
  c.lineWidth=2;c.beginPath();c.arc(CMT_CX,CMT_CY,52,0,7);c.stroke();
  /* torre do observatório no topo, com telescópio e bandeirinha */
  const tx=CMT_CX,ty=CMT_CY-52;
  c.fillStyle=dia?'#e8dcc3':'#b8a888';
  c.fillRect(tx-9,ty-16,18,18);
  c.strokeStyle=dia?'#8a6d1f':'#6e5a33';c.lineWidth=1.8;
  c.strokeRect(tx-9,ty-16,18,18);
  c.fillStyle='#7b2ff7';
  c.beginPath();c.moveTo(tx-13,ty-16);c.lineTo(tx,ty-30);
  c.lineTo(tx+13,ty-16);c.closePath();c.fill();
  c.fillStyle=dia?'#8a5a2b':'#ffe9a8';
  c.fillRect(tx-3.5,ty-11,7,9);
  c.save();c.translate(tx+8,ty-20);c.rotate(-.7);
  c.fillStyle='#c9a227';c.fillRect(0,-3,20,6);
  c.fillStyle='#37c8d9';c.fillRect(17,-4,5,8);
  c.restore();
  c.strokeStyle='#8a5a2b';c.lineWidth=2;c.lineCap='round';
  c.beginPath();c.moveTo(tx,ty-30);c.lineTo(tx,ty-40);c.stroke();
  c.fillStyle='#f5c542';
  c.beginPath();c.moveTo(tx,ty-40);c.lineTo(tx+11,ty-36.5);
  c.lineTo(tx,ty-33);c.closePath();c.fill();
}
function cmtDesenharCometa(c,x,y,now){
  /* cauda atrás, contrária ao giro, com brilho de gelo */
  const tang=cmtAng; /* direção do movimento no topo é +x */
  const dirx=Math.cos(tang),diry=Math.sin(tang);
  const trem=1+Math.sin(now/90)*0.08;
  [['rgba(55,200,217,.4)',54,15],['rgba(126,232,199,.55)',42,10],
   ['rgba(189,243,250,.85)',30,6]].forEach(camada=>{
    const L=camada[1]*trem,W=camada[2];
    c.fillStyle=camada[0];c.beginPath();
    c.moveTo(x-diry*W*0.4,y+dirx*W*0.4);
    c.quadraticCurveTo(x-dirx*L*0.55-diry*W,y-diry*L*0.55+dirx*W,
      x-dirx*L,y-diry*L);
    c.quadraticCurveTo(x-dirx*L*0.55+diry*W,y-diry*L*0.55-dirx*W,
      x+diry*W*0.4,y-dirx*W*0.4);
    c.closePath();c.fill();
  });
  const g=c.createRadialGradient(x-4,y-4,2,x,y,13);
  g.addColorStop(0,'#ffffff');g.addColorStop(.6,'#dff4ff');
  g.addColorStop(1,'#8fd0ee');
  c.fillStyle=g;c.beginPath();c.arc(x,y,12,0,7);c.fill();
  c.strokeStyle='rgba(55,140,190,.8)';c.lineWidth=1.8;c.stroke();
  c.fillStyle='rgba(143,208,238,.7)';
  c.beginPath();c.arc(x-5,y+5,3.4,0,7);c.fill();
  c.beginPath();c.arc(x+6,y-6,2.6,0,7);c.fill();
  /* rostinho olhando para onde gira */
  const ox=dirx*2.6,oy=diry*2.6;
  c.fillStyle='#16233a';
  c.beginPath();c.arc(x-3.6+ox,y-1.6+oy,1.9,0,7);c.fill();
  c.beginPath();c.arc(x+3.6+ox,y-1.6+oy,1.9,0,7);c.fill();
  c.fillStyle='#fff';
  c.beginPath();c.arc(x-3+ox,y-2.2+oy,.7,0,7);c.fill();
  c.beginPath();c.arc(x+4.2+ox,y-2.2+oy,.7,0,7);c.fill();
  c.strokeStyle='#2a5a86';c.lineWidth=1.7;c.lineCap='round';
  c.beginPath();c.arc(x+ox,y+2.4+oy,3.4,.25,Math.PI-.25);c.stroke();
  c.fillStyle='rgba(255,150,170,.75)';
  c.beginPath();c.arc(x-7.4,y+2.6,2.4,0,7);c.fill();
  c.beginPath();c.arc(x+7.4,y+2.6,2.4,0,7);c.fill();
}
function drawCmt(t){
  const dia=window.temaDia,now=t||0,c=cmtCtx;
  const g=c.createLinearGradient(0,0,0,403);
  if(dia){g.addColorStop(0,'#8fd0ff');g.addColorStop(.55,'#cdeeff');
    g.addColorStop(1,'#eaf9ff')}
  else{g.addColorStop(0,'#070b26');g.addColorStop(.55,'#101a44');
    g.addColorStop(1,'#1a2a5e')}
  c.fillStyle=g;c.fillRect(0,0,320,403);
  if(dia){
    c.fillStyle='#ffe066';c.beginPath();c.arc(36,34,18,0,7);c.fill();
    c.strokeStyle='#f5c542';c.lineWidth=3.6;c.lineCap='round';
    for(let i=0;i<8;i++){const a=i*Math.PI/4+now/9000;
      c.beginPath();c.moveTo(36+Math.cos(a)*24,34+Math.sin(a)*24);
      c.lineTo(36+Math.cos(a)*31,34+Math.sin(a)*31);c.stroke()}
    c.fillStyle='rgba(255,255,255,.92)';
    [[248,36,34],[92,66,24],[282,368,30]].forEach(n=>{
      c.beginPath();c.ellipse(n[0],n[1],n[2],9,0,0,7);c.fill()});
  }else{
    for(let i=0;i<70;i++){
      c.globalAlpha=.35+.65*Math.abs(Math.sin(now/1000+i*1.7));
      c.fillStyle='#fff3c4';
      c.beginPath();c.arc((i*53)%320,(i*89)%403,
        i%7===0?2:1.3,0,7);c.fill();
    }
    c.globalAlpha=1;
    /* nebulosa roxa e lua no canto */
    const neb=c.createRadialGradient(268,330,4,268,330,86);
    neb.addColorStop(0,'rgba(157,92,255,.4)');
    neb.addColorStop(1,'rgba(157,92,255,0)');
    c.fillStyle=neb;c.fillRect(170,240,150,163);
    c.beginPath();c.arc(288,36,14,0,7);c.fillStyle='#eef7ff';c.fill();
    c.fillStyle='#0a1030';c.beginPath();c.arc(295,31,11.5,0,7);c.fill();
    c.fillStyle='rgba(255,243,196,.9)';
    c.beginPath();c.arc(30,364,2.4,0,7);c.fill();
    c.beginPath();c.arc(52,382,1.8,0,7);c.fill();
  }
  /* anéis de órbita tracejados, o atual destacado */
  CMT_ANEIS.forEach((raio,i)=>{
    c.strokeStyle=i===cmtAnel
      ?(dia?'rgba(232,164,0,.95)':'rgba(245,197,66,.95)')
      :(dia?'rgba(42,90,134,.4)':'rgba(189,243,250,.35)');
    c.lineWidth=i===cmtAnel?2.6:1.8;
    c.setLineDash([7,7]);c.lineDashOffset=-now/60;
    c.beginPath();c.arc(CMT_CX,CMT_CY,raio,0,7);c.stroke();
    c.setLineDash([]);
  });
  /* poeiras e asteroides já entrados ficam desenhados a volta
     inteira e nas seguintes (poeira só some ao coletar, asteroide
     só ao bater), mesmo atrás do cometa */
  const volta=cmtVoltaAtual()-1;
  cmtItens.forEach((item,i)=>{
    if(item.feito)return;
    if(item.tipo==='poeira'){
      if(volta<item.voltaInicio)return;
      const p=cmtPos(item.ang,CMT_ANEIS[item.anel]);
      cmtDesenharPoeira(c,p.x,p.y,now,i);
    }else{
      if(volta<item.voltaInicio)return;
      const p=cmtPos(item.ang,CMT_ANEIS[item.anel]);
      cmtDesenharRocha(c,p.x,p.y,now,item);
    }
  });
  cmtDesenharPlaneta(c,dia,now);
  /* cometa (pisca enquanto invulnerável) */
  const cp=cmtPos(cmtAng,cmtRaio);
  if(!(cmtInvuln>0&&Math.floor(now/110)%2===0))
    cmtDesenharCometa(c,cp.x,cp.y,now);
  /* faíscas */
  cmtFx.forEach(f=>{c.globalAlpha=Math.max(0,Math.min(1,f.vida*2));
    c.fillStyle='#ffe066';c.beginPath();c.arc(f.x,f.y,f.r,0,7);
    c.fill()});
  c.globalAlpha=1;
  /* mensagem (uma de cada vez) no céu */
  if(cmtMsg&&cmtMsgT>0){
    c.font='bold 13.5px Georgia';
    const larg=Math.min(306,c.measureText(cmtMsg).width+26);
    c.fillStyle=dia?'rgba(255,246,221,.95)':'rgba(10,16,48,.92)';
    if(c.roundRect){c.beginPath();c.roundRect(160-larg/2,12,larg,26,13);c.fill()}else c.fillRect(160-larg/2,12,larg,26);
    c.strokeStyle='#f5c542';c.lineWidth=2;c.stroke();
    c.fillStyle=dia?'#6e451f':'#ffe9a8';c.textAlign='center';
    c.textBaseline='middle';c.fillText(cmtMsg,160,26);
  }
  cmtFlutua.forEach(f=>{c.globalAlpha=Math.max(0,Math.min(1,f.vida*1.6));
    c.font='bold 16px Georgia';c.textAlign='center';
    c.fillStyle='#ffe066';c.strokeStyle='#7a5a00';c.lineWidth=3;
    c.strokeText(f.t,f.x,f.y);c.fillText(f.t,f.x,f.y)});
  c.globalAlpha=1;
}
function cmtLoop(t,gen){
  if(!cmtOn||cmtPaused||gen!==cmtGen)return;
  const dt=Math.max(0,Math.min(.05,(t-cmtLast)/1000||0));cmtLast=t;
  if(cmtMsgT>0)cmtMsgT-=dt;
  if(cmtInvuln>0)cmtInvuln-=dt;
  if(!cmtFim){
    const antes=cmtAng;
    const voltaAntes=Math.floor(antes/(Math.PI*2));
    cmtAng+=CMT_VEL[Math.max(0,Math.min(voltaAntes,CMT_VOLTAS-1))]*dt;
    /* troca de anel suave */
    const alvo=CMT_ANEIS[cmtAnel];
    cmtRaio+=(alvo-cmtRaio)*Math.min(1,dt*11);
    if(Math.abs(alvo-cmtRaio)<0.4)cmtRaio=alvo;
    cmtItens.forEach(item=>{
      if(item.feito)return;
      /* poeira e asteroide cruzam em toda volta desde que entraram,
         até coletar/bater */
      for(let v=item.voltaInicio;v<CMT_VOLTAS;v++){
        const alvo=v*Math.PI*2+item.ang;
        if(antes<alvo&&cmtAng>=alvo){cmtCruzar(item);break}
      }
    });
    const voltaDepois=Math.floor(cmtAng/(Math.PI*2));
    if(!cmtFim&&voltaDepois>voltaAntes){
      cmtPts+=CMT_VOLTA_PTS;
      if(voltaDepois>=CMT_VOLTAS){
        cmtPts+=CMT_CHEGADA;cmtAng=CMT_VOLTAS*Math.PI*2;
        cmtAviso('De volta ao observatório! +'+
          (CMT_VOLTA_PTS+CMT_CHEGADA));
        cmtFim=true;cmtVenceu=true;cmtFimT=1.5;
      }else{
        cmtAviso('Volta '+(voltaDepois+1)+' de '+CMT_VOLTAS+
          '! +'+CMT_VOLTA_PTS+' — mais rápido!');
        som.fx('par');
      }
      cmtHud();
    }
  }
  cmtFx=cmtFx.filter(f=>{f.vida-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;
    f.vx*=.96;f.vy*=.96;return f.vida>0});
  cmtFlutua=cmtFlutua.filter(f=>{f.vida-=dt;f.y-=32*dt;return f.vida>0});
  drawCmt(t);
  if(cmtFim){cmtFimT-=dt;if(cmtFimT<=0){cmtTerminar();return}}
  requestAnimationFrame(tt=>cmtLoop(tt,gen));
}
function cmtComecar(){
  cmtSortear();
  cmtPts=0;cmtVidas=3;cmtAng=0;cmtAnel=1;cmtRaio=CMT_ANEIS[1];
  cmtPoeiras=0;cmtFx=[];cmtFlutua=[];cmtInvuln=0;
  cmtFim=false;cmtVenceu=false;
  cmtAviso('Toque dentro ou fora da órbita para trocar de anel!');
  cmtMsgT=3.2;cmtHud();
  cmtOn=true;cmtPaused=false;cmtGen++;cmtLast=performance.now();
  const gen=cmtGen;requestAnimationFrame(t=>cmtLoop(t,gen));
}
cmtCv.addEventListener('pointerdown',e=>{
  if(!cmtOn||cmtPaused||cmtFim)return;
  cmtToque={x:e.clientX,y:e.clientY,usou:false,refY:e.clientY};
});
cmtCv.addEventListener('pointermove',e=>{
  if(!cmtToque||!cmtOn||cmtPaused||cmtFim)return;
  const dy=e.clientY-cmtToque.refY;
  if(Math.abs(dy)<26)return;
  cmtToque.usou=true;cmtToque.refY=e.clientY;
  cmtTrocarAnel(dy<0?1:-1); /* deslizar p/ cima afasta, p/ baixo aproxima */
});
function cmtToqueAnel(e){
  if(!cmtOn||cmtPaused||cmtFim)return;
  /* toque: dentro da órbita aproxima, fora afasta */
  const r=cmtCv.getBoundingClientRect();
  const x=(e.clientX-r.left)/r.width*320;
  const y=(e.clientY-r.top)/r.height*403;
  const dist=Math.hypot(x-CMT_CX,y-CMT_CY);
  if(dist>cmtRaio+12)cmtTrocarAnel(1);
  else if(dist<cmtRaio-12)cmtTrocarAnel(-1);
  else som.fx('clique');
}
cmtCv.addEventListener('pointerup',e=>{
  if(!cmtToque)return;
  const usou=cmtToque.usou;cmtToque=null;
  if(usou)return;
  cmtUltimoToque=Date.now();cmtToqueAnel(e);
});
/* reserva: se o pointerup se perder (ex. toque duplo barrado no
   iPhone), o clique ainda troca de anel — sem duplicar o toque */
cmtCv.addEventListener('click',e=>{
  if(Date.now()-cmtUltimoToque<400)return;
  cmtToqueAnel(e);
});
cmtCv.addEventListener('pointercancel',()=>{cmtToque=null});
addEventListener('keydown',e=>{
  if(!cmtOn||cmtPaused||cmtFim)return;
  const painel=document.querySelector('[data-panel="cometa"]');
  if(!painel||!painel.classList.contains('active'))return;
  if(e.key==='ArrowUp'||e.key==='w'||e.key==='W'){
    e.preventDefault();cmtTrocarAnel(1);
  }else if(e.key==='ArrowDown'||e.key==='s'||e.key==='S'){
    e.preventDefault();cmtTrocarAnel(-1);
  }
});
$('cmtStart').addEventListener('click',()=>{
  $('cmtOverlay').classList.add('hide');cmtComecar()});
cmtSortear();cmtHud();drawCmt(0);
