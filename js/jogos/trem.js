/* Trem — o trem da guilda sai da estação da colina e precisa
   chegar à estação do vale trocando de trilho nas bifurcações.
   São 18 trechos: em cada um, uma pedra ou tronco bloqueia um
   trilho e uma moeda espera no trilho livre. A rota é sorteada
   a cada partida (nunca repete a anterior) com trechos em que o
   melhor é seguir sem trocar (obstáculo no outro trilho, moeda
   no atual) e trechos em que é preciso trocar. O desvio fica
   bem antes do obstáculo, com placa de aviso mostrando o
   trilho bloqueado; além dela, o painel PRÓXIMO fica sempre
   visível no topo mostrando em qual linha vem o objeto e em
   qual vem a moeda, para decidir a chave com antecedência.
   Passar pelo trilho livre vale +75 e a
   moeda +25; chegar à estação vale +200, então o máximo é
   18×100 + 200 = 2000. Bater tira 1 de 3 vidas. */
const trmCv=$('trmCanvas'),trmCtx=trmCv.getContext('2d');
const TRM_TOTAL=18,TRM_TRILHOS=[196,316];
const TRM_X=126,TRM_PRIMEIRO=760,TRM_ESPACO=480;
const TRM_DESVIO=240,TRM_DIAG=120,TRM_CHEGADA=520;
const TRM_DIST_TOTAL=TRM_PRIMEIRO+(TRM_TOTAL-1)*TRM_ESPACO+TRM_CHEGADA;
let trmPts=0,trmOn=false,trmPaused=false,trmGen=0,trmLast=0;
let trmVidas=3,trmDist=0,trmVel=0,trmTrilho=1,trmY=TRM_TRILHOS[1];
let trmChave=1,trmCruzando=null;
let trmItens=[],trmFumaca=[],trmFlutua=[],trmAssinatura='';
let trmMsg='',trmMsgT=0,trmFim=false,trmFimT=0,trmShake=0,trmInvuln=0;
let trmChegou=false,trmPassados=0;
function trmSortear(){
  for(let t=0;t<300;t++){
    /* rota sorteada: parte dos trechos pede troca, parte pede
       seguir no mesmo trilho (obstáculo no outro, moeda neste) */
    const trocas=new Set();
    const nTrocas=9+Math.floor(Math.random()*4); /* 9 a 12 trocas */
    while(trocas.size<nTrocas)
      trocas.add(Math.floor(Math.random()*TRM_TOTAL));
    const lista=[];let rota=1,seguidas=0,ok=true;
    for(let i=0;i<TRM_TOTAL;i++){
      if(trocas.has(i)){rota=1-rota;seguidas++}else seguidas=0;
      if(seguidas>3){ok=false;break}
      lista.push({dist:TRM_PRIMEIRO+i*TRM_ESPACO,
        trilho:1-rota,rota:rota,troca:trocas.has(i),
        tipo:Math.random()<.5?'pedra':'tronco',resolvido:false});
    }
    if(!ok)continue;
    const assinatura=lista.map(a=>a.rota+a.tipo[0]).join('');
    if(assinatura===trmAssinatura)continue;
    trmAssinatura=assinatura;return lista;
  }
}
function trmHud(){
  $('trmPoints').textContent=trmPts;
  $('trmVidas').textContent=trmVidas;
  $('trmTrechos').textContent=trmPassados+'/'+TRM_TOTAL;
}
function trmAviso(txt){trmMsg=txt;trmMsgT=2.6}
function trmTrocar(destino){
  if(!trmOn||trmPaused||trmFim)return;
  const novo=destino===undefined?1-trmChave:destino;
  if(novo===trmChave)return;
  trmChave=novo;som.fx('clique');
  trmAviso(novo===0?'Chave para cima: troca no desvio!'
    :'Chave para baixo: troca no desvio!');
}
function trmTerminar(){
  trmOn=false;
  const r=store.saveScore('trem',trmPts);
  showEnd(trmChegou?'Chegou à estação!':'Descarrilou!',trmPts,r,
    ()=>$('trmStart').click(),
    trmPts===2000?'Viagem perfeita: todas as moedas e nenhum arranhão!'
      :trmChegou?'Os passageiros da guilda chegaram ao vale em segurança!'
      :'A equipe da guilda vai recolocar o trem nos trilhos.',
    'trem');
}
function drawTrmTrain(c,x,y,now,dia){
  const balanco=trmOn?Math.sin(now/90)*1.1:0;
  c.save();c.translate(x,y+balanco);
  if(trmShake>0)c.translate((Math.random()-.5)*5,(Math.random()-.5)*4);
  /* vagão */
  c.fillStyle='#c23a2e';c.beginPath();
  if(c.roundRect)c.roundRect(-118,-44,62,40,7);else c.rect(-118,-44,62,40);
  c.fill();
  c.fillStyle=dia?'#dff4ff':'#ffe9a8';
  c.fillRect(-108,-36,16,16);c.fillRect(-84,-36,16,16);
  c.fillStyle='#8a5a2b';c.fillRect(-56,-30,10,8);
  /* locomotiva de frente para a direita (sentido da viagem) */
  c.fillStyle='#7b2ff7';c.beginPath();
  if(c.roundRect)c.roundRect(-46,-48,96,44,8);else c.rect(-46,-48,96,44);
  c.fill();
  c.fillStyle='#5b3a8f';c.fillRect(-46,-72,38,30);
  c.fillStyle=dia?'#dff4ff':'#ffe9a8';c.fillRect(-38,-66,22,18);
  c.fillStyle='#3a2766';c.fillRect(22,-70,15,24);
  c.fillStyle='#f5c542';
  c.beginPath();c.moveTo(50,-18);c.lineTo(68,-4);c.lineTo(50,-4);
  c.closePath();c.fill();
  c.fillStyle='#ffe066';c.beginPath();c.arc(46,-34,6,0,7);c.fill();
  c.fillStyle='rgba(255,224,102,.28)';
  c.beginPath();c.moveTo(50,-38);c.lineTo(96,-26);c.lineTo(96,-12);
  c.lineTo(50,-28);c.closePath();c.fill();
  c.fillStyle='#f5c542';c.fillRect(-46,-14,96,5);
  /* maquinista na cabine, atrás */
  c.fillStyle='#f2c49b';c.beginPath();c.arc(-27,-57,6,0,7);c.fill();
  c.fillStyle='#2e7d46';c.fillRect(-34,-64,14,5);
  /* rodas girando */
  [[-96,11],[-70,11],[-24,13],[8,13],[38,10]].forEach(roda=>{
    c.fillStyle='#241743';c.beginPath();
    c.arc(roda[0],-2,roda[1],0,7);c.fill();
    c.strokeStyle='#f5c542';c.lineWidth=3;c.stroke();
    const a=trmDist/14;
    c.strokeStyle='#ffe9a8';c.lineWidth=2.4;
    c.beginPath();
    c.moveTo(roda[0]+Math.cos(a)*roda[1]*.75,-2+Math.sin(a)*roda[1]*.75);
    c.lineTo(roda[0]-Math.cos(a)*roda[1]*.75,-2-Math.sin(a)*roda[1]*.75);
    c.stroke();
  });
  c.restore();
}
/* Painel PRÓXIMO: sempre visível enquanto há trecho pela
   frente, mostrando o objeto (pedra/tronco) na linha em que
   ele vem e a moeda na linha livre — o jogador decide a chave
   antes de o objeto entrar na tela. A linha escolhida pela
   chave ganha contorno dourado e a barrinha embaixo mostra
   quanto falta para o desvio (prazo da decisão). */
