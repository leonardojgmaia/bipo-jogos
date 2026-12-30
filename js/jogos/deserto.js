/* Deserto — a caravana da guilda atravessa as dunas de oásis em
   oásis: o camelo trota sozinho (e acelera pelo caminho) e o
   jogador toca para pular pedras, escorpiões e cactos; segurar no
   ar abre a capa da caravana e plana, alcançando as tâmaras mais
   altas. São 5 trechos entre o acampamento e o grande oásis, com
   4 oásis de parada no caminho (cada um enche os cantis, recupera
   1 vida e vale +75). Obstáculos, tâmaras e o relevo das dunas são
   sorteados a cada partida (nunca repete a anterior), sempre com
   espaço para pousar e pular de novo. Bater num obstáculo tira 1
   das 3 vidas, com invulnerabilidade curta.
   Máximo: 30 tâmaras × 50 + 4 oásis × 75 + chegada 200 = 2000. */
const desCv=$('desCanvas'),desCtx=desCv.getContext('2d');
const DES_FIM=5600,DES_TRECHO=1120,DES_TAMARAS=30;
const DES_PTS_TAMARA=50,DES_PTS_OASIS=75,DES_PTS_CHEGADA=200;
const DES_OASIS=[1120,2240,3360,4480];
let desPts=0,desVidas=3,desOn=false,desPaused=false,desGen=0,desLast=0;
let desX=0,desY=0,desVy=0,desNoChao=true,desSegurando=false;
let desObstaculos=[],desTamaras=[],desPalmeiras=[],desFases=[0,0];
let desColetadas=0,desOasis=0,desMsg='',desMsgT=0;
let desFim=false,desFimT=0,desVenceu=false,desInvuln=0;
let desFx=[],desFlutua=[],desAssinatura='',desAreiaT=0;
const desVel=()=>132+40*Math.min(1,desX/DES_FIM);
function desChao(x){
  /* relevo das dunas sorteado, achatando perto do acampamento,
     de cada oásis e do grande oásis final */
  let amp=1;
  [0].concat(DES_OASIS,[DES_FIM]).forEach(p=>{
    const d=Math.abs(x-p);
    if(d<130)amp=Math.min(amp,0.15+0.85*(d/130));
  });
  return 326+amp*(14*Math.sin(x*0.004+desFases[0])+
    9*Math.sin(x*0.011+desFases[1]));
}
/* Sorteio da partida: em cada um dos 5 trechos entram 3 obstáculos
   (pedra, escorpião ou cacto, posições sorteadas com distância de
   sobra para pousar entre um pulo e outro) e 6 tâmaras em dois
   grupos de 3 — um grupo baixo, junto ao chão antes do primeiro
   obstáculo, e um arco sobre um dos obstáculos do trecho (baixo ou
   alto, para pular ou planar). Assim toda tâmara é alcançável na
   mesma corrida e o máximo de 2000 continua garantido. */
