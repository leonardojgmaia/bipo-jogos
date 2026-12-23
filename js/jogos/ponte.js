/* Ponte — segure para a tábua crescer, solte para atravessar o rio de pilar em pilar
   até a outra margem: 10 travessias (9 pilares + margem final com bônus). */
const ponCv=$('ponCanvas'),ponCtx=ponCv.getContext('2d');
const PON_TOTAL=10,PON_BASE=292;
let ponPts=0,ponTrav=0,ponVidas=3,ponOn=false,ponPaused=false,ponGen=0,ponLast=0;
let ponFase='espera',ponTabua=0,ponAng=0,ponHeroiX=58,ponQueda=0,ponFx=[],ponMsg='',ponMsgT=0;
let ponPlats=[],ponAtual=0,ponCamX=0,ponCamAlvo=0,ponPontes=[];
function ponHud(){$('ponPoints').textContent=ponPts;$('ponTrav').textContent=ponTrav+'/'+PON_TOTAL;$('ponLives').textContent=ponVidas}
/* mundo em coordenadas próprias: margem inicial, 9 pilares e margem final */
function ponGerarMundo(){
  /* margem inicial encostada no canto esquerdo da tela (x=0, câmera em 0) */
  ponPlats=[{x:0,larg:118,tipo:'margem'}];
  let x=118;
  for(let i=1;i<PON_TOTAL;i++){
    const dist=92+Math.min(48,i*5)+Math.random()*38;
    x+=dist;
    const larg=Math.max(30,56-i*2.4-Math.random()*10);
    ponPlats.push({x:x,larg:larg,tipo:'pilar'});
    x+=larg;
  }
  const distFinal=92+Math.random()*30;
  /* margem final larga: ao chegar, a câmera para com ela encostada no canto direito */
  ponPlats.push({x:x+distFinal,larg:190,tipo:'final'});
}
function ponCamMax(){const f=ponPlats[ponPlats.length-1];return Math.max(0,f.x+f.larg-320)}
function ponPilar(){return ponPlats[ponAtual]}
function ponProx(){return ponPlats[ponAtual+1]}
function ponOrigem(){const p=ponPilar();return p.x+p.larg}
function ponPosicaoEspera(){const p=ponPilar();
  return p.tipo==='final'?p.x+72:p.x+p.larg-24}