function drawTrmProximo(c,dia,now){
  const item=trmItens.find(a=>!a.resolvido);
  if(!item)return;
  const ateDesvio=(item.dist-TRM_DESVIO)-trmDist;
  const px=104,py=42,pw=112,ph=88;
  c.save();
  c.fillStyle=dia?'rgba(255,246,221,.94)':'rgba(20,14,52,.92)';
  c.beginPath();
  if(c.roundRect)c.roundRect(px,py,pw,ph,10);else c.rect(px,py,pw,ph);
  c.fill();
  const urgente=ateDesvio>0&&ateDesvio<300;
  c.strokeStyle=urgente&&Math.floor(now/280)%2===0?'#e2543e':'#f5c542';
  c.lineWidth=urgente?3:2.2;c.stroke();
  c.fillStyle=dia?'#6e451f':'#ffe9a8';
  c.font='bold 11px Georgia';c.textAlign='center';
  c.textBaseline='middle';c.fillText('PRÓXIMO',px+pw/2,py+13);
  [0,1].forEach(tr=>{
    const ry=py+(tr===0?36:64);
    if(tr===trmChave){
      c.strokeStyle='#f5c542';c.lineWidth=2.4;
      c.beginPath();
      if(c.roundRect)c.roundRect(px+6,ry-13,pw-12,26,7);
      else c.rect(px+6,ry-13,pw-12,26);
      c.stroke();
    }
    /* trilho da linha */
    c.strokeStyle=dia?'#8a5a2b':'#d8d8e8';c.lineWidth=3;
    c.lineCap='round';
    c.beginPath();c.moveTo(px+14,ry+9);c.lineTo(px+pw-14,ry+9);c.stroke();
    const ox=px+pw-34;
    if(tr===item.trilho){
      if(item.tipo==='pedra'){
        c.fillStyle=dia?'#9aa3b2':'#6e7390';
        c.beginPath();c.moveTo(ox-17,ry+9);c.lineTo(ox-11,ry-11);
        c.lineTo(ox+1,ry-17);c.lineTo(ox+15,ry-7);c.lineTo(ox+18,ry+9);
        c.closePath();c.fill();
        c.strokeStyle=dia?'#6e7789':'#454a66';c.lineWidth=2;c.stroke();
      }else{
        c.fillStyle='#8a5a2b';c.beginPath();
        if(c.roundRect)c.roundRect(ox-19,ry-7,38,16,8);
        else c.rect(ox-19,ry-7,38,16);
        c.fill();
        c.fillStyle='#d9b380';c.beginPath();
        c.arc(ox-19,ry+1,8,0,7);c.fill();
        c.strokeStyle='#a8843f';c.lineWidth=1.8;
        c.beginPath();c.arc(ox-19,ry+1,4.4,0,7);c.stroke();
      }
      /* X vermelho junto ao objeto: linha bloqueada */
      c.strokeStyle='#e2543e';c.lineWidth=3;
      c.beginPath();
      c.moveTo(px+20,ry-8);c.lineTo(px+32,ry+4);
      c.moveTo(px+32,ry-8);c.lineTo(px+20,ry+4);c.stroke();
    }else{
      /* moeda na linha livre, igual à da cena */
      c.fillStyle='#ffe066';c.beginPath();
      c.arc(ox,ry-3,10,0,7);c.fill();
      c.strokeStyle='#b8860b';c.lineWidth=2.6;c.stroke();
      c.fillStyle='#b8860b';c.font='bold 11px Georgia';
      c.fillText('G',ox,ry-2);
      c.fillStyle='#57d977';c.beginPath();
      c.arc(px+26,ry-2,6,0,7);c.fill();
      c.strokeStyle='#1d5c33';c.lineWidth=1.8;c.stroke();
    }
  });
  /* barrinha: quanto falta para o desvio (prazo da chave) */
  const frac=Math.max(0,Math.min(1,ateDesvio/560));
  c.fillStyle=dia?'rgba(110,69,31,.25)':'rgba(255,233,168,.25)';
  c.beginPath();
  if(c.roundRect)c.roundRect(px+14,py+ph-9,pw-28,5,3);
  else c.rect(px+14,py+ph-9,pw-28,5);
  c.fill();
  if(frac>0){
    c.fillStyle=urgente?'#e2543e':'#f5c542';
    c.beginPath();
    if(c.roundRect)c.roundRect(px+14,py+ph-9,(pw-28)*frac,5,3);
    else c.rect(px+14,py+ph-9,(pw-28)*frac,5);
    c.fill();
  }
  c.restore();
}
function drawTrm(t){
  const dia=window.temaDia,now=t||0,c=trmCtx;
  const g=c.createLinearGradient(0,0,0,403);
  if(dia){g.addColorStop(0,'#8fd0f7');g.addColorStop(.55,'#d8f3e2');
    g.addColorStop(1,'#8fd47a')}
  else{g.addColorStop(0,'#1b1445');g.addColorStop(.55,'#2e2158');
    g.addColorStop(1,'#1d3a2e')}
  c.fillStyle=g;c.fillRect(0,0,320,403);
  if(dia){
    c.fillStyle='#ffe066';c.beginPath();c.arc(38,38,19,0,7);c.fill();
    c.fillStyle='rgba(255,255,255,.92)';
    [[150,42,34],[262,66,26]].forEach(n=>{
      c.beginPath();c.ellipse(n[0],n[1],n[2],10,0,0,7);c.fill()});
  }else{
    for(let i=0;i<70;i++){
      c.globalAlpha=.35+.65*Math.abs(Math.sin(now/1000+i*1.9));
      c.fillStyle='#fff3c4';c.beginPath();
      c.arc((i*47)%320,(i*61)%190,i%7===0?2:1.3,0,7);c.fill();
    }
    c.globalAlpha=1;
    c.beginPath();c.arc(288,40,15,0,7);c.fillStyle='#eef7ff';c.fill();
    c.fillStyle='#211852';c.beginPath();c.arc(295,35,12,0,7);c.fill();
  }
  /* colinas e pinheiros ao fundo, rolando devagar */
  c.fillStyle=dia?'#6fbf5e':'#24473a';
  c.beginPath();c.moveTo(0,403);c.lineTo(0,250);
  for(let x=0;x<=320;x+=40){
    const y=238+Math.sin((x+trmDist*.25)/70)*22;
    c.lineTo(x,y);
  }
  c.lineTo(320,403);c.closePath();c.fill();
  for(let i=0;i<7;i++){
    const x=320-((i*83+trmDist*.45)%380);
    const y=252+Math.sin((x+trmDist*.25)/70)*18;
    c.fillStyle=dia?'#2e7d46':'#173d2c';
    c.beginPath();c.moveTo(x,y-44);c.lineTo(x-13,y-6);c.lineTo(x+13,y-6);
    c.closePath();c.fill();
    c.fillStyle='#6e451f';c.fillRect(x-3,y-8,6,10);
  }
  /* chão */
  c.fillStyle=dia?'#a8d97e':'#2c5440';c.fillRect(0,348,320,55);
  /* estação de chegada aparece no fim */
  const chegadaX=TRM_X+(TRM_DIST_TOTAL-trmDist);
  if(chegadaX<430){
    const sx=chegadaX;
    c.fillStyle=dia?'#e8dcc3':'#4a4470';c.fillRect(sx,238,96,112);
    c.fillStyle='#c2437a';
    c.beginPath();c.moveTo(sx-8,240);c.lineTo(sx+48,206);
    c.lineTo(sx+104,240);c.closePath();c.fill();
    c.fillStyle=dia?'#8a5a2b':'#ffe9a8';
    c.fillRect(sx+14,262,20,26);c.fillRect(sx+62,262,20,26);
    c.fillStyle='#241743';c.fillRect(sx+38,296,22,54);
    c.fillStyle='#f5c542';c.fillRect(sx+8,246,80,13);
    c.fillStyle='#241743';c.font='bold 10px Georgia';
    c.textAlign='center';c.textBaseline='middle';
    c.fillText('ESTAÇÃO',sx+48,253);
    c.strokeStyle='#8a5a2b';c.lineWidth=4;
    c.beginPath();c.moveTo(sx-16,350);c.lineTo(sx-16,286);c.stroke();
    c.fillStyle='#57d977';
    c.beginPath();c.arc(sx-16,278,8,0,7);c.fill();
  }
  /* trilhos */
  TRM_TRILHOS.forEach((y,idx)=>{
    c.fillStyle=dia?'#c9b18a':'#5c4a72';c.fillRect(0,y+4,320,10);
    c.strokeStyle='#8a5a2b';c.lineWidth=4;
    for(let x=-((trmDist)%36);x<330;x+=36){
      c.beginPath();c.moveTo(x,y+3);c.lineTo(x,y+15);c.stroke();
    }
    c.strokeStyle=idx===trmTrilho?'#ffe066':'#d8d8e8';c.lineWidth=3.4;
    c.beginPath();c.moveTo(0,y);c.lineTo(320,y);c.stroke();
    c.strokeStyle='rgba(216,216,232,.55)';c.lineWidth=2.2;
    c.beginPath();c.moveTo(0,y+7);c.lineTo(320,y+7);c.stroke();
  });
  /* alavanca da bifurcação */
  c.save();c.translate(292,372);
  c.fillStyle='#6e451f';c.fillRect(-14,8,28,10);
  c.strokeStyle='#d8d8e8';c.lineWidth=4;c.lineCap='round';
  const ang=trmChave===0?-0.65:0.65;
  c.beginPath();c.moveTo(0,10);
  c.lineTo(Math.sin(ang)*26,10-Math.cos(ang)*26);c.stroke();
  c.fillStyle='#e2543e';c.beginPath();
  c.arc(Math.sin(ang)*26,10-Math.cos(ang)*26,7,0,7);c.fill();
  c.restore();
  /* desvios: diagonal ligando os trilhos, bem antes do obstáculo.
     Placa retangular escura antes do desvio mostra o trilho
     bloqueado (X vermelho) e o livre (círculo verde) — bem
     diferente da moeda dourada. Bandeira verde no trilho que a
     chave escolheu. Nada de seta amarela confundindo com moeda. */
  trmItens.forEach(item=>{
    const jx=TRM_X+((item.dist-TRM_DESVIO)-trmDist);
    if(jx<-220||jx>520)return;
    c.lineCap='round';
    [[0,1],[1,0]].forEach(par=>{
      const ativa=par[1]===trmChave;
      c.strokeStyle=ativa?'#ffe066':'rgba(216,216,232,.4)';
      c.lineWidth=ativa?5:2.6;
      c.beginPath();c.moveTo(jx,TRM_TRILHOS[par[0]]);
      c.lineTo(jx+TRM_DIAG,TRM_TRILHOS[par[1]]);c.stroke();
    });
    c.strokeStyle='rgba(216,216,232,.55)';c.lineWidth=2.2;
    c.beginPath();c.moveTo(jx,TRM_TRILHOS[0]+7);
    c.lineTo(jx+TRM_DIAG,TRM_TRILHOS[1]+7);c.stroke();
    c.beginPath();c.moveTo(jx,TRM_TRILHOS[1]+7);
    c.lineTo(jx+TRM_DIAG,TRM_TRILHOS[0]+7);c.stroke();
    c.strokeStyle='#8a5a2b';c.lineWidth=4;
    for(let k=0;k<=6;k++){
      const u=k/6,sx=jx+TRM_DIAG*u;
      const sy1=TRM_TRILHOS[0]+(TRM_TRILHOS[1]-TRM_TRILHOS[0])*u;
      const sy2=TRM_TRILHOS[1]+(TRM_TRILHOS[0]-TRM_TRILHOS[1])*u;
      c.beginPath();c.moveTo(sx-7,sy1+9);c.lineTo(sx+7,sy1+9);c.stroke();
      c.beginPath();c.moveTo(sx-7,sy2+9);c.lineTo(sx+7,sy2+9);c.stroke();
    }
    /* placa de aviso do trecho, entre os trilhos, antes do desvio */
    const px=jx-62,py=(TRM_TRILHOS[0]+TRM_TRILHOS[1])/2;
    c.fillStyle='#6e451f';c.fillRect(px-3,py+16,6,26);
    c.fillStyle='#241743';c.beginPath();
    if(c.roundRect)c.roundRect(px-19,py-27,38,54,6);
    else c.rect(px-19,py-27,38,54);
    c.fill();c.strokeStyle='#f5c542';c.lineWidth=2.4;c.stroke();
    [0,1].forEach(tr=>{
      const ry=py+(tr===0?-14:14);
      c.strokeStyle='rgba(216,216,232,.8)';c.lineWidth=2.6;
      c.beginPath();c.moveTo(px-14,ry+8);c.lineTo(px+14,ry+8);c.stroke();
      if(tr===item.trilho){
        c.strokeStyle='#e2543e';c.lineWidth=3.4;c.lineCap='round';
        c.beginPath();
        c.moveTo(px-7,ry-8);c.lineTo(px+7,ry+6);
        c.moveTo(px+7,ry-8);c.lineTo(px-7,ry+6);c.stroke();
      }else{
        c.fillStyle='#57d977';c.beginPath();
        c.arc(px,ry-1,6,0,7);c.fill();
        c.strokeStyle='#1d5c33';c.lineWidth=2;c.stroke();
      }
    });
    /* bandeira verde no início do trilho escolhido pela chave */
    const fy=TRM_TRILHOS[trmChave];
    c.strokeStyle='#d8d8e8';c.lineWidth=3;c.lineCap='round';
    c.beginPath();c.moveTo(jx-16,fy);c.lineTo(jx-16,fy-34);c.stroke();
    c.fillStyle='#57d977';c.beginPath();
    c.moveTo(jx-16,fy-34);c.lineTo(jx+8,fy-27);c.lineTo(jx-16,fy-20);
    c.closePath();c.fill();
  });
  /* obstáculos e moedas */
  trmItens.forEach(item=>{
    const x=TRM_X+(item.dist-trmDist);
    if(x<-60||x>380)return;
    const yObs=TRM_TRILHOS[item.trilho];
    const yLivre=TRM_TRILHOS[1-item.trilho];
    if(!item.resolvido){
      /* moeda no trilho livre */
      const pulso=1+Math.sin(now/240+item.dist)*0.12;
      c.save();c.translate(x,yLivre-34);c.scale(pulso,pulso);
      c.fillStyle='#ffe066';c.beginPath();c.arc(0,0,11,0,7);c.fill();
      c.strokeStyle='#b8860b';c.lineWidth=3;c.stroke();
      c.fillStyle='#b8860b';c.font='bold 12px Georgia';
      c.textAlign='center';c.textBaseline='middle';c.fillText('G',0,1);
      c.restore();
    }
    if(item.tipo==='pedra'){
      c.fillStyle=dia?'#9aa3b2':'#6e7390';
      c.beginPath();c.moveTo(x-24,yObs);c.lineTo(x-16,yObs-30);
      c.lineTo(x+2,yObs-40);c.lineTo(x+22,yObs-24);c.lineTo(x+26,yObs);
      c.closePath();c.fill();
      c.strokeStyle=dia?'#6e7789':'#454a66';c.lineWidth=2.6;c.stroke();
      c.beginPath();c.moveTo(x-8,yObs-30);c.lineTo(x+2,yObs-14);
      c.lineTo(x-4,yObs-2);c.stroke();
    }else{
      c.save();c.translate(x,yObs-13);c.rotate(-0.06);
      c.fillStyle='#8a5a2b';c.beginPath();
      if(c.roundRect)c.roundRect(-30,-13,60,26,12);else c.rect(-30,-13,60,26);
      c.fill();
      c.fillStyle='#d9b380';c.beginPath();c.arc(-30,0,13,0,7);c.fill();
      c.strokeStyle='#a8843f';c.lineWidth=2.4;
      c.beginPath();c.arc(-30,0,8,0,7);c.stroke();
      c.beginPath();c.arc(-30,0,3.6,0,7);c.stroke();
      c.strokeStyle='#6e451f';c.lineWidth=2.6;
      c.beginPath();c.moveTo(-12,-9);c.lineTo(24,-9);
      c.moveTo(-12,5);c.lineTo(24,5);c.stroke();
      c.restore();
    }
  });
  /* fumaça */
  trmFumaca.forEach(p=>{
    c.globalAlpha=Math.max(0,p.vida)*0.75;
    c.fillStyle=dia?'#ffffff':'#e8e4f5';
    c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.fill();
  });
  c.globalAlpha=1;
  if(trmInvuln>0&&Math.floor(now/110)%2===0)c.globalAlpha=.55;
  drawTrmTrain(c,TRM_X,trmY,now,dia);
  c.globalAlpha=1;
  /* barra de progresso */
  const total=TRM_DIST_TOTAL;
  c.fillStyle=dia?'rgba(255,246,221,.9)':'rgba(7,11,38,.85)';
  c.beginPath();
  if(c.roundRect)c.roundRect(18,382,220,9,5);else c.rect(18,382,220,9);
  c.fill();
  c.fillStyle='#f5c542';c.beginPath();
  const larg=Math.max(0,Math.min(220,220*trmDist/total));
  if(c.roundRect)c.roundRect(18,382,larg,9,5);else c.rect(18,382,larg,9);
  c.fill();
  drawTrmProximo(c,dia,now);
  if(trmMsg&&trmMsgT>0){
    c.font='bold 13.5px Georgia';
    const w=Math.min(306,c.measureText(trmMsg).width+26);
    c.fillStyle=dia?'rgba(255,246,221,.95)':'rgba(7,11,38,.92)';
    c.beginPath();
    if(c.roundRect)c.roundRect(160-w/2,12,w,26,13);
    else c.rect(160-w/2,12,w,26);
    c.fill();c.strokeStyle='#f5c542';c.lineWidth=2;c.stroke();
    c.fillStyle=dia?'#6e451f':'#ffe9a8';c.textAlign='center';
    c.textBaseline='middle';c.fillText(trmMsg,160,26);
  }
  trmFlutua.forEach(f=>{
    c.globalAlpha=Math.max(0,Math.min(1,f.vida*1.4));
    c.font='bold 16px Georgia';c.textAlign='center';
    c.fillStyle='#ffe066';c.strokeStyle='#7a5a00';c.lineWidth=3;
    c.strokeText(f.t,f.x,f.y);c.fillText(f.t,f.x,f.y);
  });
  c.globalAlpha=1;
}
function trmLoop(t,gen){
  if(!trmOn||trmPaused||gen!==trmGen)return;
  const dt=Math.max(0,Math.min(.05,(t-trmLast)/1000||0));trmLast=t;
  if(trmMsgT>0)trmMsgT-=dt;
  if(trmShake>0)trmShake-=dt;
  if(trmInvuln>0)trmInvuln-=dt;
  const total=TRM_DIST_TOTAL;
  if(!trmFim){
    const alvo=172+trmPassados*2.6;
    trmVel+=(alvo-trmVel)*Math.min(1,dt*1.6);
    if(trmDist>total-330)trmVel=Math.max(52,trmVel-150*dt);
    trmDist+=trmVel*dt;
    if(Math.random()<dt*9)trmFumaca.push({
      x:TRM_X+30,y:trmY-76,r:6+Math.random()*5,vida:.9});
    trmItens.forEach(item=>{
      const juncao=item.dist-TRM_DESVIO;
      if(!item.cruzou&&trmDist>=juncao){
        item.cruzou=true;
        if(trmChave!==trmTrilho&&!trmCruzando){
          /* trmTrilho só muda quando a travessia termina */
          trmCruzando={de:trmTrilho,para:trmChave,inicio:juncao};
          trmAviso('Atravessando o desvio...');
        }
      }
      /* resolve quando a frente da locomotiva alcança o trecho,
         já com o desvio totalmente atravessado (120px antes) */
      if(item.resolvido||trmDist<item.dist-50)return;
      item.resolvido=true;trmPassados++;
      if(trmTrilho===item.trilho){
        trmVidas--;trmShake=.55;trmInvuln=1.2;
        som.fx('queda');
        trmFlutua.push({x:150,y:trmY-92,t:'Bateu! -1 vida',vida:1.25});
        trmAviso(trmVidas>0?'Bateu! Troque de trilho antes do obstáculo.'
          :'O trem descarrilou!');
        if(trmVidas<=0){trmFim=true;trmFimT=1.5;trmChegou=false}
      }else{
        trmPts+=100;som.fx('perfeito');
        trmFlutua.push({x:150,y:trmY-92,t:'+100 moeda!',vida:1.15});
        trmAviso(trmPassados>=TRM_TOTAL?'Estação à vista!'
          :'Trilho livre! Olho no próximo obstáculo.');
      }
      trmHud();
    });
    if(!trmFim&&trmDist>=total){
      trmPts+=200;trmChegou=true;trmFim=true;trmFimT=1.6;
      som.fx('recorde');trmHud();
      trmFlutua.push({x:150,y:trmY-100,t:'Chegada +200',vida:1.5});
      trmAviso('Chegou à estação do vale!');
    }
  }
  if(trmCruzando){
    const u=Math.max(0,Math.min(1,(trmDist-trmCruzando.inicio)/TRM_DIAG));
    const suave=u*u*(3-2*u);
    trmY=TRM_TRILHOS[trmCruzando.de]
      +(TRM_TRILHOS[trmCruzando.para]-TRM_TRILHOS[trmCruzando.de])*suave;
    if(u>=1){trmTrilho=trmCruzando.para;trmCruzando=null}
  }else trmY=TRM_TRILHOS[trmTrilho];
  trmFumaca=trmFumaca.filter(p=>{
    p.vida-=dt;p.x-=34*dt;p.y-=30*dt;p.r+=13*dt;return p.vida>0});
  trmFlutua=trmFlutua.filter(f=>{f.vida-=dt;f.y-=28*dt;return f.vida>0});
  drawTrm(t);
  if(trmFim){trmFimT-=dt;if(trmFimT<=0){trmTerminar();return}}
  requestAnimationFrame(tt=>trmLoop(tt,gen));
}
function trmComecar(){
  trmItens=trmSortear();
  trmPts=0;trmVidas=3;trmDist=0;trmVel=150;trmTrilho=1;
  trmY=TRM_TRILHOS[1];trmChave=1;trmCruzando=null;trmFumaca=[];trmFlutua=[];
  trmFim=false;trmChegou=false;trmPassados=0;trmShake=0;trmInvuln=0;
  trmAviso('Mova a chave: o trem troca no desvio!');
  trmMsgT=3.2;trmHud();
  trmOn=true;trmPaused=false;trmGen++;trmLast=performance.now();
  const gen=trmGen;requestAnimationFrame(t=>trmLoop(t,gen));
}
trmCv.addEventListener('pointerdown',e=>{
  const r=trmCv.getBoundingClientRect();
  const y=(e.clientY-r.top)/r.height*403;
  trmTrocar(y<256?0:1);
});
addEventListener('keydown',e=>{
  if(!trmOn||trmPaused||trmFim)return;
  const painel=document.querySelector('[data-panel="trem"]');
  if(!painel||!painel.classList.contains('active'))return;
  if(e.key==='ArrowUp'||e.key==='w'||e.key==='W'){
    e.preventDefault();trmTrocar(0);
  }else if(e.key==='ArrowDown'||e.key==='s'||e.key==='S'){
    e.preventDefault();trmTrocar(1);
  }else if(e.key===' '||e.key==='Enter'){
    e.preventDefault();trmTrocar();
  }
});
$('trmStart').addEventListener('click',()=>{
  $('trmOverlay').classList.add('hide');trmComecar()});
trmItens=trmSortear();trmHud();drawTrm(0);