function desSortear(){
  for(let tentativa=0;tentativa<200;tentativa++){
    desFases=[Math.random()*6.28,Math.random()*6.28];
    const obstaculos=[],tamaras=[],palmeiras=[];
    for(let s=0;s<5;s++){
      const base=s*DES_TRECHO;
      const doTrecho=[];
      [280,560,840].forEach(dx=>{
        const tipo=['pedra','escorpiao','cacto']
          [Math.floor(Math.random()*3)];
        const ob={x:base+dx+(Math.random()*70-35),tipo:tipo,
          larg:tipo==='cacto'?24:tipo==='pedra'?38:36,
          alt:tipo==='cacto'?42:tipo==='pedra'?28:24,
          fase:Math.random()*6.28,atingido:false};
        doTrecho.push(ob);obstaculos.push(ob);
      });
      /* grupo baixo de tâmaras antes do primeiro obstáculo */
      const gx=base+110+Math.random()*50;
      for(let i=0;i<3;i++)
        tamaras.push({x:gx+i*34,alt:26+Math.sin(i/2*Math.PI)*8,
          feita:false,fase:Math.random()*6.28});
      /* arco de tâmaras sobre um obstáculo sorteado do trecho */
      const alvo=doTrecho[Math.floor(Math.random()*3)];
      const alto=Math.random()<0.45;
      const altBase=alto?104:58;
      for(let i=-1;i<=1;i++)
        tamaras.push({x:alvo.x+i*44,
          alt:altBase+(i===0?18:0),feita:false,
          fase:Math.random()*6.28});
      /* palmeiras de fundo do trecho, longe dos oásis */
      for(let i=0;i<2;i++)
        palmeiras.push({x:base+180+Math.random()*760,
          tam:0.7+Math.random()*0.5});
    }
    const assinatura=obstaculos.map(o=>o.tipo[0]+
      Math.round(o.x)).join(';')+'|'+
      tamaras.map(t=>Math.round(t.x)+':'+Math.round(t.alt)).join(';');
    if(assinatura===desAssinatura)continue;
    desAssinatura=assinatura;
    desObstaculos=obstaculos;desTamaras=tamaras;
    desPalmeiras=palmeiras;return;
  }
}
function desHud(){
  $('desPoints').textContent=desPts;
  $('desTamaras').textContent=desColetadas+'/'+DES_TAMARAS;
  $('desOasis').textContent=desOasis+'/4';
  $('desLives').textContent=desVidas;
}
function desAviso(txt){desMsg=txt;desMsgT=2.4}
function desPular(){
  if(!desOn||desPaused||desFim||!desNoChao)return;
  desNoChao=false;desVy=-445;som.fx('pulo');
  for(let i=0;i<7;i++)desFx.push({x:desX-14,y:desY-2,
    vx:-40-Math.random()*70,vy:-20-Math.random()*45,
    vida:.4+Math.random()*.3,r:1.6+Math.random()*2.2,areia:true});
}
function desBater(ob){
  ob.atingido=true;desVidas--;desInvuln=1.4;
  const y=desChao(ob.x)-ob.alt/2;
  for(let i=0;i<11;i++)desFx.push({x:ob.x,y:y,
    vx:(Math.random()-.5)*150,vy:-Math.random()*110,
    vida:.45+Math.random()*.35,r:1.7+Math.random()*2.6});
  som.fx('pedra');
  if(desVidas<=0){
    desAviso('A caravana não aguenta mais...');
    desFim=true;desVenceu=false;desFimT=1.5;desSegurando=false;
  }else desAviso(ob.tipo==='escorpiao'
    ?'O escorpião picou o camelo! Restam '+desVidas+
      (desVidas===1?' vida.':' vidas.')
    :'Bateu no obstáculo! Restam '+desVidas+
      (desVidas===1?' vida.':' vidas.'));
  desHud();
}
function desTerminar(){
  desOn=false;
  const r=store.saveScore('deserto',desPts);
  showEnd(desVenceu?'Chegou ao grande oásis!':'A caravana parou!',
    desPts,r,()=>$('desStart').click(),
    desVenceu?(desColetadas===DES_TAMARAS
      ?'Todas as 30 tâmaras e os 4 oásis: travessia perfeita!'
      :'A caravana cruzou o deserto com '+desColetadas+
        ' tâmaras nas cestas.')
      :'A caravana parou com '+desColetadas+' tâmaras e '+
        desOasis+(desOasis===1?' oásis visitado.':' oásis visitados.'),
    'deserto');
}
function desDesenharPalmeira(c,x,chao,tam,dia,now){
  c.save();c.translate(x,chao);c.scale(tam,tam);
  c.strokeStyle=dia?'#8a5a2b':'#6e451f';c.lineWidth=7;
  c.lineCap='round';
  c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(4,-34,12,-58);
  c.stroke();
  c.strokeStyle=dia?'#2e9e4f':'#1f7a46';c.lineWidth=6;
  const balanco=Math.sin(now/900+x)*2;
  [[-34,-70],[-16,-84],[8,-88],[34,-76],[42,-58]].forEach(p=>{
    c.beginPath();c.moveTo(12,-58);
    c.quadraticCurveTo(12+p[0]*0.6,-58+(p[1]+58)*0.7,
      12+p[0]+balanco,p[1]+10);c.stroke()});
  c.fillStyle='#a85b1e';
  c.beginPath();c.arc(6,-52,4.6,0,7);c.fill();
  c.beginPath();c.arc(17,-50,4.6,0,7);c.fill();
  c.restore();
}
function desDesenharOasis(c,x,grande,dia,now){
  const chao=desChao(x);
  /* lago do oásis com ondinhas */
  c.fillStyle=dia?'#37b6d9':'#1f7aa8';
  c.beginPath();c.ellipse(x,chao+7,grande?74:52,grande?13:10,0,0,7);
  c.fill();
  c.strokeStyle=dia?'rgba(255,255,255,.75)':'rgba(189,243,250,.6)';
  c.lineWidth=2;c.lineCap='round';
  for(let i=0;i<3;i++){
    const ox=x-30+i*30+Math.sin(now/600+i*2)*3;
    c.beginPath();c.moveTo(ox-9,chao+6+i*3);
    c.quadraticCurveTo(ox,chao+2+i*3,ox+9,chao+6+i*3);c.stroke();
  }
  /* grama ao redor do lago */
  c.strokeStyle=dia?'#2e9e4f':'#1f7a46';c.lineWidth=3;
  for(let i=0;i<9;i++){
    const gx=x-(grande?78:56)+i*(grande?19:14);
    c.beginPath();c.moveTo(gx,chao+4);
    c.quadraticCurveTo(gx+2,chao-6,gx+5,chao-11);c.stroke();
  }
  desDesenharPalmeira(c,x-(grande?86:62),chao+2,grande?1.25:1,dia,now);
  desDesenharPalmeira(c,x+(grande?92:66),chao+2,grande?1.1:0.85,dia,now);
  if(grande){
    /* tenda da guilda e bandeira no grande oásis */
    const tx=x+128,ty=desChao(tx);
    c.fillStyle=dia?'#e8dcc3':'#b8a888';
    c.beginPath();c.moveTo(tx-34,ty);c.lineTo(tx,ty-46);
    c.lineTo(tx+34,ty);c.closePath();c.fill();
    c.strokeStyle=dia?'#8a6d1f':'#6e5a33';c.lineWidth=2;c.stroke();
    c.fillStyle='#7b2ff7';
    c.beginPath();c.moveTo(tx-9,ty);c.lineTo(tx,ty-24);
    c.lineTo(tx+9,ty);c.closePath();c.fill();
    c.strokeStyle='#8a5a2b';c.lineWidth=2.6;
    c.beginPath();c.moveTo(tx,ty-46);c.lineTo(tx,ty-64);c.stroke();
    c.fillStyle='#f5c542';
    c.beginPath();c.moveTo(tx,ty-64);c.lineTo(tx+18,ty-59);
    c.lineTo(tx,ty-54);c.closePath();c.fill();
  }
}
function desDesenharTamara(c,x,y,now,fase){
  const balanco=Math.sin(now/420+fase)*2;
  c.save();c.translate(x,y+balanco);
  c.fillStyle='rgba(255,224,102,.3)';
  c.beginPath();c.arc(0,0,14,0,7);c.fill();
  c.strokeStyle='#2e7d46';c.lineWidth=2.4;c.lineCap='round';
  c.beginPath();c.moveTo(0,-11);c.quadraticCurveTo(3,-6,1,-2);
  c.stroke();
  [[-5,0],[5,0],[0,6],[-4,9],[5,9]].forEach(p=>{
    const g=c.createRadialGradient(p[0]-1.6,p[1]-2,1,p[0],p[1],6);
    g.addColorStop(0,'#e8973e');g.addColorStop(1,'#9a4a12');
    c.fillStyle=g;c.beginPath();
    c.ellipse(p[0],p[1],4.4,6.4,0.25,0,7);c.fill();
  });
  c.restore();
}
function desDesenharObstaculo(c,ob,dia,now){
  const chao=desChao(ob.x);
  c.save();c.translate(ob.x,chao);
  if(ob.atingido)c.globalAlpha=0.45;
  if(ob.tipo==='pedra'){
    c.fillStyle=dia?'#a08b74':'#7a6a58';
    c.strokeStyle=dia?'#6e5a44':'#4f4234';c.lineWidth=2.2;
    c.beginPath();
    c.moveTo(-20,0);c.lineTo(-15,-17);c.lineTo(-4,-28);
    c.lineTo(9,-25);c.lineTo(19,-12);c.lineTo(20,0);
    c.closePath();c.fill();c.stroke();
    c.fillStyle=dia?'rgba(255,246,221,.55)':'rgba(255,246,221,.3)';
    c.beginPath();c.ellipse(-6,-20,8,4,-.5,0,7);c.fill();
    c.strokeStyle=dia?'#6e5a44':'#4f4234';c.lineWidth=1.8;
    c.beginPath();c.moveTo(2,-24);c.lineTo(6,-12);c.lineTo(1,-4);
    c.stroke();
  }else if(ob.tipo==='cacto'){
    c.fillStyle=dia?'#2e9e4f':'#1f7a46';
    c.strokeStyle=dia?'#1c6b34':'#14532d';c.lineWidth=2.2;
    const braco=(x,y,dir)=>{
      c.beginPath();
      if(c.roundRect)c.roundRect(x-4.5,y,9,20,4.5);
      else c.rect(x-4.5,y,9,20);
      c.fill();c.stroke();
      c.beginPath();c.moveTo(dir*4,y+16);c.lineTo(x,y+16);
      c.lineWidth=8;c.strokeStyle=dia?'#2e9e4f':'#1f7a46';c.stroke();
      c.lineWidth=2.2;c.strokeStyle=dia?'#1c6b34':'#14532d';
    };
    braco(-13,-30,-1);braco(13,-24,1);
    c.fillStyle=dia?'#35b25c':'#238a50';
    c.beginPath();
    if(c.roundRect)c.roundRect(-8,-44,16,44,8);
    else c.rect(-8,-44,16,44);
    c.fill();c.stroke();
    c.strokeStyle='rgba(255,246,221,.5)';c.lineWidth=1.6;
    [-3.5,3.5].forEach(x=>{c.beginPath();c.moveTo(x,-38);
      c.lineTo(x,-6);c.stroke()});
    c.fillStyle='#f28bb4';
    c.beginPath();c.arc(0,-46,5,0,7);c.fill();
    c.fillStyle='#ffe066';c.beginPath();c.arc(0,-46,2,0,7);c.fill();
  }else{
    /* escorpião patrulhando, pinças e ferrão levantados */
    const passo=Math.sin(now/130+ob.fase)*2.4;
    c.strokeStyle=dia?'#6e3410':'#4f2408';c.lineWidth=3;
    c.lineCap='round';
    for(let i=0;i<3;i++){
      const lx=-8+i*8;
      c.beginPath();c.moveTo(lx,-8);
      c.lineTo(lx-5,-2+((i%2)?passo:-passo));c.stroke();
      c.beginPath();c.moveTo(lx,-8);
      c.lineTo(lx+6,-2+((i%2)?-passo:passo));c.stroke();
    }
    c.fillStyle=dia?'#a8541e':'#8a4214';
    c.strokeStyle=dia?'#6e3410':'#4f2408';c.lineWidth=2;
    c.beginPath();c.ellipse(0,-11,17,8.5,0,0,7);c.fill();c.stroke();
    c.beginPath();c.ellipse(15,-12,7,6,0,0,7);c.fill();c.stroke();
    /* pinças */
    [[24,-20],[26,-7]].forEach(p=>{
      c.beginPath();c.arc(p[0],p[1],6,0.7,5.6);c.stroke();
      c.beginPath();c.moveTo(19,-12);c.lineTo(p[0]-3,p[1]+2);c.stroke();
    });
    /* cauda com ferrão sobre o corpo */
    c.lineWidth=5;c.strokeStyle=dia?'#a8541e':'#8a4214';
    c.beginPath();c.moveTo(-15,-13);
    c.quadraticCurveTo(-26,-26,-14,-34);c.stroke();
    c.fillStyle='#3a1c06';
    c.beginPath();c.moveTo(-14,-40);c.lineTo(-8,-31);
    c.lineTo(-18,-30);c.closePath();c.fill();
    c.fillStyle='#1c0d02';
    c.beginPath();c.arc(17,-14,1.8,0,7);c.fill();
  }
  c.restore();
}
function desDesenharCamelo(c,x,y,now){
  /* camelo da caravana com cavaleiro, cestas e lanterna;
     y é o chão sob as patas */
  const trotando=desOn&&!desFim&&desNoChao;
  const fase=desX*0.055;
  const balanco=trotando?Math.abs(Math.sin(fase))*2.4:0;
  const planando=!desNoChao&&desSegurando&&desVy>-60;
  c.save();c.translate(x,y-balanco);
  /* sombra no chão */
  c.fillStyle='rgba(90,55,15,.28)';
  c.beginPath();c.ellipse(0,balanco+2,34,6,0,0,7);c.fill();
  /* capa aberta ao planar */
  if(planando){
    const onda=Math.sin(now/110)*4;
    c.fillStyle='#7b2ff7';c.strokeStyle='#5b1fc0';c.lineWidth=2;
    c.beginPath();c.moveTo(2,-58);
    c.quadraticCurveTo(-34,-74+onda,-58,-52+onda);
    c.quadraticCurveTo(-34,-46,-6,-42);
    c.closePath();c.fill();c.stroke();
    c.fillStyle='#f5c542';
    c.beginPath();c.arc(-30,-56+onda*0.6,3.4,0,7);c.fill();
  }
  /* patas em trote (ou recolhidas no pulo) */
  c.strokeStyle='#b07a3e';c.lineWidth=6.4;c.lineCap='round';
  const patas=[[-19,0],[-12,Math.PI],[15,Math.PI],[22,0]];
  patas.forEach(p=>{
    const bal=trotando?Math.sin(fase+p[1])*11:4;
    const levanta=trotando?Math.max(0,Math.cos(fase+p[1]))*5:9;
    c.beginPath();c.moveTo(p[0],-26);
    c.quadraticCurveTo(p[0]+bal*0.4,-14,p[0]+bal,-levanta);
    c.stroke();
  });
  /* corpo e corcova */
  const corpo=c.createLinearGradient(0,-58,0,-18);
  corpo.addColorStop(0,'#d9a35c');corpo.addColorStop(1,'#b07a3e');
  c.fillStyle=corpo;c.strokeStyle='#8a5a26';c.lineWidth=2.2;
  c.beginPath();c.ellipse(0,-36,31,17,0,0,7);c.fill();c.stroke();
  c.beginPath();c.ellipse(-2,-52,15,11,0,Math.PI,0);c.fill();c.stroke();
  /* manta roxa da guilda e cestas de tâmaras */
  c.fillStyle='#7b2ff7';
  c.beginPath();c.moveTo(-16,-54);c.lineTo(12,-54);
  c.lineTo(16,-34);c.lineTo(-20,-34);c.closePath();c.fill();
  c.strokeStyle='#f5c542';c.lineWidth=2.4;c.stroke();
  c.fillStyle='#f5c542';c.beginPath();c.arc(-2,-44,3.6,0,7);c.fill();
  c.fillStyle='#a06a35';c.strokeStyle='#6e451f';c.lineWidth=2;
  c.beginPath();c.moveTo(-30,-42);c.lineTo(-14,-42);
  c.lineTo(-17,-26);c.lineTo(-27,-26);c.closePath();c.fill();c.stroke();
  c.fillStyle='#c97a24';
  [-26,-21,-16].forEach(cx=>{c.beginPath();
    c.ellipse(cx,-44,3.4,4.6,0.2,0,7);c.fill()});
  /* pescoço e cabeça olhando para a frente */
  c.strokeStyle='#c98f4a';c.lineWidth=11;
  c.beginPath();c.moveTo(24,-44);
  c.quadraticCurveTo(36,-56,38,-68);c.stroke();
  c.fillStyle='#d9a35c';c.strokeStyle='#8a5a26';c.lineWidth=2;
  c.beginPath();c.ellipse(44,-70,11,7.4,0.25,0,7);c.fill();c.stroke();
  c.beginPath();c.ellipse(36,-77,4,5.6,-0.4,0,7);c.fill();c.stroke();
  c.fillStyle='#2a1a08';
  c.beginPath();c.arc(43,-72,2,0,7);c.fill();
  c.beginPath();c.arc(52,-67,1.5,0,7);c.fill();
  c.strokeStyle='#8a5a26';c.lineWidth=1.8;
  c.beginPath();c.arc(49,-63,3.6,0.3,2.2);c.stroke();
  /* rabo balançando */
  c.strokeStyle='#b07a3e';c.lineWidth=4;
  const rabo=Math.sin(now/240)*5;
  c.beginPath();c.moveTo(-30,-44);
  c.quadraticCurveTo(-38,-32,-36+rabo,-20);c.stroke();
  /* cavaleiro de turbante segurando as rédeas */
  c.strokeStyle='#5b3a8f';c.lineWidth=6;
  c.beginPath();c.moveTo(-2,-52);c.lineTo(4,-38);c.stroke();
  c.fillStyle='#37c8d9';c.strokeStyle='#1f7a8a';c.lineWidth=2;
  c.beginPath();c.moveTo(-9,-78);c.quadraticCurveTo(0,-84,7,-76);
  c.lineTo(5,-56);c.lineTo(-7,-56);c.closePath();c.fill();c.stroke();
  c.strokeStyle='#f2c49b';c.lineWidth=5;
  c.beginPath();c.moveTo(4,-72);
  c.quadraticCurveTo(20,-66,34,-64);c.stroke();
  c.strokeStyle='#6e451f';c.lineWidth=1.8;
  c.beginPath();c.moveTo(34,-64);c.lineTo(48,-66);c.stroke();
  c.fillStyle='#f2c49b';
  c.beginPath();c.arc(0,-86,8.4,0,7);c.fill();
  c.fillStyle='#fff6dd';c.strokeStyle='#c9a86a';c.lineWidth=1.8;
  c.beginPath();c.ellipse(0,-92,10,6.4,0,Math.PI,0);c.fill();c.stroke();
  c.beginPath();c.ellipse(0,-92,10.6,3.4,0,0,7);c.fill();c.stroke();
  c.fillStyle='#e2543e';c.beginPath();c.arc(0,-95,3,0,7);c.fill();
  c.fillStyle='#2a1a08';
  c.beginPath();c.arc(3.4,-86,1.5,0,7);c.fill();
  c.strokeStyle='#8a5a26';c.lineWidth=1.6;
  c.beginPath();c.arc(3,-82,3,0.3,2.4);c.stroke();
  /* lanterna pendurada na cesta */
  const lx=-34,ly=-30+Math.sin(now/300)*1.6;
  c.strokeStyle='#6e451f';c.lineWidth=1.8;
  c.beginPath();c.moveTo(-28,-40);c.lineTo(lx,ly-7);c.stroke();
  c.fillStyle='rgba(255,224,102,.35)';
  c.beginPath();c.arc(lx,ly,11,0,7);c.fill();
  c.fillStyle='#ffe066';c.strokeStyle='#b8860b';
  c.beginPath();
  if(c.roundRect)c.roundRect(lx-4.6,ly-6,9.2,12,3);
  else c.rect(lx-4.6,ly-6,9.2,12);
  c.fill();c.stroke();
  c.restore();
}
function drawDes(t){
  const dia=window.temaDia,now=t||0,c=desCtx;
  const cam=desX-78;
  const g=c.createLinearGradient(0,0,0,403);
  if(dia){g.addColorStop(0,'#7ec8f7');g.addColorStop(.5,'#cdeeff');
    g.addColorStop(1,'#ffe9c9')}
  else{g.addColorStop(0,'#241040');g.addColorStop(.55,'#4a2360');
    g.addColorStop(1,'#8a4a3a')}
  c.fillStyle=g;c.fillRect(0,0,320,403);
  if(dia){
    c.fillStyle='#ffe066';c.beginPath();c.arc(274,46,21,0,7);c.fill();
    c.strokeStyle='#f5c542';c.lineWidth=3.6;c.lineCap='round';
    for(let i=0;i<8;i++){const a=i*Math.PI/4+now/9000;
      c.beginPath();c.moveTo(274+Math.cos(a)*27,46+Math.sin(a)*27);
      c.lineTo(274+Math.cos(a)*35,46+Math.sin(a)*35);c.stroke()}
    c.fillStyle='rgba(255,255,255,.92)';
    [[70,40,30],[190,66,22]].forEach(n=>{
      const nx=((n[0]-cam*0.08)%380+380)%380-30;
      c.beginPath();c.ellipse(nx,n[1],n[2],8.5,0,0,7);c.fill()});
  }else{
    for(let i=0;i<64;i++){
      c.globalAlpha=.35+.65*Math.abs(Math.sin(now/1000+i*1.7));
      c.fillStyle='#fff3c4';
      c.beginPath();c.arc((i*53)%320,(i*37)%190,
        i%7===0?2:1.3,0,7);c.fill();
    }
    c.globalAlpha=1;
    c.beginPath();c.arc(42,44,16,0,7);c.fillStyle='#fff3c4';c.fill();
    c.fillStyle='#2b1547';c.beginPath();c.arc(51,38,13,0,7);c.fill();
  }
  /* pirâmides ao longe, em parallax */
  c.fillStyle=dia?'rgba(201,168,106,.75)':'rgba(90,55,80,.8)';
  for(let i=0;i<3;i++){
    const px=((i*430+150-cam*0.16)%1290+1290)%1290-160;
    const alt=64+i*14;
    c.beginPath();c.moveTo(px-72,268);c.lineTo(px,268-alt);
    c.lineTo(px+72,268);c.closePath();c.fill();
    c.fillStyle=dia?'rgba(168,132,63,.75)':'rgba(70,40,66,.8)';
    c.beginPath();c.moveTo(px,268-alt);c.lineTo(px+72,268);
    c.lineTo(px,268);c.closePath();c.fill();
    c.fillStyle=dia?'rgba(201,168,106,.75)':'rgba(90,55,80,.8)';
  }
  /* dunas de fundo em parallax */
  [[0.34,292,dia?'#e8c98a':'#7a4a44'],[0.58,312,dia?'#f0d49a':'#96604a']]
    .forEach(camada=>{
      c.fillStyle=camada[2];c.beginPath();c.moveTo(0,403);
      for(let sx=0;sx<=320;sx+=16){
        const wx=cam*camada[0]+sx;
        c.lineTo(sx,camada[1]+
          16*Math.sin(wx*0.006+camada[0]*9)+
          8*Math.sin(wx*0.017));
      }
      c.lineTo(320,403);c.closePath();c.fill();
    });
  /* chão da travessia */
  const areia=c.createLinearGradient(0,300,0,403);
  if(dia){areia.addColorStop(0,'#f6dfa8');areia.addColorStop(1,'#e0b96e')}
  else{areia.addColorStop(0,'#b07a4a');areia.addColorStop(1,'#7a4a2e')}
  c.fillStyle=areia;c.beginPath();c.moveTo(0,403);
  for(let sx=0;sx<=320;sx+=8)c.lineTo(sx,desChao(cam+sx));
  c.lineTo(320,403);c.closePath();c.fill();
  c.strokeStyle=dia?'rgba(201,168,106,.8)':'rgba(230,190,130,.55)';
  c.lineWidth=2.4;c.beginPath();
  for(let sx=0;sx<=320;sx+=8){
    const y=desChao(cam+sx);
    if(sx===0)c.moveTo(sx,y);else c.lineTo(sx,y);
  }
  c.stroke();
  /* marquinhas de areia e pedrinhas pelo caminho */
  c.strokeStyle=dia?'rgba(201,168,106,.65)':'rgba(90,55,30,.6)';
  c.lineWidth=2;c.lineCap='round';
  const primeiro=Math.floor(cam/46)*46;
  for(let wx=primeiro;wx<cam+360;wx+=46){
    const sx=wx-cam+((wx*37)%23);
    const y=desChao(wx)+16+((wx*53)%34);
    c.beginPath();c.moveTo(sx,y);
    c.quadraticCurveTo(sx+8,y-3,sx+17,y);c.stroke();
  }
  /* acampamento de partida */
  if(cam<220){
    const tx=6-cam,ty=desChao(6);
    c.fillStyle=dia?'#e8dcc3':'#b8a888';
    c.beginPath();c.moveTo(tx-36,ty);c.lineTo(tx,ty-48);
    c.lineTo(tx+36,ty);c.closePath();c.fill();
    c.strokeStyle=dia?'#8a6d1f':'#6e5a33';c.lineWidth=2;c.stroke();
    c.fillStyle='#37c8d9';
    c.beginPath();c.moveTo(tx-10,ty);c.lineTo(tx,ty-26);
    c.lineTo(tx+10,ty);c.closePath();c.fill();
    c.fillStyle='#a06a35';c.strokeStyle='#6e451f';
    c.fillRect(tx+40,ty-16,18,16);c.strokeRect(tx+40,ty-16,18,16);
    c.fillRect(tx+46,ty-30,15,14);c.strokeRect(tx+46,ty-30,15,14);
  }
  /* palmeiras de fundo, oásis e grande oásis final */
  desPalmeiras.forEach(p=>{
    const sx=p.x-cam;
    if(sx>-90&&sx<410)
      desDesenharPalmeira(c,sx,desChao(p.x)+4,p.tam,dia,now);
  });
  DES_OASIS.forEach(x=>{
    if(x-cam>-180&&x-cam<500)desDesenharOasis(c,x-cam,false,dia,now);
  });
  if(DES_FIM-cam>-220&&DES_FIM-cam<560)
    desDesenharOasis(c,DES_FIM-cam,true,dia,now);
  /* tâmaras e obstáculos */
  desTamaras.forEach(tm=>{
    if(tm.feita)return;
    const sx=tm.x-cam;
    if(sx<-30||sx>350)return;
    desDesenharTamara(c,sx,desChao(tm.x)-tm.alt,now,tm.fase);
  });
  desObstaculos.forEach(ob=>{
    const sx=ob.x-cam;
    if(sx<-60||sx>380)return;
    c.save();c.translate(sx-ob.x,0);
    desDesenharObstaculo(c,ob,dia,now);
    c.restore();
  });
  /* camelo (pisca enquanto invulnerável) */
  if(!(desInvuln>0&&Math.floor(now/110)%2===0))
    desDesenharCamelo(c,78,desY,now);
  /* partículas */
  desFx.forEach(f=>{
    c.globalAlpha=Math.max(0,Math.min(1,f.vida*2));
    c.fillStyle=f.areia?(dia?'#e8c98a':'#c98f4a'):'#ffe066';
    c.beginPath();c.arc(f.x-cam,f.y,f.r,0,7);c.fill();
  });
  c.globalAlpha=1;
  /* barra de progresso da travessia, com os oásis marcados */
  const prog=Math.min(1,desX/DES_FIM);
  c.fillStyle=dia?'rgba(255,246,221,.85)':'rgba(20,10,40,.75)';
  if(c.roundRect){c.beginPath();c.roundRect(46,376,228,13,6.5);c.fill()}
  else c.fillRect(46,376,228,13);
  c.fillStyle='#37b6d9';
  if(c.roundRect){c.beginPath();
    c.roundRect(48,378,Math.max(9,224*prog),9,4.5);c.fill()}
  else c.fillRect(48,378,224*prog,9);
  c.fillStyle='#2e9e4f';
  DES_OASIS.forEach(x=>{
    c.beginPath();c.arc(48+224*(x/DES_FIM),382.5,3.6,0,7);c.fill()});
  c.fillStyle='#f5c542';
  c.beginPath();c.arc(48+224*prog,382.5,5,0,7);c.fill();
  c.strokeStyle='#8a5a26';c.lineWidth=1.6;c.stroke();
  /* mensagem (uma de cada vez) no céu */
  if(desMsg&&desMsgT>0){
    c.font='bold 13.5px Georgia';
    const larg=Math.min(306,c.measureText(desMsg).width+26);
    c.fillStyle=dia?'rgba(255,246,221,.95)':'rgba(20,10,40,.92)';
    if(c.roundRect){c.beginPath();
      c.roundRect(160-larg/2,12,larg,26,13);c.fill()}
    else c.fillRect(160-larg/2,12,larg,26);
    c.strokeStyle='#f5c542';c.lineWidth=2;c.stroke();
    c.fillStyle=dia?'#6e451f':'#ffe9a8';c.textAlign='center';
    c.textBaseline='middle';c.fillText(desMsg,160,26);
  }
  desFlutua.forEach(f=>{
    c.globalAlpha=Math.max(0,Math.min(1,f.vida*1.6));
    c.font='bold 16px Georgia';c.textAlign='center';
    c.fillStyle='#ffe066';c.strokeStyle='#7a5a00';c.lineWidth=3;
    c.strokeText(f.t,f.x-cam,f.y);c.fillText(f.t,f.x-cam,f.y);
  });
  c.globalAlpha=1;
}
function desLoop(t,gen){
  if(!desOn||desPaused||gen!==desGen)return;
  const dt=Math.max(0,Math.min(.05,(t-desLast)/1000||0));desLast=t;
  if(desMsgT>0)desMsgT-=dt;
  if(desInvuln>0)desInvuln-=dt;
  if(!desFim){
    desX+=desVel()*dt;
    const chao=desChao(desX);
    if(desNoChao){
      desY=chao;
      desAreiaT-=dt;
      if(desAreiaT<=0){
        desAreiaT=0.14;
        desFx.push({x:desX-24,y:desY-3,vx:-55-Math.random()*40,
          vy:-14-Math.random()*26,vida:.45,r:1.8+Math.random()*1.8,
          areia:true});
      }
    }else{
      const planando=desSegurando&&desVy>-60;
      desVy+= (planando?300:980)*dt;
      if(planando&&desVy>62)desVy=62;
      desY+=desVy*dt;
      if(desY>=chao&&desVy>0){
        desY=chao;desVy=0;desNoChao=true;
        for(let i=0;i<6;i++)desFx.push({x:desX-10+Math.random()*24,
          y:desY-2,vx:-30-Math.random()*60,vy:-12-Math.random()*30,
          vida:.4,r:1.6+Math.random()*2,areia:true});
      }
    }
    /* tâmaras: coletadas ao encostar no camelo */
    const centroY=desY-34;
    desTamaras.forEach(tm=>{
      if(tm.feita)return;
      const ty=desChao(tm.x)-tm.alt;
      if(Math.abs(tm.x-desX)<34&&Math.abs(ty-centroY)<38){
        tm.feita=true;desColetadas++;desPts+=DES_PTS_TAMARA;
        desFlutua.push({x:tm.x,y:ty-18,t:'+'+DES_PTS_TAMARA,vida:1.1});
        for(let i=0;i<8;i++)desFx.push({x:tm.x,y:ty,
          vx:(Math.random()-.5)*110,vy:(Math.random()-.5)*110,
          vida:.45+Math.random()*.3,r:1.5+Math.random()*2.2});
        som.fx('gema');desHud();
      }
    });
    /* obstáculos: só bate se as patas não passaram por cima */
    if(desInvuln<=0)desObstaculos.forEach(ob=>{
      if(ob.atingido)return;
      if(Math.abs(ob.x-desX)<ob.larg/2+15&&
         desY>desChao(ob.x)-ob.alt+8)desBater(ob);
    });
    /* oásis de parada */
    DES_OASIS.forEach((x,i)=>{
      if(desOasis===i&&desX>=x){
        desOasis++;desPts+=DES_PTS_OASIS;
        if(desVidas<3)desVidas++;
        desFlutua.push({x:x,y:desChao(x)-92,
          t:'+'+DES_PTS_OASIS,vida:1.3});
        desAviso('Oásis '+(i+1)+' de 4! Cantis cheios, +'+
          DES_PTS_OASIS);
        som.fx('par');desHud();
      }
    });
    if(!desFim&&desX>=DES_FIM){
      desPts+=DES_PTS_CHEGADA;
      desAviso('O grande oásis! +'+DES_PTS_CHEGADA);
      desFim=true;desVenceu=true;desFimT=1.6;desSegurando=false;
      desHud();
    }
  }else if(desVenceu){
    /* chegada: o camelo desacelera dentro do grande oásis */
    desX+=Math.max(0,desVel()*(desFimT/1.6))*dt;
    if(desNoChao)desY=desChao(desX);
  }
  desFx=desFx.filter(f=>{f.vida-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;
    f.vy+=160*dt;return f.vida>0});
  desFlutua=desFlutua.filter(f=>{f.vida-=dt;f.y-=32*dt;return f.vida>0});
  drawDes(t);
  if(desFim){desFimT-=dt;if(desFimT<=0){desTerminar();return}}
  requestAnimationFrame(tt=>desLoop(tt,gen));
}
function desComecar(){
  desSortear();
  desPts=0;desVidas=3;desX=0;desVy=0;desNoChao=true;
  desY=desChao(0);desSegurando=false;desInvuln=0;
  desColetadas=0;desOasis=0;desFx=[];desFlutua=[];
  desFim=false;desVenceu=false;
  desAviso('Toque para pular e segure no ar para planar!');
  desMsgT=3.2;desHud();
  desOn=true;desPaused=false;desGen++;desLast=performance.now();
  const gen=desGen;requestAnimationFrame(t=>desLoop(t,gen));
}
desCv.addEventListener('pointerdown',e=>{
  if(!desOn||desPaused||desFim)return;
  e.preventDefault();desSegurando=true;desPular();
});
['pointerup','pointercancel','pointerleave'].forEach(ev=>
  desCv.addEventListener(ev,()=>{desSegurando=false}));
addEventListener('keydown',e=>{
  if(!desOn||desPaused||desFim||e.repeat)return;
  const painel=document.querySelector('[data-panel="deserto"]');
  if(!painel||!painel.classList.contains('active'))return;
  if(e.key==='ArrowUp'||e.key==='w'||e.key==='W'||e.key===' '){
    e.preventDefault();desSegurando=true;desPular();
  }
});
addEventListener('keyup',e=>{
  if(e.key==='ArrowUp'||e.key==='w'||e.key==='W'||e.key===' ')
    desSegurando=false;
});
$('desStart').addEventListener('click',()=>{
  $('desOverlay').classList.add('hide');desComecar()});
desSortear();desY=desChao(0);desHud();drawDes(0);