function drawPon(t){
  const dia=window.temaDia,now=t||0,c=ponCtx,cam=ponCamX;
  const g=c.createLinearGradient(0,0,0,403);
  if(dia){g.addColorStop(0,'#aee6d8');g.addColorStop(.65,'#e8f7d8');g.addColorStop(1,'#bfe8d8')}
  else{g.addColorStop(0,'#3a1408');g.addColorStop(.6,'#7a2e0e');g.addColorStop(1,'#2b1006')}
  c.fillStyle=g;c.fillRect(0,0,320,403);
  /* sol/lua com parallax bem lento */
  const astroX=268-(cam*0.04%340);
  if(dia){c.fillStyle='#ffe066';c.beginPath();c.arc(astroX,52,24,0,7);c.fill();
    c.fillStyle='rgba(255,255,255,.9)';
    for(let i=0;i<3;i++){const cx=((i*170+60-cam*0.12)%420+420)%420-50;
      c.beginPath();c.ellipse(cx,44+i*16,34,11,0,0,7);c.fill()}
  }else{c.fillStyle='#f59e42';c.beginPath();c.arc(160-(cam*0.04%200),238,42,0,7);c.fill();
    c.fillStyle='rgba(255,243,196,.9)';
    for(let i=0;i<22;i++){const sx=((i*71-cam*0.08)%340+340)%340-10;
      c.beginPath();c.arc(sx,(i*29)%110,1.6,0,7);c.fill()}}
  /* montanhas ao fundo com parallax (andam mais devagar que o mundo) */
  c.fillStyle=dia?'#7fb069':'#241743';
  const mOff=-(cam*0.32%176);
  c.beginPath();c.moveTo(-10,292);
  for(let x=mOff-176;x<360;x+=88){c.lineTo(x+44,232+((x/88)%2?16:0));c.lineTo(x+88,292)}
  c.lineTo(330,403);c.lineTo(-10,403);c.closePath();c.fill();
  /* rio com ondinhas correndo (parallax intermediário) */
  c.fillStyle=dia?'#37a8c9':'#5c2a10';c.fillRect(0,318,320,85);
  c.strokeStyle=dia?'#bdf3fa':'#f5c542';c.lineWidth=3;c.lineCap='round';
  for(let i=0;i<3;i++){const y=338+i*22,off=((now/24)+i*47-cam*0.55)%90;
    c.beginPath();for(let x=-90+off;x<330;x+=90){c.moveTo(x,y);c.quadraticCurveTo(x+22,y-7,x+45,y)}c.stroke()}
  const baseY=PON_BASE;
  /* plataformas do mundo (margens com grama, pilares de pedra) */
  ponPlats.forEach((p,idx)=>{
    const sx=p.x-cam;
    if(sx+p.larg<-10||sx>330)return;
    if(p.tipo==='pilar'){
      c.fillStyle=dia?'#9aa0a8':'#3a2a4a';c.fillRect(sx,baseY,p.larg,403-baseY);
      c.fillStyle=dia?'#7d8590':'#2b1d3a';c.fillRect(sx,baseY,p.larg,12);
      c.strokeStyle=dia?'rgba(58,42,8,.35)':'rgba(255,233,176,.3)';c.lineWidth=2;
      for(let y=baseY+30;y<403;y+=28){c.beginPath();c.moveTo(sx+4,y);c.lineTo(sx+p.larg-4,y);c.stroke()}
      if(idx===ponAtual+1){c.fillStyle='#f5c542';c.fillRect(sx+p.larg/2-5,baseY,10,12)}
    }else{
      /* margem: terra com grama por cima, descendo até o rio */
      c.fillStyle=dia?'#8a5a2b':'#4a2c14';c.fillRect(sx,baseY,p.larg,403-baseY);
      c.fillStyle=dia?'#57a64b':'#2e5d33';c.fillRect(sx,baseY,p.larg,16);
      c.strokeStyle=dia?'#3d7d34':'#1e4023';c.lineWidth=2;
      for(let gx=sx+6;gx<sx+p.larg-4;gx+=14){c.beginPath();c.moveTo(gx,baseY+2);c.lineTo(gx+3,baseY-6);c.stroke()}
      c.fillStyle=dia?'rgba(58,42,8,.3)':'rgba(255,233,176,.22)';
      for(let y=baseY+36;y<403;y+=30)c.fillRect(sx+6,y,p.larg-12,3);
      if(p.tipo==='final'){
        /* chegada: bandeira da guilda + árvore */
        const bx=sx+56;
        c.strokeStyle='#6e451f';c.lineWidth=5;c.beginPath();c.moveTo(bx,baseY);c.lineTo(bx,baseY-78);c.stroke();
        c.fillStyle='#7b2ff7';c.beginPath();c.moveTo(bx,baseY-78);c.lineTo(bx+34,baseY-66);c.lineTo(bx,baseY-54);c.closePath();c.fill();
        c.fillStyle='#f5c542';c.beginPath();c.arc(bx+11,baseY-66,4,0,7);c.fill();
        const ax=sx+138;
        c.fillStyle='#6e451f';c.fillRect(ax-4,baseY-44,8,44);
        c.fillStyle=dia?'#3d7d34':'#1e4023';
        c.beginPath();c.arc(ax,baseY-62,24,0,7);c.fill();
        c.beginPath();c.arc(ax-18,baseY-46,16,0,7);c.fill();
        c.beginPath();c.arc(ax+18,baseY-46,16,0,7);c.fill();
      }else{
        /* margem inicial: plaquinha de partida */
        const px=sx+36;
        c.fillStyle='#6e451f';c.fillRect(px-2,baseY-34,4,34);
        c.fillStyle='#a06a35';c.fillRect(px-16,baseY-52,34,20);
        c.strokeStyle='#6e451f';c.lineWidth=2;c.strokeRect(px-16,baseY-52,34,20);
        c.fillStyle='#fff3c4';c.font='900 11px Cinzel,Georgia,serif';c.textAlign='center';
        c.fillText('RIO',px+1,baseY-38);
      }
    }
  });
  /* pontes já atravessadas: ficam no lugar atrás do herói, não somem */
  ponPontes.forEach(p=>{
    const sx=p.x-cam;
    if(sx+p.larg<-10||sx>330)return;
    c.fillStyle='#a06a35';c.fillRect(sx,baseY-7,p.larg,7);
    c.fillStyle='#7c4f22';for(let x=12;x<p.larg;x+=22)c.fillRect(sx+x,baseY-7,3,7);
  });
  /* tábua: cresce em pé (-90°) e deita até ficar RETA (0°) sobre os pilares */
  if(ponTabua>0){
    c.save();c.translate(ponOrigem()-cam,baseY);c.rotate(ponAng);
    c.fillStyle='#a06a35';c.fillRect(0,-7,ponTabua,7);
    c.fillStyle='#7c4f22';for(let x=12;x<ponTabua;x+=22)c.fillRect(x,-7,3,7);
    c.restore();
  }
  /* aventureiro andando sobre a tábua reta / margem */
  const hx=ponHeroiX-cam,hy=baseY+ponQueda;
  const passo=(ponFase==='anda'||ponFase==='chega')?Math.sin(now/110)*6:0;
  c.strokeStyle='#3a2a08';c.lineWidth=5.5;c.lineCap='round';
  c.beginPath();c.moveTo(hx,hy-30);c.lineTo(hx+passo,hy-2);c.stroke();
  c.beginPath();c.moveTo(hx,hy-30);c.lineTo(hx-passo,hy-2);c.stroke();
  c.fillStyle='#2e7d46';c.beginPath();c.moveTo(hx,hy-62);c.lineTo(hx+14,hy-26);c.lineTo(hx-14,hy-26);c.closePath();c.fill();
  c.fillStyle='#f5c542';c.fillRect(hx-7,hy-42,14,5);
  c.strokeStyle='#f2c49b';c.lineWidth=5;
  c.beginPath();c.moveTo(hx,hy-56);c.lineTo(hx+16,hy-40+(ponFase==='cresce'?-14:0));c.stroke();
  c.beginPath();c.moveTo(hx,hy-56);c.lineTo(hx-14,hy-42);c.stroke();
  c.fillStyle='#f2c49b';c.beginPath();c.arc(hx,hy-72,13,0,7);c.fill();
  c.fillStyle='#e2543e';c.beginPath();c.moveTo(hx-15,hy-78);c.lineTo(hx+15,hy-78);c.lineTo(hx,hy-98);c.closePath();c.fill();
  c.fillStyle='#ffe066';c.beginPath();c.arc(hx,hy-98,4.5,0,7);c.fill();
  c.fillStyle='#3a2a08';c.beginPath();c.arc(hx+5,hy-71,1.8,0,7);c.fill();
  ponFx.forEach(f=>{const age=(performance.now()-f.at)/850;
    if(age<1){c.fillStyle=f.cor||(dia?'#8a5a00':'#ffe066');c.font='900 18px Cinzel,Georgia,serif';c.textAlign='center';c.fillText(f.txt,f.x-cam,f.y-age*34)}});
  ponFx=ponFx.filter(f=>performance.now()-f.at<850);
  if(ponOn&&ponMsgT>0&&ponMsg){c.fillStyle=dia?'#3a2a08':'#fff3c4';c.font='900 16px Cinzel,Georgia,serif';c.textAlign='center';c.fillText(ponMsg,160,34)}
}
function ponFim(venceu){
  ponOn=false;
  const r=store.saveScore('ponte',ponPts);
  showEnd(venceu?'Atravessou!':'Caiu no rio!',ponPts,r,()=>$('ponStart').click(),
    venceu?'Você chegou à outra margem do rio da guilda!'
          :'Você atravessou '+ponTrav+' de '+PON_TOTAL+' travessias.','ponte');
  drawPon(performance.now());
}
function ponLoop(t,gen){
  if(!ponOn||ponPaused||gen!==ponGen)return;
  const dt=Math.min(0.05,(t-ponLast)/1000||0.016);ponLast=t;
  if(ponMsgT>0)ponMsgT-=dt;
  /* câmera suave seguindo o herói: o fundo anda junto (parallax no desenho);
     travada entre 0 (margem inicial no canto esquerdo) e o fim do mundo
     (margem final encostada no canto direito ao chegar) */
  ponCamAlvo=ponAtual>=PON_TOTAL?ponCamMax()
    :Math.min(ponCamMax(),Math.max(0,ponHeroiX-72));
  ponCamX+=(ponCamAlvo-ponCamX)*Math.min(1,dt*3.2);
  if(Math.abs(ponCamAlvo-ponCamX)<0.4)ponCamX=ponCamAlvo;
  if(ponFase==='cresce'){
    ponTabua=Math.min(280,ponTabua+dt*(120+ponTrav*5));
  }else if(ponFase==='deita'){
    /* deita até ficar RETA (ângulo 0), sem passar do horizontal */
    ponAng=Math.min(0,ponAng+dt*2.6);
    if(ponAng>=0){ponAng=0;ponFase='anda'}
  }else if(ponFase==='anda'){
    ponHeroiX+=dt*105;
    const fimTabua=ponOrigem()+ponTabua,prox=ponProx();
    const pousou=fimTabua>=prox.x&&fimTabua<=prox.x+prox.larg;
    const destino=pousou?Math.min(fimTabua,prox.x+prox.larg-24):fimTabua;
    if(ponHeroiX>=destino){
      if(pousou){
        /* a ponte atravessada fica no lugar, formando o caminho atrás;
           zera a tábua atual já aqui, senão ela é desenhada de novo a
           partir da borda do pilar novo (ponAtual avança) e apaga depois */
        ponPontes.push({x:ponOrigem(),larg:ponTabua});
        ponTabua=0;ponAng=0;
        const centro=prox.tipo==='pilar'&&Math.abs(fimTabua-(prox.x+prox.larg/2))<=7;
        ponTrav++;ponAtual++;
        if(prox.tipo==='final'){
          ponPts+=50+200;
          som.fx('perfeito');
          ponFx.push({at:performance.now(),txt:'Chegada +250',x:prox.x+60,y:210});
          ponFase='chega';ponMsg='Outra margem!';ponMsgT=2;
        }else{
          ponPts+=50+(centro?30:0);
          som.fx(centro?'perfeito':'gema');
          ponFx.push({at:performance.now(),txt:centro?'Centro +80':'+50',x:prox.x+prox.larg/2,y:230});
          ponFase='chega';
          ponMsg=ponTrav===PON_TOTAL-1?'Última: a outra margem!':'Segure para a próxima!';ponMsgT=1.6;
        }
      }else{
        ponFase='cai';ponMsg=fimTabua<prox.x?'Tábua curta!':'Tábua longa!';ponMsgT=1.6;
      }
      ponHud();
    }
  }else if(ponFase==='chega'){
    /* anda até a beirada do pilar/margem novo, com a câmera acompanhando */
    const alvo=ponPosicaoEspera();
    if(ponHeroiX<alvo){ponHeroiX=Math.min(alvo,ponHeroiX+dt*105)}
    else{
      ponTabua=0;ponAng=0;
      if(ponAtual>=PON_TOTAL){ponFim(true);return}
      ponFase='espera';
    }
  }else if(ponFase==='cai'){
    ponQueda+=dt*190;ponAng=Math.min(0.55,ponAng+dt*1.4);
    if(ponQueda>86){
      ponVidas--;som.fx('queda');ponHud();
      if(ponVidas<=0){ponFim(false);return}
      ponHeroiX=ponPosicaoEspera();ponTabua=0;ponAng=0;ponQueda=0;ponFase='espera';
      ponMsg='De volta à margem!';ponMsgT=1.5;
    }
  }
  drawPon(t);
  requestAnimationFrame(tt=>ponLoop(tt,gen));
}
function startPon(){
  ponPts=0;ponTrav=0;ponVidas=3;ponOn=true;ponPaused=false;ponFx=[];
  ponGerarMundo();ponAtual=0;ponCamX=0;ponCamAlvo=0;ponPontes=[];
  ponFase='espera';ponTabua=0;ponAng=0;ponHeroiX=ponPosicaoEspera();ponQueda=0;
  ponMsg='Na margem do rio: segure!';ponMsgT=2.4;
  $('ponOverlay').classList.add('hide');
  ponHud();ponLast=performance.now();
  const gen=++ponGen;
  requestAnimationFrame(t=>ponLoop(t,gen));
}
ponGerarMundo();ponHeroiX=ponPosicaoEspera();
ponHud();drawPon(0);
$('ponStart').addEventListener('click',startPon);
function ponSegurar(e){if(e)e.preventDefault();
  if(ponOn&&!ponPaused&&ponFase==='espera'){ponFase='cresce';ponTabua=0;ponAng=-Math.PI/2}}
function ponSoltar(){if(ponOn&&ponFase==='cresce'){ponFase='deita';som.fx('clique')}}
ponCv.addEventListener('pointerdown',ponSegurar);
addEventListener('pointerup',ponSoltar);
addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat)ponSegurar(e)});
addEventListener('keyup',e=>{if(e.code==='Space')ponSoltar()});
